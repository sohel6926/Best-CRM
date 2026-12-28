import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, clearAuthTokens, getAccessToken, setAuthTokens } from '../lib/api';

// ----------------------------------------------------
// Types matching CODTECH Scope of Work & Live API
// ----------------------------------------------------

export type AdminRole = 'super_admin' | 'sales_staff' | 'support_staff';

export interface AdminUserSubscription {
  crmId: string;
  planId: string;
  billingCycle: string;
  startDate: string;
  endDate: string;
}

export interface AdminUser {
  id: string;
  tenantId?: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  crmId: string;
  planId: 'starter' | 'professional' | 'enterprise';
  billingCycle: 'monthly' | 'quarterly' | 'yearly';
  status: 'active' | 'blocked' | 'expired';
  joinedDate: string;
  expiresDate: string;
  amountPaid: number;
  region: string;
  jobRole?: string;
  allowedModules?: string[] | null;
  activeSubscriptions?: AdminUserSubscription[];
  activityHistory: { date: string; action: string }[];
}

export interface SaleTransaction {
  id: string;
  invoiceNo: string;
  customerName: string;
  businessName: string;
  crmName: string;
  crmId: string;
  planName: string;
  billingCycle: 'monthly' | 'quarterly' | 'yearly';
  amount: number;
  gstAmount: number;
  totalAmount: number;
  date: string;
  status: 'paid' | 'pending' | 'refunded';
  paymentGateway: 'Razorpay' | 'UPI' | 'Card' | 'NetBanking';
  region: string;
}

export interface LeadItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessType: string;
  crmInterest: string;
  status: 'new' | 'contacted' | 'converted' | 'closed';
  assignedTo: string;
  source: 'Website Demo' | 'Contact Form' | 'WhatsApp' | 'Consultation';
  notes: string[];
  reminderDate?: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNo: string;
  userName: string;
  userEmail: string;
  crmName: string;
  subject: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignedTo: string;
  createdAt: string;
  messages: { sender: 'user' | 'admin'; text: string; time: string }[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'General' | 'Billing' | 'CRM Features' | 'Mobile App';
}

