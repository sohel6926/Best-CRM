import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CRM_PRODUCTS, CrmProduct, PRICING_PLANS, PricingPlan } from '../data/content';
import { apiRequest, clearAuthTokens, getAccessToken, setAuthTokens } from '../lib/api';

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
  authLoading: boolean;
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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [checkout, setCheckout] = useState<CheckoutState>(DEFAULT_CHECKOUT);
  const [customerUser, setCustomerUser] = useState<CustomerUser | null>(null);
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
        if (getAccessToken()) {
          const meRes = await apiRequest<{ user: CustomerUser }>('/api/auth/me');
          if (active && meRes.user) {
            setCustomerUser(meRes.user);
            applyUserToCheckout(meRes.user);
          }
        } else {
          const refreshRes = await apiRequest<{
            accessToken: string;
            refreshToken?: string;
            user: CustomerUser;
          }>('/api/auth/refresh', {
            method: 'POST',
            skipAuth: true,
          });
          if (active && refreshRes.accessToken && refreshRes.user) {
            setAuthTokens(refreshRes.accessToken, refreshRes.refreshToken);
            setCustomerUser(refreshRes.user);
            applyUserToCheckout(refreshRes.user);
          }
        }
      } catch {
        // Visitor has no active session — allowed on public browsing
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
    setAuthTokens(accessToken, refreshToken);
    setCustomerUser(user);
    applyUserToCheckout(user);
  };

  const logoutCustomer = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore logout network errors
    }
    clearAuthTokens();
    setCustomerUser(null);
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
        authLoading,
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
