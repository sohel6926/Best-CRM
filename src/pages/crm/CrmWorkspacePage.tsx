import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useParams, useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Printer,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { WhatsAppIcon } from '../../components/WhatsAppIcon';
import { CRM_PRODUCTS } from '../../data/content';
import { CrmIcon } from '../../components/CrmIcon';
import { CustomerUser, useApp } from '../../context/AppContext';
import { apiRequest } from '../../lib/api';
import { StaffAccessManager } from '../../components/StaffAccessManager';
import { CrmApprovalsModal } from '../../components/CrmApprovalsModal';
import { CrmLedgerModal } from '../../components/CrmLedgerModal';
import { ForgotPasswordModal } from '../../components/ForgotPasswordModal';
import { getModulesForCrm } from '../../data/crmModules';
import { CrmWorkspaceActionsProvider } from './shared/CrmWorkspaceActionsContext';
const CateringFullSuite = lazy(() =>
  import('./catering/CateringFullSuite').then((m) => ({ default: m.CateringFullSuite })),
);
const HostelFullSuite = lazy(() =>
  import('./hostel/HostelFullSuite').then((m) => ({ default: m.HostelFullSuite })),
);
const HotelFullSuite = lazy(() =>
  import('./hotel/HotelFullSuite').then((m) => ({ default: m.HotelFullSuite })),
);
const PickleFullSuite = lazy(() =>
  import('./pickles/PickleFullSuite').then((m) => ({ default: m.PickleFullSuite })),
);
const LunchFullSuite = lazy(() =>
  import('./lunch-box/LunchFullSuite').then((m) => ({ default: m.LunchFullSuite })),
);
const CloudKitchenFullSuite = lazy(() =>
  import('./cloud-kitchen/CloudKitchenFullSuite').then((m) => ({ default: m.CloudKitchenFullSuite })),
);
const BakeryFullSuite = lazy(() =>
  import('./bakery-canteen/BakeryFullSuite').then((m) => ({ default: m.BakeryFullSuite })),
);

export const CRM_ROUTE_MAP: Record<string, string> = {
  'catering-crm': 'catering-crm',
  'hostel-crm': 'hostel-crm',
  'hotel-crm': 'hotel-crm',
  // 'karampodi-crm': 'karam-podi-crm',
  // 'karam-podi-crm': 'karam-podi-crm',
  'picklesales-crm': 'pickles-sales-crm',
  'pickle-sales-crm': 'pickles-sales-crm',
  'pickles-sales-crm': 'pickles-sales-crm',
  'lunchboxes-crm': 'lunch-box-crm',
  'lunch-boxes-crm': 'lunch-box-crm',
  'lunch-box-crm': 'lunch-box-crm',
  'tiffin-crm': 'lunch-box-crm',
  'cloud-kitchen-crm': 'cloud-kitchen-crm',
  'bakery-canteen-crm': 'bakery-canteen-crm',
  'bakery-crm': 'bakery-canteen-crm',
  'canteens-crm': 'bakery-canteen-crm',
  'canteen-crm': 'bakery-canteen-crm',
};

const CRM_STANDALONE_PATHS: Record<string, string> = {
  'catering-crm': '/catering-crm',
  'hostel-crm': '/hostel-crm',
  'hotel-crm': '/hotel-crm',
  'pickles-sales-crm': '/picklesales-crm',
  'lunch-box-crm': '/tiffin-crm',
  'cloud-kitchen-crm': '/cloud-kitchen-crm',
  'bakery-canteen-crm': '/bakery-canteen-crm',
};