export interface DynamicPricingRule {
  id: string;
  title: string;
  ruleType: 'region' | 'season' | 'volume' | 'offer';
  targetPlan: 'all' | 'starter' | 'professional' | 'enterprise';
  discountPercentage: number;
  region?: string;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface PriceHistoryLog {
  id: string;
  planName: string;
  oldPrice: number;
  newPrice: number;
  changedBy: string;
  date: string;
  reason: string;
  canRollback: boolean;
}

export interface CouponItem {
  code: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrder: number;
  validTill: string;
  usageCount: number;
  maxUses?: number;
  active: boolean;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  user: string;
  role: AdminRole;
  action: string;
  ip: string;
}

export interface WebsiteAnnouncement {
  enabled: boolean;
  badge: string;
  message: string;
  linkText: string;
  linkUrl: string;
  theme?: string;
}

export interface BranchItem {
  id: string;
  name: string;
  brand: string;
  type: string;
  gstin: string;
  fssaiNumber: string;
  manager: string;
  phone: string;
  address: string;
  status: 'Active' | 'Under Audit' | 'Maintenance' | 'Inactive';
  capacityPerDay: string;
}

export interface SiteConfig {
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  supportPhone: string;
  supportEmail: string;
  supportWhatsApp: string;
  gstRate?: number;
}

const DEFAULT_ANNOUNCEMENT: WebsiteAnnouncement = {
  enabled: false,
  badge: 'NEW',
  message: '',
  linkText: 'Explore',
  linkUrl: '/#crms',
};

const DEFAULT_SITE_CONFIG: SiteConfig = {
  heroEyebrow: 'All-in-One CRM Software Ecosystem',
  heroTitle: 'Run Your Entire Business On One Platform',
  heroDescription:
    'Tailor-made CRM solutions with integrated billing, automated GST invoicing, customer WhatsApp engagement, and real-time operations tracking.',
  supportPhone: '+91 98490 22110',
  supportEmail: 'contact@bestcrm.in',
  supportWhatsApp: '+919849022110',
  gstRate: 18,
};

interface AdminContextType {
  role: AdminRole;
  setRole: (r: AdminRole) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  loginAdmin: (email: string, password: string) => Promise<boolean>;
  logoutAdmin: () => Promise<void>;
  refreshAllData: () => Promise<void>;
  users: AdminUser[];
  addUser: (u: Omit<AdminUser, 'id' | 'joinedDate' | 'activityHistory'> & { password?: string }) => void;
  updateUser: (id: string, updatedFields: Partial<AdminUser>) => void;
  grantCrmSubscription: (
    userId: string,
    crmId: string,
    planId: 'starter' | 'professional' | 'enterprise',
    billingCycle: 'monthly' | 'yearly'
  ) => void;
  toggleUserStatus: (id: string) => void;
  deleteUser: (id: string) => void;
  transactions: SaleTransaction[];
  leads: LeadItem[];
  addLead: (lead: Omit<LeadItem, 'id' | 'createdAt'>) => void;
  updateLead: (id: string, updatedFields: Partial<LeadItem>) => void;
  deleteLead: (id: string) => void;
  updateLeadStatus: (id: string, status: LeadItem['status']) => void;
  addLeadNote: (id: string, note: string) => void;
  assignLead: (id: string, staff: string) => void;
  tickets: SupportTicket[];
  addTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'messages'>) => void;
  deleteTicket: (id: string) => void;
  updateTicketStatus: (id: string, status: SupportTicket['status']) => void;
  assignTicket: (id: string, staff: string) => void;
  addTicketReply: (id: string, text: string) => void;
  rules: DynamicPricingRule[];
  addRule: (r: Omit<DynamicPricingRule, 'id'>) => void;
  updateRule: (id: string, updatedFields: Partial<DynamicPricingRule>) => void;
  toggleRule: (id: string) => void;
  deleteRule: (id: string) => void;
  priceLogs: PriceHistoryLog[];
  rollbackPriceChange: (id: string) => void;
  coupons: CouponItem[];
  addCoupon: (c: CouponItem) => void;
  toggleCoupon: (code: string) => void;
  deleteCoupon: (code: string) => void;
  announcement: WebsiteAnnouncement;
  setAnnouncement: React.Dispatch<React.SetStateAction<WebsiteAnnouncement>>;
  branches: BranchItem[];
  addBranch: (b: Omit<BranchItem, 'id'>) => void;
  updateBranch: (id: string, updatedFields: Partial<BranchItem>) => void;
  deleteBranch: (id: string) => void;
  siteConfig: SiteConfig;
  updateSiteConfig: (config: Partial<SiteConfig>) => void;
  auditLogs: AuditLogItem[];
  logAuditAction: (action: string) => void;
  customPlanPrices: Record<string, number>;
  updatePlanPrice: (planId: string, newPrice: number, reason: string) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

function monthIsoDate(monthsAgo: number, day: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(day);
  return d.toISOString().slice(0, 10);
}

const DEMO_TRANSACTIONS: SaleTransaction[] = [
  {
    id: 'demo-tx-1',
    invoiceNo: 'INV-2026-101',
    customerName: 'M. Varma Caterers',
    businessName: 'Sri Sai Royal Catering',
    crmName: 'Catering CRM',
    crmId: 'catering-crm',
    planName: 'Enterprise',
    billingCycle: 'yearly',
    amount: 42000,
    gstAmount: 7560,
    totalAmount: 49560,
    date: monthIsoDate(0, 12),
    status: 'paid',
    paymentGateway: 'Razorpay',
    region: 'Hyderabad, TS',
  },
  {
    id: 'demo-tx-2',
    invoiceNo: 'INV-2026-102',
    customerName: 'Ramesh Reddy',
    businessName: 'GreenPark Mens & Womens PG',
    crmName: 'Hostel CRM',
    crmId: 'hostel-crm',
    planName: 'Professional',
    billingCycle: 'yearly',
    amount: 24000,
    gstAmount: 4320,
    totalAmount: 28320,
    date: monthIsoDate(0, 6),
    status: 'paid',
    paymentGateway: 'UPI',
    region: 'Bengaluru, KA',
  },
  {
    id: 'demo-tx-3',
    invoiceNo: 'INV-2026-103',
    customerName: 'K. Rajasekhar',
    businessName: 'Grand Kohinoor Suites',
    crmName: 'Hotel CRM',
    crmId: 'hotel-crm',
    planName: 'Enterprise',
    billingCycle: 'yearly',
    amount: 48000,
    gstAmount: 8640,
    totalAmount: 56640,
    date: monthIsoDate(1, 18),
    status: 'paid',
    paymentGateway: 'NetBanking',
    region: 'Pune, MH',
  },
  {
    id: 'demo-tx-4',
    invoiceNo: 'INV-2026-104',
    customerName: 'Ananya Foods',
    businessName: 'Guntur Karam & Spice Co.',
    crmName: 'Karam-Podi CRM',
    crmId: 'karam-podi-crm',
    planName: 'Professional',
    billingCycle: 'yearly',
    amount: 28000,
    gstAmount: 5040,
    totalAmount: 33040,
    date: monthIsoDate(2, 14),
    status: 'paid',
    paymentGateway: 'UPI',
    region: 'Vijayawada, AP',
  },
  {
    id: 'demo-tx-5',
    invoiceNo: 'INV-2026-105',
    customerName: 'Vikram Tiffins',
    businessName: 'Hitec Corporate Dabba',
    crmName: 'Lunch-Box CRM',
    crmId: 'lunch-box-crm',
    planName: 'Professional',
    billingCycle: 'yearly',
    amount: 32000,
    gstAmount: 5760,
    totalAmount: 37760,
    date: monthIsoDate(3, 10),
    status: 'paid',
    paymentGateway: 'Razorpay',
    region: 'Hyderabad, TS',
  },
  {
    id: 'demo-tx-6',
    invoiceNo: 'INV-2026-106',
    customerName: 'Smt. Padma Pickles',
    businessName: 'Avakaya Heritage Exports',
    crmName: 'Pickle Sales CRM',
    crmId: 'pickles-crm',
    planName: 'Starter',
    billingCycle: 'yearly',
    amount: 18000,
    gstAmount: 3240,
    totalAmount: 21240,
    date: monthIsoDate(4, 20),
    status: 'paid',
    paymentGateway: 'UPI',
    region: 'Guntur, AP',
  },
  {
    id: 'demo-tx-7',
    invoiceNo: 'INV-2026-107',
    customerName: 'Srinivas Bakery',
    businessName: 'OvenFresh Canteens',
    crmName: 'Bakery & Canteens CRM',
    crmId: 'bakery-canteen-crm',
    planName: 'Professional',
    billingCycle: 'monthly',
    amount: 15000,
    gstAmount: 2700,
    totalAmount: 17700,
    date: monthIsoDate(5, 8),
    status: 'paid',
    paymentGateway: 'Razorpay',
    region: 'Chennai, TN',
  },
];

const DEMO_LEADS: LeadItem[] = [
  {
    id: 'demo-lead-1',
    name: 'Suresh Babu',
    email: 'suresh@royalbanquets.in',
    phone: '9849011223',
    businessType: 'Wedding & Event Catering',
    crmInterest: 'Catering CRM',
    status: 'new',
    assignedTo: 'Sales Team',
    source: 'Website Demo',
    notes: ['Requested 1,500-plate wedding costing demo'],
    createdAt: monthIsoDate(0, 14),
  },
  {
    id: 'demo-lead-2',
    name: 'Priya Menon',
    email: 'priya@urbanstaypg.com',
    phone: '9700144556',
    businessType: '350-Bed Student Hostel',
    crmInterest: 'Hostel CRM',
    status: 'contacted',
    assignedTo: 'Anil',
    source: 'WhatsApp',
    notes: ['Needs biometric gate-pass + monthly mess billing'],
    createdAt: monthIsoDate(0, 11),
  },
  {
    id: 'demo-lead-3',
    name: 'Karthik Rao',
    email: 'karthik@godavaripickles.in',
    phone: '9988277665',
    businessType: 'Artisanal Pickle Exports',
    crmInterest: 'Pickle Sales CRM',
    status: 'converted',
    assignedTo: 'Meera',
    source: 'Consultation',
    notes: ['Interested in NRI export & jaadi curing tracker'],
    createdAt: monthIsoDate(0, 5),
  },
];

const DEMO_TICKETS: SupportTicket[] = [
  {
    id: 'demo-tkt-1',
    ticketNo: 'SUP-2026-01',
    userName: 'M. Varma Caterers',
    userEmail: 'varma@srisaircatering.in',
    crmName: 'Catering CRM',
    subject: 'Custom WhatsApp Gate-Pass header logo setup',
    priority: 'high',
    status: 'open',
    assignedTo: 'Support Desk',
    createdAt: monthIsoDate(0, 13),
    messages: [{ sender: 'user', text: 'Please enable our company GSTIN on printed vessel gate passes.', time: '10:30 AM' }],
  },
  {
    id: 'demo-tkt-2',
    ticketNo: 'SUP-2026-02',
    userName: 'GreenPark PG',
    userEmail: 'admin@greenparkpg.in',
    crmName: 'Hostel CRM',
    subject: 'Bulk electricity meter CSV import assistance',
    priority: 'medium',
    status: 'in_progress',
    assignedTo: 'Ravi (Tech)',
    createdAt: monthIsoDate(0, 9),
    messages: [{ sender: 'user', text: 'Need help mapping Room 101-210 sub-meter columns.', time: '03:15 PM' }],
  },
];

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<AdminRole>('super_admin');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname.startsWith('/admin') && Boolean(getAccessToken());
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [transactions, setTransactions] = useState<SaleTransaction[]>(DEMO_TRANSACTIONS);
  const [leads, setLeads] = useState<LeadItem[]>(DEMO_LEADS);
  const [tickets, setTickets] = useState<SupportTicket[]>(DEMO_TICKETS);
  const [rules, setRules] = useState<DynamicPricingRule[]>([]);
  const [priceLogs, setPriceLogs] = useState<PriceHistoryLog[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [announcement, setAnnouncement] = useState<WebsiteAnnouncement>(DEFAULT_ANNOUNCEMENT);
  const [customPlanPrices, setCustomPlanPrices] = useState<Record<string, number>>({
    starter: 999,
    professional: 2499,
    enterprise: 4999,
  });
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);

