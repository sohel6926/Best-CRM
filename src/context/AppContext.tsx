import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CRM_PRODUCTS, CrmProduct, PRICING_PLANS, PricingPlan } from '../data/content';
import { apiRequest, clearAuthTokens, getAccessToken, getRefreshToken, setAuthTokens } from '../lib/api';

const CUSTOMER_USER_STORAGE_KEY = 'bestcrm_customer_user';

function readStoredCustomerUser(): CustomerUser | null {
  try {
    if (typeof window === 'undefined') return null;
    const token = getAccessToken() || getRefreshToken();
    if (!token) return null;
    const raw = window.localStorage.getItem(CUSTOMER_USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CustomerUser) : null;
  } catch {
    return null;
  }
}

function writeStoredCustomerUser(user: CustomerUser | null) {
  try {
    if (typeof window === 'undefined') return;
    if (user) {
      window.localStorage.setItem(CUSTOMER_USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(CUSTOMER_USER_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export type BillingCycle = 'monthly' | 'yearly';

export interface CustomerUser {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  phone?: string | null;
  jobRole: string;
  businessName?: string | null;
  crmId?: string | null;
  planId: string;
  billingCycle: string;
  status?: string;
  region?: string | null;
  allowedModules?: string[] | null;
}

export interface PurchasedPlan {
  id: string;
  crmId: string;
  crmName: string;
  planId: 'starter' | 'professional' | 'enterprise';
  planName: string;
  billingCycle: 'monthly' | 'yearly';
  startDate: string;
  endDate: string;
  durationLabel: string;
  status: string;
}

export interface CustomerInquiryItem {
  id: string;
  ticketNo: string;
  crmName: string;
  subject: string;
  priority: string;
  status: string;
  sourceType: 'Admin Inquiry' | 'Support Ticket';
  createdAt: string;
}

export interface CheckoutState {
  planId: 'starter' | 'professional';
  billingCycle: BillingCycle;
  crmId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  businessName: string;
  subscribedAt?: string;
}

const DEFAULT_CHECKOUT: CheckoutState = {
  planId: 'professional',
  billingCycle: 'monthly',
  crmId: CRM_PRODUCTS[0].id,
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  businessName: '',
};

interface AppContextValue {
  checkout: CheckoutState;
  setCheckout: React.Dispatch<React.SetStateAction<CheckoutState>>;
  selectPlanForCheckout: (planId: 'starter' | 'professional', billingCycle: BillingCycle) => void;
  selectedPlan: PricingPlan;
  selectedCrm: CrmProduct;
  customerUser: CustomerUser | null;
  isCustomerLoggedIn: boolean;
  isModuleAllowed: (moduleKey: string) => boolean;
  authLoading: boolean;
  purchasedPlans: PurchasedPlan[];
  addPurchasedPlan: (plan: Omit<PurchasedPlan, 'id' | 'startDate' | 'endDate' | 'durationLabel' | 'status'>) => void;
  customerInquiries: CustomerInquiryItem[];
  addCustomerInquiry: (inq: Omit<CustomerInquiryItem, 'id' | 'ticketNo' | 'createdAt'>) => void;
  setCustomerSession: (accessToken: string, refreshToken: string | undefined, user: CustomerUser) => void;
  logoutCustomer: () => Promise<void>;
  demoModalOpen: boolean;
  openDemoModal: (preselectedRequirement?: string) => void;
  closeDemoModal: () => void;
  enquiryModalOpen: boolean;
  enquiryContext: string;
  openEnquiryModal: (contextLabel?: string) => void;
  closeEnquiryModal: () => void;
  activeCrmModal: CrmProduct | null;
  openCrmModal: (crm: CrmProduct) => void;
  closeCrmModal: () => void;
  modalPreselectedReq: string;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function buildPurchasedPlan(
  crmId: string,
  planId: string,
  billingCycleRaw: string,
  startIso?: string
): PurchasedPlan {
  const crm = CRM_PRODUCTS.find((c) => c.id === crmId) ?? CRM_PRODUCTS[0];
  const plan = PRICING_PLANS.find((p) => p.id === planId) ?? PRICING_PLANS[1];
  const billingCycle: 'monthly' | 'yearly' =
    billingCycleRaw === 'yearly' || billingCycleRaw === 'annual' ? 'yearly' : 'monthly';
  const start = startIso ? new Date(startIso) : new Date();
  const end = new Date(start);
  if (billingCycle === 'yearly') {
    end.setFullYear(end.getFullYear() + 1);
  } else {
    end.setMonth(end.getMonth() + 1);
  }
  return {
    id: `plan-${crm.id}-${Date.now()}`,
    crmId: crm.id,
    crmName: crm.name,
    planId: (plan.id as PurchasedPlan['planId']) || 'professional',
    planName: plan.name,
    billingCycle,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    durationLabel: billingCycle === 'yearly' ? '1 Year (365 Days)' : '1 Month (30 Days)',
    status: 'Active',
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [checkout, setCheckout] = useState<CheckoutState>(DEFAULT_CHECKOUT);
  const [customerUser, setCustomerUser] = useState<CustomerUser | null>(() => readStoredCustomerUser());
  const [purchasedPlans, setPurchasedPlans] = useState<PurchasedPlan[]>(() => {
    const stored = readStoredCustomerUser();
    if (getAccessToken() === 'demo-test-session' && stored?.crmId) {
      return [buildPurchasedPlan(stored.crmId, stored.planId, stored.billingCycle)];
    }
    return [];
  });
  const [customerInquiries, setCustomerInquiries] = useState<CustomerInquiryItem[]>([]);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [enquiryContext, setEnquiryContext] = useState('General Enquiry');
  const [modalPreselectedReq, setModalPreselectedReq] = useState('Demo Request');
  const [activeCrmModal, setActiveCrmModal] = useState<CrmProduct | null>(null);

  const applyUserToCheckout = (user: CustomerUser) => {
    setCheckout((prev) => ({
      ...prev,
      customerName: user.name || prev.customerName,
      customerEmail: user.email || prev.customerEmail,
      customerPhone: user.phone || prev.customerPhone,
      businessName: user.businessName || prev.businessName,
      crmId: user.crmId || prev.crmId,
    }));
  };

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        const token = getAccessToken();
        if (token === 'demo-test-session') {
          const stored = readStoredCustomerUser();
          if (active && stored) {
            setCustomerUser(stored);
            applyUserToCheckout(stored);
          }
          return;
        }
        if (token) {
          const meRes = await apiRequest<{ user: CustomerUser }>('/api/auth/me');
          if (active && meRes.user) {
            setCustomerUser(meRes.user);
            writeStoredCustomerUser(meRes.user);
            applyUserToCheckout(meRes.user);
          }
        } else {
          const storedRefresh = getRefreshToken();
          const refreshRes = await apiRequest<{
            accessToken: string;
            refreshToken?: string;
            user: CustomerUser;
          }>('/api/auth/refresh', {
            method: 'POST',
            skipAuth: true,
            body: JSON.stringify(storedRefresh ? { refreshToken: storedRefresh } : {}),
          });
          if (active && refreshRes.accessToken && refreshRes.user) {
            setAuthTokens(refreshRes.accessToken, refreshRes.refreshToken);
            setCustomerUser(refreshRes.user);
            writeStoredCustomerUser(refreshRes.user);
            applyUserToCheckout(refreshRes.user);
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        // Only clear session if the server explicitly rejected the credentials (not on transient network errors)
        if (msg.includes('401') || msg.toLowerCase().includes('unauthorized') || msg.toLowerCase().includes('invalid')) {
          clearAuthTokens();
          writeStoredCustomerUser(null);
          if (active) setCustomerUser(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const setCustomerSession = (
    accessToken: string,
    refreshToken: string | undefined,
    user: CustomerUser
  ) => {
    if (accessToken) {
      setAuthTokens(accessToken, refreshToken);
    }
    setCustomerUser(user);
    writeStoredCustomerUser(user);
    applyUserToCheckout(user);
    if (accessToken === 'demo-test-session' && user.crmId) {
      setPurchasedPlans((prev) =>
        prev.length > 0
          ? prev
          : [buildPurchasedPlan(user.crmId!, user.planId, user.billingCycle)]
      );
    }
  };

  const addPurchasedPlan = (
    plan: Omit<PurchasedPlan, 'id' | 'startDate' | 'endDate' | 'durationLabel' | 'status'>
  ) => {
    const next = buildPurchasedPlan(plan.crmId, plan.planId, plan.billingCycle);
    setPurchasedPlans((prev) => {
      const filtered = prev.filter((p) => p.crmId !== next.crmId);
      return [next, ...filtered];
    });
  };

  const addCustomerInquiry = (
    inq: Omit<CustomerInquiryItem, 'id' | 'ticketNo' | 'createdAt'>
  ) => {
    const item: CustomerInquiryItem = {
      ...inq,
      id: `inq-${Date.now()}`,
      ticketNo: `INQ-${String(customerInquiries.length + 1001)}`,
      createdAt: new Date().toISOString(),
    };
    setCustomerInquiries((prev) => [item, ...prev]);
  };

  const logoutCustomer = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore logout network errors
    }
    clearAuthTokens();
    writeStoredCustomerUser(null);
    setCustomerUser(null);
    setPurchasedPlans([]);
    setCustomerInquiries([]);
  };

  const selectPlanForCheckout = (
    planId: 'starter' | 'professional',
    billingCycle: BillingCycle
  ) => {
    setCheckout((prev) => ({
      ...prev,
      planId,
      billingCycle,
    }));
  };

  const selectedPlan =
    PRICING_PLANS.find((p) => p.id === checkout.planId) ?? PRICING_PLANS[1];

  const selectedCrm =
    CRM_PRODUCTS.find((c) => c.id === checkout.crmId) ?? CRM_PRODUCTS[0];

  const openDemoModal = (preselectedRequirement = 'Demo Request') => {
    if (!customerUser) {
      navigate(`/login?reason=inquire&redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    setModalPreselectedReq(preselectedRequirement);
    setDemoModalOpen(true);
  };

  const closeDemoModal = () => setDemoModalOpen(false);

  const openEnquiryModal = (contextLabel = 'General Enquiry') => {
    if (!customerUser) {
      navigate(`/login?reason=inquire&redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    setEnquiryContext(contextLabel);
    setEnquiryModalOpen(true);
  };

  const closeEnquiryModal = () => setEnquiryModalOpen(false);

  const openCrmModal = (crm: CrmProduct) => setActiveCrmModal(crm);
  const closeCrmModal = () => setActiveCrmModal(null);

  const isModuleAllowed = (moduleKey: string): boolean => {
    if (!customerUser) return true;
    if (customerUser.jobRole === 'Owner' || customerUser.jobRole === 'Super Admin') {
      return true;
    }
    if (!Array.isArray(customerUser.allowedModules) || customerUser.allowedModules.length === 0) {
      return true;
    }
    return customerUser.allowedModules.includes('all') || customerUser.allowedModules.includes(moduleKey);
  };

  return (
    <AppContext.Provider
      value={{
        checkout,
        setCheckout,
        selectPlanForCheckout,
        selectedPlan,
        selectedCrm,
        customerUser,
        isCustomerLoggedIn: Boolean(customerUser),
        isModuleAllowed,
        authLoading,
        purchasedPlans,
        addPurchasedPlan,
        customerInquiries,
        addCustomerInquiry,
        setCustomerSession,
        logoutCustomer,
        demoModalOpen,
        openDemoModal,
        closeDemoModal,
        enquiryModalOpen,
        enquiryContext,
        openEnquiryModal,
        closeEnquiryModal,
        activeCrmModal,
        openCrmModal,
        closeCrmModal,
        modalPreselectedReq,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