export function CrmWorkspacePage({ fixedCrmId }: { fixedCrmId?: string } = {}) {
  const { crmId } = useParams<{ crmId: string }>();
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Resolve target CRM ID from prop, param, or pathname
  const pathKey = pathname.replace(/^\//, '').split('?')[0].split('/')[0];
  const targetId = fixedCrmId || (crmId ? CRM_ROUTE_MAP[crmId] || crmId : CRM_ROUTE_MAP[pathKey] || 'catering-crm');
  const selectedCrmId = CRM_ROUTE_MAP[targetId] || targetId;
  const currentCrm = CRM_PRODUCTS.find((c) => c.id === selectedCrmId) || CRM_PRODUCTS[0];

  const {
    isCustomerLoggedIn,
    authLoading,
    customerUser,
    purchasedPlans,
    setCustomerSession,
    logoutCustomer,
  } = useApp();

  const [statusNotification, setStatusNotification] = useState<string | null>(null);
  const activeWorkspaceView = searchParams.get('view');
  const staffModalOpen = activeWorkspaceView === 'staff';
  const approvalsModalOpen = activeWorkspaceView === 'approvals';
  const ledgerModalOpen = activeWorkspaceView === 'cashbook';

  const setWorkspaceView = (view: 'staff' | 'approvals' | 'cashbook' | null) => {
    const next = new URLSearchParams(searchParams);
    if (view) {
      next.set('view', view);
    } else {
      next.delete('view');
    }
    setSearchParams(next);
  };
  const setStaffModalOpen = (open: boolean) => setWorkspaceView(open ? 'staff' : null);
  const setApprovalsModalOpen = (open: boolean) => setWorkspaceView(open ? 'approvals' : null);
  const setLedgerModalOpen = (open: boolean) => setWorkspaceView(open ? 'cashbook' : null);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const showNotification = (msg: string) => {
    setStatusNotification(msg);
    setTimeout(() => setStatusNotification(null), 3500);
  };

  const isOwnerOrAdmin =
    customerUser?.jobRole === 'Owner' || customerUser?.jobRole === 'Super Admin';
  const employeeAllowedModules =
    !isOwnerOrAdmin &&
      Array.isArray(customerUser?.allowedModules) &&
      customerUser.allowedModules.length > 0
      ? customerUser.allowedModules
      : null;

  const currentModulePage = searchParams.get('tab') || 'dashboard';

  useEffect(() => {
    if (
      isCustomerLoggedIn &&
      employeeAllowedModules &&
      !employeeAllowedModules.includes('all') &&
      !employeeAllowedModules.includes(currentModulePage)
    ) {
      setSearchParams({ tab: employeeAllowedModules[0] }, { replace: true });
    }
  }, [isCustomerLoggedIn, employeeAllowedModules, currentModulePage, setSearchParams]);

  const handleCrmLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await apiRequest<{
        accessToken: string;
        refreshToken?: string;
        user: CustomerUser;
      }>('/api/auth/login', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      setCustomerSession(res.accessToken, res.refreshToken, res.user);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid Email ID or Password.');
    } finally {
      setLoginLoading(false);
    }
  };

  const CRM_DEMO_CREDENTIALS: Record<string, { email: string; password: string }> = {
    'catering-crm': { email: 'catering@bestcrm.in', password: 'Catering@123' },
    'hotel-crm': { email: 'hotel@bestcrm.in', password: 'Hotel@123' },
    'hostel-crm': { email: 'hostel@bestcrm.in', password: 'Hostel@123' },
    'lunch-box-crm': { email: 'tiffin@bestcrm.in', password: 'Tiffin@123' },
    'cloud-kitchen-crm': { email: 'cloudkitchen@bestcrm.in', password: 'Kitchen@123' },
    'pickles-sales-crm': { email: 'pickles@bestcrm.in', password: 'Pickles@123' },
    'bakery-canteen-crm': { email: 'bakery@bestcrm.in', password: 'Bakery@123' },
  };

  const handleDemoCrmLogin = async () => {
    setLoginError('');
    setLoginLoading(true);
    const creds = CRM_DEMO_CREDENTIALS[selectedCrmId] || {
      email: 'demo.customer@bestcrm.in',
      password: 'Customer@123',
    };
    const demoUser: CustomerUser = {
      id: `demo-${selectedCrmId}`,
      tenantId: `demo-${selectedCrmId}`,
      name: `${currentCrm.name} Demo Owner`,
      email: creds.email,
      phone: '9876543211',
      jobRole: 'Owner',
      businessName: currentCrm.name,
      crmId: selectedCrmId,
      planId: 'professional',
      billingCycle: 'monthly',
      status: 'active',
      region: 'Hyderabad',
    };
    try {
      const res = await apiRequest<{
        accessToken: string;
        refreshToken?: string;
        user: CustomerUser;
      }>('/api/auth/login', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify(creds),
      });
      setCustomerSession(res.accessToken, res.refreshToken, res.user);
    } catch {
      try {
        const res = await apiRequest<{
          accessToken: string;
          refreshToken?: string;
          user: CustomerUser;
        }>('/api/auth/login', {
          method: 'POST',
          skipAuth: true,
          body: JSON.stringify({
            email: 'demo.customer@bestcrm.in',
            password: 'Customer@123',
          }),
        });
        setCustomerSession(res.accessToken, res.refreshToken, res.user);
      } catch {
        setCustomerSession('demo-test-session', undefined, demoUser);
      }
    } finally {
      setLoginLoading(false);
    }
  };

  if (authLoading && !isCustomerLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8FF] text-sm font-semibold text-[#5B21B6]">
        Verifying your CRM access...
      </div>
    );
  }

  if (!isCustomerLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F3EEFF] via-[#FAF8FF] to-white flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[24px] border border-[#DDD6FE] bg-white p-7 sm:p-8 shadow-[0_24px_60px_-18px_rgba(76,29,149,0.18)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#5B21B6]">
              <CrmIcon name={currentCrm.icon} className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED]">
                Client Workspace Login
              </p>
              <h1 className="text-xl font-extrabold text-[#1E1B4B]">{currentCrm.name}</h1>
            </div>
          </div>

          <p className="mt-3 text-sm text-[#475569]">
            Sign in with the Email ID and Password you created when registering on bestCRM.
          </p>

          {loginError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              {loginError}
            </div>
          )}

          <form onSubmit={handleCrmLogin} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1E1B4B] mb-1.5">Email ID *</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-4 py-2.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E1B4B] mb-1.5">Password *</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-10 py-2.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-[#64748B] hover:text-[#1E1B4B]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                className="text-xs font-bold text-[#5B21B6] hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-3 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 transition"
            >
              <span>{loginLoading ? 'Signing In...' : `Sign In to ${currentCrm.name}`}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              disabled={loginLoading}
              onClick={handleDemoCrmLogin}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDD6FE] bg-[#FAF8FF] px-5 py-2.5 text-xs font-extrabold text-[#5B21B6] hover:bg-[#F3EEFF] transition"
            >
              <span>Demo Login (Instant Test)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#64748B]">
            New customer?{' '}
            <Link to={`/login?redirect=${encodeURIComponent(pathname)}`} className="font-bold text-[#5B21B6] hover:underline">
              Register & Buy Subscription
            </Link>
          </p>
        </div>

        <ForgotPasswordModal
          open={forgotModalOpen}
          onClose={() => setForgotModalOpen(false)}
          initialEmail={loginEmail}
          title={`Reset ${currentCrm.name} Password`}
          onSuccess={(resetEmail, message) => {
            setLoginEmail(resetEmail);
            setLoginPassword('');
            showNotification(message);
          }}
        />
      </div>
    );
  }

  const activeSubForCrm = purchasedPlans.find((p) => p.crmId === selectedCrmId);
  const isSubExpired = Boolean(
    activeSubForCrm &&
    activeSubForCrm.endDate &&
    new Date(activeSubForCrm.endDate) <= new Date()
  );

  const hasCrmAccess =
    customerUser?.jobRole === 'Super Admin' ||
    (!isSubExpired &&
      (customerUser?.crmId === selectedCrmId ||
        (activeSubForCrm && activeSubForCrm.status === 'Active')));

  const switchableCrms = CRM_PRODUCTS.filter((c) => {
    if (customerUser?.jobRole === 'Super Admin') return true;
    const activePlan = purchasedPlans.find(
      (p) =>
        p.crmId === c.id &&
        p.status === 'Active' &&
        (!p.endDate || new Date(p.endDate) > new Date()),
    );
    return Boolean(activePlan || customerUser?.crmId === c.id);
  });

  if (!hasCrmAccess) {
    return (
      <div className="min-h-screen bg-[#FAF8FF] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[24px] border border-[#DDD6FE] bg-white p-7 sm:p-8 shadow-sm text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-[#1E1B4B]">
            {isSubExpired
              ? `Subscription Expired for ${currentCrm.name}`
              : `Subscription Required for ${currentCrm.name}`}
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            {isSubExpired
              ? `Your ${currentCrm.name} plan expired on ${activeSubForCrm?.endDate?.slice(0, 10)}. Renew your subscription to continue.`
              : `You are signed in as ${customerUser?.email}, but this account does not have an active subscription for ${currentCrm.name}.`}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              to="/checkout"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-3 text-sm font-bold text-white shadow-sm"
            >
              <span>Buy {currentCrm.name} Plan</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/profile/console"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-5 py-2.5 text-xs font-bold text-[#5B21B6] hover:bg-[#FAF8FF]"
            >
              <span>Back to My Console</span>
            </Link>
            <button
              type="button"
              onClick={() => void logoutCustomer()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <span>Sign Out & Switch Account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const crmBanner = (
    <div className="rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#2E1065] to-[#4C1D95] p-4 sm:p-6 text-white shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white border border-white/20 backdrop-blur-md">
            <CrmIcon name={currentCrm.icon} className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#DDD6FE]">
              Daily Business Management System
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold lg:text-3xl text-white drop-shadow-xs">{currentCrm.name}</h1>
            <p className="text-xs sm:text-sm text-[#E2E8F0] mt-0.5">{currentCrm.shortDesc}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => showNotification('Demo WhatsApp invoice & order PDF dispatched to customer!')}
            className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white px-4 py-2 text-xs font-extrabold shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>WhatsApp Bill</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white border border-white/20 hover:bg-white/25 active:scale-95 transition cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print Run</span>
          </button>
        </div>
      </div>
    </div>
  );

  const notificationElement = statusNotification ? (
    <div className="p-3.5 rounded-xl bg-green-100 border border-green-300 text-green-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
      <CheckCircle2 className="h-4 w-4 text-green-700" />
      {statusNotification}
    </div>
  ) : null;

  return (
    <div className="crm-mobile-enhanced min-h-screen w-full overflow-x-clip bg-[#F8FAFC] flex flex-col font-sans text-[#1E293B]">
      {/* Top Workspace Bar - Standalone Isolated Header (Edge-to-Edge) */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white px-4 py-3 shadow-xs sm:px-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
          {/* Left: CRM Brand Logo & Name */}
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#5B21B6] border border-purple-200">
                <CrmIcon name={currentCrm.icon} className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-extrabold text-base text-[#1E1B4B] truncate">{currentCrm.name}</span>
                <span className="hidden lg:inline-block shrink-0 rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-extrabold text-[#5B21B6] border border-purple-200">
                  CLIENT WORKSPACE
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 lg:hidden shrink-0">
              {switchableCrms.length > 1 && (
                <select
                  aria-label="Switch CRM Workspace"
                  value={selectedCrmId}
                  onChange={(e) => {
                    const nextCrmId = e.target.value;
                    navigate(CRM_STANDALONE_PATHS[nextCrmId] || `/crm/${nextCrmId}`);
                  }}
                  className="max-w-[130px] rounded-lg border border-[#DDD6FE] bg-[#FAF8FF] px-2 py-1 text-[11px] font-bold text-[#5B21B6] focus:border-[#7C3AED] focus:outline-none cursor-pointer"
                >
                  {switchableCrms.map((crm) => (
                    <option key={crm.id} value={crm.id}>
                      {crm.name}
                    </option>
                  ))}
                </select>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-1 text-[10px] font-bold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live</span>
              </span>
            </div>
          </div>

          {/* Right: Desktop Status Indicator + Approvals + Cashbook + Staff Access + Profile Link (Hidden on mobile; moved into hamburger drawer) */}
          <div className="hidden lg:flex items-center gap-2">
            {switchableCrms.length > 1 && (
              <select
                aria-label="Switch CRM Workspace"
                value={selectedCrmId}
                onChange={(e) => {
                  const nextCrmId = e.target.value;
                  navigate(CRM_STANDALONE_PATHS[nextCrmId] || `/crm/${nextCrmId}`);
                }}
                className="rounded-xl border border-[#DDD6FE] bg-[#FAF8FF] px-2.5 py-1.5 text-xs font-bold text-[#5B21B6] hover:border-[#7C3AED] focus:border-[#7C3AED] focus:outline-none cursor-pointer"
              >
                {switchableCrms.map((crm) => (
                  <option key={crm.id} value={crm.id}>
                    {crm.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => setApprovalsModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 shadow-xs hover:bg-amber-100 transition cursor-pointer"
            >
              <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Approvals</span>
            </button>
            {isOwnerOrAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setLedgerModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-xs hover:bg-emerald-100 transition cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0" />
                  <span>Cashbook</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStaffModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B21B6] px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#4C1D95] transition cursor-pointer"
                >
                  <Users className="h-3.5 w-3.5 shrink-0" />
                  <span>Staff Access</span>
                </button>
              </>
            )}
            <Link
              to="/profile/console"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-[#FAF8FF] px-3 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#F3EEFF]"
            >
              <span>My Console</span>
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 max-w-[220px]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
              <span className="truncate">{customerUser?.email || 'Live Client Workspace'}</span>
            </span>
          </div>
        </div>
      </header>

      {employeeAllowedModules && (
        <div className="border-b border-[#EDE9FE] bg-[#FAF8FF] px-4 py-2 sm:px-6 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5B21B6]">
            <KeyRound className="h-3.5 w-3.5" />
            Assigned Pages ({customerUser?.jobRole}):
          </span>
          {employeeAllowedModules.map((modKey) => {
            const label =
              getModulesForCrm(selectedCrmId).find((m) => m.key === modKey)?.label || modKey;
            const active = currentModulePage === modKey;
            return (
              <button
                key={modKey}
                type="button"
                onClick={() => setSearchParams({ tab: modKey })}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${active
                    ? 'bg-[#5B21B6] text-white'
                    : 'bg-white border border-[#DDD6FE] text-[#475569] hover:text-[#1E1B4B]'
                  }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      <StaffAccessManager
        open={staffModalOpen}
        onClose={() => setStaffModalOpen(false)}
        crmId={selectedCrmId}
        crmName={currentCrm.name}
      />

      <CrmApprovalsModal
        open={approvalsModalOpen}
        onClose={() => setApprovalsModalOpen(false)}
        canApprove={Boolean(isOwnerOrAdmin)}
        onNotify={showNotification}
      />

      <CrmLedgerModal
        open={ledgerModalOpen}
        onClose={() => setLedgerModalOpen(false)}
        onNotify={showNotification}
      />

      {/* Main Workspace Body - Edge-to-Edge Full Screen (Same as Admin Panel) */}
      <CrmWorkspaceActionsProvider
        value={{
          openApprovals: () => setApprovalsModalOpen(true),
          openCashbook: () => setLedgerModalOpen(true),
          openStaff: () => setStaffModalOpen(true),
          isOwnerOrAdmin: Boolean(isOwnerOrAdmin),
          userEmail: customerUser?.email,
        }}
      >
        <div className="flex flex-1 w-full min-w-0 min-h-[calc(100vh-57px)]">
        <Suspense
          fallback={
            <div className="flex-1 flex items-center justify-center p-12 text-xs font-bold text-[#5B21B6]">
              Loading {currentCrm.name}...
            </div>
          }
        >
          {selectedCrmId === 'catering-crm' && (
            <CateringFullSuite onNotify={showNotification} banner={crmBanner} statusNotification={notificationElement} />
          )}

          {selectedCrmId === 'hostel-crm' && (
            <HostelFullSuite onNotify={showNotification} banner={crmBanner} statusNotification={notificationElement} />
          )}

          {selectedCrmId === 'hotel-crm' && (
            <HotelFullSuite onNotify={showNotification} banner={crmBanner} statusNotification={notificationElement} />
          )}

          {/* {selectedCrmId === 'karam-podi-crm' && (
          <KaramFullSuite onNotify={showNotification} banner={crmBanner} statusNotification={notificationElement} />
        )} */}

          {selectedCrmId === 'pickles-sales-crm' && (
            <PickleFullSuite onNotify={showNotification} banner={crmBanner} statusNotification={notificationElement} />
          )}

          {selectedCrmId === 'lunch-box-crm' && (
            <LunchFullSuite onNotify={showNotification} banner={crmBanner} statusNotification={notificationElement} />
          )}

          {selectedCrmId === 'cloud-kitchen-crm' && (
            <CloudKitchenFullSuite onNotify={showNotification} banner={crmBanner} statusNotification={notificationElement} />
          )}

          {selectedCrmId === 'bakery-canteen-crm' && (
            <BakeryFullSuite onNotify={showNotification} banner={crmBanner} statusNotification={notificationElement} />
          )}
        </Suspense>
        </div>
      </CrmWorkspaceActionsProvider>
    </div>
  );
}