  const refreshAllData = useCallback(async () => {
    if (!getAccessToken()) return;
    setIsLoading(true);
    try {
      const [
        usersRes,
        leadsRes,
        ticketsRes,
        rulesRes,
        couponsRes,
        branchesRes,
        auditRes,
        salesRes,
        siteConfigRes,
      ] = await Promise.all([
        apiRequest<{
          users: Array<Record<string, unknown>>;
          subscriptions?: Array<Record<string, unknown>>;
        }>('/api/admin/users'),
        apiRequest<{ leads: Array<Record<string, unknown>> }>('/api/admin/leads'),
        apiRequest<{ tickets: Array<Record<string, unknown>> }>('/api/admin/tickets'),
        apiRequest<{ pricingRules: Array<Record<string, unknown>> }>('/api/admin/pricing-rules'),
        apiRequest<{ coupons: Array<Record<string, unknown>> }>('/api/admin/coupons'),
        apiRequest<{ branches: Array<Record<string, unknown>> }>('/api/admin/branches'),
        apiRequest<{ auditLogs: Array<Record<string, unknown>> }>('/api/admin/audit-logs'),
        apiRequest<{ sales: Array<Record<string, unknown>> }>('/api/admin/sales'),
        apiRequest<{ config: Record<string, unknown> | null }>('/api/admin/site-config'),
      ]);

      const rawSubs = usersRes.subscriptions || [];
      setUsers(
        (usersRes.users || []).map((u) => {
          const tenantId = String(u.tenantId || '');
          const userSubs: AdminUserSubscription[] = rawSubs
            .filter((s) => String(s.tenantId || '') === tenantId)
            .map((s) => {
              const d = (s.data as Record<string, unknown>) || {};
              return {
                crmId: String(s.crmId || ''),
                planId: String(d.planId || u.planId || 'professional'),
                billingCycle: String(d.billingCycle || u.billingCycle || 'monthly'),
                startDate: String(d.startDate || s.createdAt || '').slice(0, 10),
                endDate: String(d.endDate || '').slice(0, 10),
              };
            });

          const totalPaid = rawSubs
            .filter((s) => String(s.tenantId || '') === tenantId)
            .reduce((sum, s) => {
              const d = (s.data as Record<string, unknown>) || {};
              return sum + Number(d.amountPaid || 0);
            }, 0);

          return {
            id: String(u.id),
            tenantId,
            name: String(u.name || ''),
            email: String(u.email || ''),
            phone: String(u.phone || ''),
            businessName: String(u.businessName || ''),
            crmId: String(u.crmId || 'catering-crm'),
            planId: (u.planId as AdminUser['planId']) || 'professional',
            billingCycle: (u.billingCycle as AdminUser['billingCycle']) || 'monthly',
            status: (u.status as AdminUser['status']) || 'active',
            joinedDate: String(u.createdAt || '').slice(0, 10),
            expiresDate: userSubs[0]?.endDate || '',
            amountPaid: totalPaid,
            region: String(u.region || ''),
            jobRole: String(u.jobRole || 'Owner'),
            allowedModules: Array.isArray(u.allowedModules)
              ? (u.allowedModules as string[])
              : null,
            activeSubscriptions: userSubs,
            activityHistory: [],
          };
        })
      );

      const mappedSales: SaleTransaction[] = (salesRes.sales || []).map((s, idx) => ({
        id: String(s.id),
        invoiceNo: String(s.reference || `INV-${1001 + idx}`),
        customerName: String(s.party || ''),
        businessName: String(s.party || ''),
        crmName: String(s.category || 'CRM Subscription'),
        crmId: 'catering-crm',
        planName: 'Subscription',
        billingCycle: 'monthly',
        amount: Number(s.amount || 0),
        gstAmount: Math.round(Number(s.amount || 0) * 0.18),
        totalAmount: Number(s.amount || 0),
        date: String(s.createdAt || '').slice(0, 10),
        status: 'paid',
        paymentGateway: 'UPI',
        region: 'India',
      }));
      setTransactions(mappedSales.length > 0 ? mappedSales : DEMO_TRANSACTIONS);

      if (siteConfigRes.config) {
        const cfg = siteConfigRes.config;
        if (cfg.announcement && typeof cfg.announcement === 'object') {
          setAnnouncement(cfg.announcement as WebsiteAnnouncement);
        }
        if (cfg.siteConfig && typeof cfg.siteConfig === 'object') {
          setSiteConfig(cfg.siteConfig as SiteConfig);
        }
        if (cfg.customPlanPrices && typeof cfg.customPlanPrices === 'object') {
          setCustomPlanPrices(cfg.customPlanPrices as Record<string, number>);
        }
      }

      const mappedLeads: LeadItem[] = (leadsRes.leads || []).map((l) => ({
        id: String(l.id),
        name: String(l.name || ''),
        email: String(l.email || ''),
        phone: String(l.phone || ''),
        businessType: String(l.businessType || ''),
        crmInterest: String(l.crmInterest || ''),
        status: (l.status as LeadItem['status']) || 'new',
        assignedTo: String(l.assignedTo || ''),
        source: (l.source as LeadItem['source']) || 'Website Demo',
        notes: Array.isArray(l.notes)
          ? l.notes.map((n) => (typeof n === 'string' ? n : String((n as Record<string, unknown>).text || '')))
          : [],
        createdAt: String(l.createdAt || '').slice(0, 10),
      }));
      setLeads(mappedLeads.length > 0 ? mappedLeads : DEMO_LEADS);

      const mappedTickets: SupportTicket[] = (ticketsRes.tickets || []).map((t) => ({
        id: String(t.id),
        ticketNo: String(t.ticketNo || ''),
        userName: String(t.userName || ''),
        userEmail: String(t.userEmail || ''),
        crmName: String(t.crmName || ''),
        subject: String(t.subject || ''),
        priority: (t.priority as SupportTicket['priority']) || 'medium',
        status: (t.status as SupportTicket['status']) || 'open',
        assignedTo: String(t.assignedTo || ''),
        createdAt: String(t.createdAt || '').slice(0, 10),
        messages: Array.isArray(t.messages)
          ? t.messages.map((m) => ({
              sender: 'user',
              text: String((m as Record<string, unknown>).text || ''),
              time: String((m as Record<string, unknown>).createdAt || ''),
            }))
          : [],
      }));
      setTickets(mappedTickets.length > 0 ? mappedTickets : DEMO_TICKETS);

      setRules(
        (rulesRes.pricingRules || []).map((r) => ({
          id: String(r.id),
          title: String(r.title || ''),
          ruleType: (r.ruleType as DynamicPricingRule['ruleType']) || 'offer',
          targetPlan: (r.targetPlan as DynamicPricingRule['targetPlan']) || 'all',
          discountPercentage: Number(r.discountPercentage || 0),
          region: r.region ? String(r.region) : undefined,
          startDate: String(r.startDate || ''),
          endDate: String(r.endDate || ''),
          active: Boolean(r.active),
        }))
      );

      setCoupons(
        (couponsRes.coupons || []).map((c) => ({
          code: String(c.code || ''),
          discountType: 'percentage',
          discountValue: Number(c.discountPercent || 0),
          minOrder: 0,
          validTill: '',
          usageCount: Number(c.usageCount || 0),
          maxUses: Number(c.maxUses || 100),
          active: Boolean(c.active),
        }))
      );

      setBranches(
        (branchesRes.branches || []).map((b) => ({
          id: String(b.id),
          name: String(b.name || ''),
          brand: String(b.brand || ''),
          type: (b.type as BranchItem['type']) || 'Central Kitchen',
          gstin: String(b.gstin || ''),
          fssaiNumber: String(b.fssaiNumber || ''),
          manager: String(b.manager || ''),
          phone: String(b.phone || ''),
          address: String(b.address || ''),
          status: (b.status as BranchItem['status']) || 'Active',
          capacityPerDay: String(b.capacityPerDay || ''),
        }))
      );

      setAuditLogs(
        (auditRes.auditLogs || []).map((a) => ({
          id: String(a.id),
          timestamp: String(a.createdAt || '').replace('T', ' ').slice(0, 19),
          user: String(a.userName || ''),
          role: 'super_admin',
          action: String(a.action || ''),
          ip: String(a.ip || ''),
        }))
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to load workspace data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void apiRequest<{ config: Record<string, unknown> | null }>('/api/public/site-config', {
      skipAuth: true,
    })
      .then((res) => {
        if (!res.config) return;
        if (res.config.announcement && typeof res.config.announcement === 'object') {
          setAnnouncement(res.config.announcement as WebsiteAnnouncement);
        }
        if (res.config.siteConfig && typeof res.config.siteConfig === 'object') {
          setSiteConfig(res.config.siteConfig as SiteConfig);
        }
        if (res.config.customPlanPrices && typeof res.config.customPlanPrices === 'object') {
          setCustomPlanPrices(res.config.customPlanPrices as Record<string, number>);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isAuthenticated && typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      void refreshAllData();
    }
  }, [isAuthenticated, refreshAllData]);

  const loginAdmin = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    setIsLoading(true);
    try {
      const res = await apiRequest<{
        accessToken: string;
        refreshToken?: string;
      }>('/api/auth/login', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ email, password }),
      });
      setAuthTokens(res.accessToken, res.refreshToken);
      setIsAuthenticated(true);
      return true;
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logoutAdmin = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network error during logout
    }
    clearAuthTokens();
    setIsAuthenticated(false);
    setUsers([]);
    setLeads([]);
    setTickets([]);
    setBranches([]);
    setAuditLogs([]);
  };

  const logAuditAction = (action: string) => {
    const item: AuditLogItem = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      user: role,
      role,
      action,
      ip: 'api',
    };
    setAuditLogs((prev) => [item, ...prev]);
  };

  const addUser = (u: Omit<AdminUser, 'id' | 'joinedDate' | 'activityHistory'> & { password?: string }) => {
    const { password, ...userFields } = u;
    const newUser: AdminUser = {
      ...userFields,
      id: `usr-${Date.now().toString().slice(-4)}`,
      joinedDate: new Date().toISOString().split('T')[0],
      activityHistory: [{ date: 'Just now', action: 'Account registered' }],
    };
    setUsers((prev) => [newUser, ...prev]);
    void apiRequest<{ user: AdminUser }>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({ ...userFields, ...(password ? { password } : {}) }),
    })
      .then((res) => {
        if (res.user?.id) {
          setUsers((prev) =>
            prev.map((item) =>
              item.id === newUser.id ? { ...newUser, id: res.user.id, tenantId: res.user.tenantId } : item
            )
          );
        }
      })
      .catch(() => {});
    logAuditAction(`Created user account for ${u.businessName} (${u.name})`);
  };

  const updateUser = (id: string, updatedFields: Partial<AdminUser>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updatedFields } : u)));
    void apiRequest(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify(updatedFields),
    }).catch(() => {});
  };

  const grantCrmSubscription = (
    userId: string,
    crmId: string,
    planId: 'starter' | 'professional' | 'enterprise',
    billingCycle: 'monthly' | 'yearly'
  ) => {
    const startDate = new Date();
    const endDate = new Date(startDate);
    if (billingCycle === 'yearly') endDate.setFullYear(endDate.getFullYear() + 1);
    else endDate.setMonth(endDate.getMonth() + 1);

    const nextSub: AdminUserSubscription = {
      crmId,
      planId,
      billingCycle,
      startDate: startDate.toISOString().slice(0, 10),
      endDate: endDate.toISOString().slice(0, 10),
    };

    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              crmId,
              planId,
              billingCycle,
              expiresDate: nextSub.endDate,
              activeSubscriptions: [
                nextSub,
                ...(u.activeSubscriptions || []).filter((s) => s.crmId !== crmId),
              ],
            }
          : u
      )
    );

    void apiRequest(`/api/admin/users/${userId}/subscriptions`, {
      method: 'POST',
      body: JSON.stringify({ crmId, planId, billingCycle }),
    }).catch(() => {});
  };

  const toggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const nextStatus = u.status === 'active' ? 'blocked' : 'active';
        void apiRequest(`/api/admin/users/${id}/role`, {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus }),
        }).catch(() => {});
        return { ...u, status: nextStatus };
      })
    );
  };

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    void apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  const addBranch = (b: Omit<BranchItem, 'id'>) => {
    void apiRequest<{ branch: BranchItem }>('/api/admin/branches', {
      method: 'POST',
      body: JSON.stringify(b),
    })
      .then((res) => setBranches((prev) => [res.branch, ...prev]))
      .catch(() => {});
  };

  const updateBranch = (id: string, updatedFields: Partial<BranchItem>) => {
    setBranches((prev) => prev.map((b) => (b.id === id ? { ...b, ...updatedFields } : b)));
    void apiRequest(`/api/admin/branches/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updatedFields),
    }).catch(() => {});
  };

  const deleteBranch = (id: string) => {
    setBranches((prev) => prev.filter((b) => b.id !== id));
    void apiRequest(`/api/admin/branches/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  const addLead = (lead: Omit<LeadItem, 'id' | 'createdAt'>) => {
    void apiRequest<{ lead: LeadItem }>('/api/admin/leads', {
      method: 'POST',
      body: JSON.stringify(lead),
    })
      .then((res) => setLeads((prev) => [res.lead, ...prev]))
      .catch(() => {});
  };

  const updateLead = (id: string, updatedFields: Partial<LeadItem>) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...updatedFields } : l)));
    void apiRequest(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updatedFields),
    }).catch(() => {});
  };

  const deleteLead = (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
    void apiRequest(`/api/admin/leads/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  const updateLeadStatus = (id: string, status: LeadItem['status']) => {
    updateLead(id, { status });
  };

  const addLeadNote = (id: string, note: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, notes: [...l.notes, note] } : l))
    );
    void apiRequest(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ note }),
    }).catch(() => {});
  };

  const assignLead = (id: string, staff: string) => {
    updateLead(id, { assignedTo: staff });
  };

  const addTicket = (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'messages'>) => {
    void apiRequest<{ ticket: SupportTicket }>('/api/admin/tickets', {
      method: 'POST',
      body: JSON.stringify({ ...ticket, message: ticket.subject }),
    })
      .then((res) => setTickets((prev) => [res.ticket, ...prev]))
      .catch(() => {});
  };

  const deleteTicket = (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
  };

  const updateTicketStatus = (id: string, status: SupportTicket['status']) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    void apiRequest(`/api/admin/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }).catch(() => {});
  };

  const assignTicket = (id: string, staff: string) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, assignedTo: staff } : t)));
  };

  const addTicketReply = (id: string, text: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              messages: [...t.messages, { sender: 'admin', text, time: 'Just now' }],
            }
          : t
      )
    );
    void apiRequest(`/api/admin/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ reply: text }),
    }).catch(() => {});
  };

  const addRule = (r: Omit<DynamicPricingRule, 'id'>) => {
    void apiRequest<{ pricingRule: DynamicPricingRule }>('/api/admin/pricing-rules', {
      method: 'POST',
      body: JSON.stringify(r),
    })
      .then((res) => setRules((prev) => [res.pricingRule, ...prev]))
      .catch(() => {});
  };

  const updateRule = (id: string, updatedFields: Partial<DynamicPricingRule>) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...updatedFields } : r)));
  };

  const toggleRule = (id: string) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
    void apiRequest(`/api/admin/pricing-rules/${id}`, { method: 'PATCH' }).catch(() => {});
  };

  const deleteRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const rollbackPriceChange = (id: string) => {
    const target = priceLogs.find((l) => l.id === id);
    if (!target) return;
    setCustomPlanPrices((prev) => ({
      ...prev,
      [target.planName.toLowerCase()]: target.oldPrice,
    }));
  };

  const addCoupon = (c: CouponItem) => {
    setCoupons((prev) => [c, ...prev]);
    void apiRequest('/api/admin/coupons', {
      method: 'POST',
      body: JSON.stringify({
        code: c.code,
        discountPercent: c.discountValue,
        maxUses: c.maxUses ?? 100,
      }),
    }).catch(() => {});
  };

  const toggleCoupon = (code: string) => {
    setCoupons((prev) => prev.map((c) => (c.code === code ? { ...c, active: !c.active } : c)));
  };

  const deleteCoupon = (code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code));
  };

  const updateSiteConfig = (config: Partial<SiteConfig>) => {
    setSiteConfig((prev) => {
      const next = { ...prev, ...config };
      void apiRequest('/api/admin/site-config', {
        method: 'PATCH',
        body: JSON.stringify({ siteConfig: next }),
      }).catch(() => {});
      return next;
    });
  };

  const updatePlanPrice = (planId: string, newPrice: number, reason: string) => {
    const oldPrice = customPlanPrices[planId] ?? 0;
    setCustomPlanPrices((prev) => {
      const next = { ...prev, [planId]: newPrice };
      void apiRequest('/api/admin/site-config', {
        method: 'PATCH',
        body: JSON.stringify({ customPlanPrices: next }),
      }).catch(() => {});
      return next;
    });
    setPriceLogs((prev) => [
      {
        id: `pl-${Date.now()}`,
        planName: planId,
        oldPrice,
        newPrice,
        changedBy: role,
        date: new Date().toISOString().replace('T', ' ').slice(0, 19),
        reason,
        canRollback: true,
      },
      ...prev,
    ]);
  };

  return (
    <AdminContext.Provider
      value={{
        role,
        setRole,
        isAuthenticated,
        isLoading,
        authError,
        loginAdmin,
        logoutAdmin,
        refreshAllData,
        users,
        addUser,
        updateUser,
        grantCrmSubscription,
        toggleUserStatus,
        deleteUser,
        transactions,
        leads,
        addLead,
        updateLead,
        deleteLead,
        updateLeadStatus,
        addLeadNote,
        assignLead,
        tickets,
        addTicket,
        deleteTicket,
        updateTicketStatus,
        assignTicket,
        addTicketReply,
        rules,
        addRule,
        updateRule,
        toggleRule,
        deleteRule,
        priceLogs,
        rollbackPriceChange,
        coupons,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        announcement,
        setAnnouncement,
        branches,
        addBranch,
        updateBranch,
        deleteBranch,
        siteConfig,
        updateSiteConfig,
        auditLogs,
        logAuditAction,
        customPlanPrices,
        updatePlanPrice,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within an AdminProvider');
  return ctx;
}
