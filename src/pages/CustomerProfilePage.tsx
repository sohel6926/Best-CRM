import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  CreditCard,
  ExternalLink,
  LifeBuoy,
  LogOut,
  Mail,
  MapPin,
  Phone,
  PlusCircle,
  Save,
  Terminal,
  User,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import {
  CustomerInquiryItem,
  CustomerUser,
  PurchasedPlan,
  useApp,
} from '../context/AppContext';
import { CRM_PRODUCTS, PRICING_PLANS } from '../data/content';

type ProfileSection = 'overview' | 'plans' | 'tickets' | 'console';

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getDaysRemaining(endIso: string): number {
  const diff = new Date(endIso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86400000));
}

export function CustomerProfilePage({ initialSection }: { initialSection?: ProfileSection }) {
  const {
    customerUser,
    isCustomerLoggedIn,
    authLoading,
    purchasedPlans,
    customerInquiries,
    addCustomerInquiry,
    logoutCustomer,
    setCustomerSession,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const deriveSection = (): ProfileSection => {
    if (initialSection) return initialSection;
    if (location.pathname.endsWith('/plans')) return 'plans';
    if (location.pathname.endsWith('/tickets')) return 'tickets';
    if (location.pathname.endsWith('/console')) return 'console';
    return 'overview';
  };

  const [section, setSection] = useState<ProfileSection>(deriveSection);
  const [profile, setProfile] = useState<CustomerUser | null>(customerUser);
  const [apiPlans, setApiPlans] = useState<PurchasedPlan[] | null>(null);
  const [apiTickets, setApiTickets] = useState<CustomerInquiryItem[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [error, setError] = useState('');

  // Editable profile fields
  const [name, setName] = useState(customerUser?.name || '');
  const [phone, setPhone] = useState(customerUser?.phone || '');
  const [businessName, setBusinessName] = useState(customerUser?.businessName || '');
  const [region, setRegion] = useState(customerUser?.region || '');

  // New ticket form
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCrm, setTicketCrm] = useState(CRM_PRODUCTS[0].name);
  const [ticketPriority, setTicketPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSubmitting, setTicketSubmitting] = useState(false);

  useEffect(() => {
    setSection(deriveSection());
  }, [location.pathname, initialSection]);

  useEffect(() => {
    if (!authLoading && !isCustomerLoggedIn) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`, { replace: true });
    }
  }, [authLoading, isCustomerLoggedIn, location.pathname, navigate]);

  useEffect(() => {
    if (!isCustomerLoggedIn) return;
    const loadData = async () => {
      try {
        const [profRes, plansRes, ticketRes] = await Promise.all([
          apiRequest<{ profile: CustomerUser }>('/api/customer/profile'),
          apiRequest<{
            purchasedPlans: Array<{
              id: string;
              crmId: string;
              planId: string;
              billingCycle: string;
              startDate: string;
              endDate: string;
              status: string;
            }>;
          }>('/api/customer/plans'),
          apiRequest<{ tickets: CustomerInquiryItem[] }>('/api/customer/tickets'),
        ]);
        setProfile(profRes.profile);
        setName(profRes.profile.name || '');
        setPhone(profRes.profile.phone || '');
        setBusinessName(profRes.profile.businessName || '');
        setRegion(profRes.profile.region || '');

        setApiPlans(
          (plansRes.purchasedPlans || []).map((p) => {
            const crm = CRM_PRODUCTS.find((c) => c.id === p.crmId) ?? CRM_PRODUCTS[0];
            const plan = PRICING_PLANS.find((pl) => pl.id === p.planId) ?? PRICING_PLANS[0];
            const cycle: 'monthly' | 'yearly' = p.billingCycle === 'yearly' ? 'yearly' : 'monthly';
            return {
              id: p.id,
              crmId: crm.id,
              crmName: crm.name,
              planId: (plan.id as PurchasedPlan['planId']) || 'professional',
              planName: plan.name,
              billingCycle: cycle,
              startDate: p.startDate,
              endDate: p.endDate,
              durationLabel: cycle === 'yearly' ? '1 Year (365 Days)' : '1 Month (30 Days)',
              status: p.status,
            };
          })
        );
        setApiTickets(ticketRes.tickets || []);
      } catch {
        if (customerUser) {
          setProfile(customerUser);
          setName(customerUser.name || '');
          setPhone(customerUser.phone || '');
          setBusinessName(customerUser.businessName || '');
          setRegion(customerUser.region || '');
        }
      }
    };
    void loadData();
  }, [isCustomerLoggedIn, customerUser]);

  const effectivePlans = apiPlans !== null && apiPlans.length > 0 ? apiPlans : purchasedPlans;
  const effectiveTickets =
    apiTickets !== null && apiTickets.length > 0 ? apiTickets : customerInquiries;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone && !/^\d{10}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setSaving(true);
    setError('');
    setSaveMessage('');
    try {
      const res = await apiRequest<{ profile: CustomerUser }>('/api/customer/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          businessName: businessName.trim(),
          region: region.trim() || undefined,
        }),
      });
      setProfile(res.profile);
      setCustomerSession('', undefined, res.profile);
      setSaveMessage('Profile updated successfully.');
    } catch {
      if (customerUser) {
        const updated = {
          ...customerUser,
          name: name.trim(),
          phone: phone.trim(),
          businessName: businessName.trim(),
          region: region.trim(),
        };
        setProfile(updated);
        setCustomerSession('', undefined, updated);
        setSaveMessage('Profile updated.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;
    setTicketSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ ticket: CustomerInquiryItem }>('/api/customer/tickets', {
        method: 'POST',
        body: JSON.stringify({
          subject: ticketSubject.trim(),
          crmName: ticketCrm,
          priority: ticketPriority,
          message: ticketMessage.trim(),
        }),
      });
      setApiTickets((prev) => [res.ticket, ...(prev || [])]);
      setTicketSubject('');
      setTicketMessage('');
    } catch {
      addCustomerInquiry({
        crmName: ticketCrm,
        subject: ticketSubject.trim(),
        priority: ticketPriority,
        status: 'open',
        sourceType: 'Support Ticket',
      });
      setTicketSubject('');
      setTicketMessage('');
    } finally {
      setTicketSubmitting(false);
    }
  };

  if (authLoading || !isCustomerLoggedIn) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm font-semibold text-[#5B21B6]">
        Loading your workspace...
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] bg-[#FAF8FF] py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Profile Header */}
        <div className="rounded-[24px] border border-[#DDD6FE] bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5B21B6] to-[#7C3AED] text-xl font-extrabold text-white">
              {(profile?.name || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#1E1B4B]">
                {profile?.name || 'Customer Account'}
              </h1>
              <p className="text-sm text-[#475569]">
                {profile?.email} • {profile?.phone || 'No mobile added'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              await logoutCustomer();
              navigate('/');
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-4 py-2.5 text-xs font-bold text-[#475569] hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Redirection Quick Cards: My Plans, My Tickets, My Console */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/profile/plans"
            className={`rounded-2xl border p-5 transition ${
              section === 'plans'
                ? 'border-[#7C3AED] bg-[#F3EEFF]'
                : 'border-[#EDE9FE] bg-white hover:border-[#C4B5FD]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-[#EDE9FE] p-2.5 text-[#5B21B6]">
                <CreditCard className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-[#7C3AED]" />
            </div>
            <h2 className="mt-4 text-base font-extrabold text-[#1E1B4B]">My Plans</h2>
            <p className="mt-1 text-xs text-[#475569]">
              {effectivePlans.length > 0
                ? `${effectivePlans.length} purchased CRM plan${effectivePlans.length === 1 ? '' : 's'}`
                : 'No plans purchased yet'}
            </p>
          </Link>

          <Link
            to="/profile/tickets"
            className={`rounded-2xl border p-5 transition ${
              section === 'tickets'
                ? 'border-[#7C3AED] bg-[#F3EEFF]'
                : 'border-[#EDE9FE] bg-white hover:border-[#C4B5FD]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-[#EDE9FE] p-2.5 text-[#5B21B6]">
                <LifeBuoy className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-[#7C3AED]" />
            </div>
            <h2 className="mt-4 text-base font-extrabold text-[#1E1B4B]">My Tickets</h2>
            <p className="mt-1 text-xs text-[#475569]">
              {effectiveTickets.length} inquiry / support ticket{effectiveTickets.length === 1 ? '' : 's'}
            </p>
          </Link>

          <Link
            to="/profile/console"
            className={`rounded-2xl border p-5 transition ${
              section === 'console'
                ? 'border-[#7C3AED] bg-[#F3EEFF]'
                : 'border-[#EDE9FE] bg-white hover:border-[#C4B5FD]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-[#EDE9FE] p-2.5 text-[#5B21B6]">
                <Terminal className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-[#7C3AED]" />
            </div>
            <h2 className="mt-4 text-base font-extrabold text-[#1E1B4B]">My Console</h2>
            <p className="mt-1 text-xs text-[#475569]">
              {effectivePlans.length > 0
                ? `Launch ${effectivePlans[0].crmName}`
                : 'Purchase a CRM to unlock console'}
            </p>
          </Link>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'overview', label: 'Profile Details', path: '/profile' },
              { id: 'plans', label: 'My Plans', path: '/profile/plans' },
              { id: 'tickets', label: 'My Tickets', path: '/profile/tickets' },
              { id: 'console', label: 'My Console', path: '/profile/console' },
            ] as const
          ).map((tab) => (
            <Link
              key={tab.id}
              to={tab.path}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                section === tab.id
                  ? 'bg-[#5B21B6] text-white'
                  : 'bg-white border border-[#DDD6FE] text-[#475569] hover:text-[#1E1B4B]'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}
        {saveMessage && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
            {saveMessage}
          </div>
        )}

        {/* Section: Overview */}
        {section === 'overview' && (
          <form
            onSubmit={handleSaveProfile}
            className="rounded-[24px] border border-[#DDD6FE] bg-white p-6 sm:p-8 shadow-sm space-y-5"
          >
            <h3 className="text-lg font-extrabold text-[#1E1B4B]">Customer Account Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-4 py-2.5 text-sm text-[#1E1B4B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1.5">
                  Verified Email ID
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                  <input
                    type="email"
                    disabled
                    value={profile?.email || ''}
                    className="w-full rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] pl-10 pr-4 py-2.5 text-sm text-[#64748B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-4 py-2.5 text-sm text-[#1E1B4B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1.5">
                  Business Name
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-4 py-2.5 text-sm text-[#1E1B4B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1.5">
                  City / Region
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="Hyderabad, Telangana"
                    className="w-full rounded-xl border border-[#DDD6FE] pl-10 pr-4 py-2.5 text-sm text-[#1E1B4B]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5B21B6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#4C1D95] disabled:opacity-60 transition"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </form>
        )}

        {/* Section: My Plans (Purchased CRMs Only) */}
        {section === 'plans' && (
          <div className="space-y-4">
            {effectivePlans.length === 0 ? (
              <div className="rounded-[24px] border border-[#DDD6FE] bg-white p-8 text-center shadow-sm">
                <h3 className="text-lg font-extrabold text-[#1E1B4B]">No Purchased Plans Yet</h3>
                <p className="mt-1 text-sm text-[#475569]">
                  You have not purchased any CRM subscription yet. Choose a CRM plan to get started.
                </p>
                <Link
                  to="/packages"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-2.5 text-sm font-bold text-white"
                >
                  <span>Explore Packages</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              effectivePlans.map((plan) => {
                const daysLeft = getDaysRemaining(plan.endDate);
                return (
                  <div
                    key={plan.id}
                    className="rounded-[24px] border border-[#DDD6FE] bg-white p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5"
                  >
                    <div className="space-y-2">
                      <span className="inline-block rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#15803D]">
                        {plan.status} Subscription
                      </span>
                      <h3 className="text-xl font-extrabold text-[#1E1B4B]">
                        {plan.crmName} — {plan.planName} Plan
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E1B4B]">
                          <CreditCard className="h-3.5 w-3.5 text-[#5B21B6]" />
                          Billing Cycle: <strong className="capitalize">{plan.billingCycle}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E1B4B]">
                          <Clock className="h-3.5 w-3.5 text-[#5B21B6]" />
                          Duration: <strong>{plan.durationLabel}</strong> ({daysLeft} days left)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#5B21B6]" />
                          {formatShortDate(plan.startDate)} → {formatShortDate(plan.endDate)}
                        </span>
                      </div>
                    </div>
                    <Link
                      to="/checkout"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 shrink-0"
                    >
                      <span>Upgrade / Buy Another CRM</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Section: My Tickets (Admin Inquiries + Support Tickets + Status) */}
        {section === 'tickets' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateTicket}
              className="lg:col-span-5 rounded-[24px] border border-[#DDD6FE] bg-white p-6 shadow-sm space-y-4"
            >
              <h3 className="text-base font-extrabold text-[#1E1B4B] flex items-center gap-2">
                <PlusCircle className="h-4 w-4 text-[#5B21B6]" />
                Raise a Support Ticket
              </h3>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">CRM Product</label>
                <select
                  value={ticketCrm}
                  onChange={(e) => setTicketCrm(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD6FE] px-3 py-2 text-sm bg-white"
                >
                  {CRM_PRODUCTS.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">Priority</label>
                <select
                  value={ticketPriority}
                  onChange={(e) =>
                    setTicketPriority(e.target.value as 'low' | 'medium' | 'high' | 'urgent')
                  }
                  className="w-full rounded-xl border border-[#DDD6FE] px-3 py-2 text-sm bg-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Brief summary of your issue"
                  className="w-full rounded-xl border border-[#DDD6FE] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Describe what you need help with..."
                  className="w-full rounded-xl border border-[#DDD6FE] px-3.5 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={ticketSubmitting}
                className="w-full rounded-xl bg-[#5B21B6] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#4C1D95] disabled:opacity-60"
              >
                {ticketSubmitting ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-[24px] border border-[#DDD6FE] bg-white p-6 shadow-sm space-y-3">
              <h3 className="text-base font-extrabold text-[#1E1B4B]">
                Your Inquiries & Support Tickets
              </h3>
              {effectiveTickets.length === 0 ? (
                <p className="text-sm text-[#64748B] py-6">
                  You have not made any inquiries or support tickets yet.
                </p>
              ) : (
                effectiveTickets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#5B21B6]">
                          {t.ticketNo} • {t.crmName}
                        </span>
                        <span className="rounded-full bg-white border border-[#DDD6FE] px-2 py-0.5 text-[10px] font-bold text-[#475569]">
                          {t.sourceType || 'Support Ticket'}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#1E1B4B] mt-1">{t.subject}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Priority: {t.priority} • Submitted {formatShortDate(String(t.createdAt))}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#EDE9FE] px-3 py-1 text-xs font-bold uppercase text-[#5B21B6] shrink-0">
                      {t.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Section: My Console (Purchased CRMs & Durations) */}
        {section === 'console' && (
          <div className="space-y-4">
            {effectivePlans.length === 0 ? (
              <div className="rounded-[24px] border border-[#DDD6FE] bg-white p-8 text-center shadow-sm">
                <h3 className="text-lg font-extrabold text-[#1E1B4B]">No Active CRM Console</h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Purchase any CRM plan to unlock and launch your dedicated CRM console here.
                </p>
                <Link
                  to="/checkout"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-2.5 text-sm font-bold text-white"
                >
                  <span>Buy a CRM Plan</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              effectivePlans.map((plan) => {
                const consoleRoute = `/${
                  plan.crmId === 'lunch-box-crm' ? 'tiffin-crm' : plan.crmId
                }`;
                const daysLeft = getDaysRemaining(plan.endDate);
                return (
                  <div
                    key={plan.id}
                    className="rounded-[24px] border border-[#DDD6FE] bg-white p-6 sm:p-8 shadow-sm space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <span className="inline-block rounded-full bg-[#F3EEFF] px-3 py-1 text-xs font-bold text-[#5B21B6]">
                          {plan.planName} • {plan.billingCycle.toUpperCase()}
                        </span>
                        <h3 className="mt-2 text-xl font-extrabold text-[#1E1B4B]">
                          {plan.crmName} Console
                        </h3>
                        <p className="mt-1 text-sm text-[#475569]">
                          Duration: <strong>{plan.durationLabel}</strong> • Valid until{' '}
                          <strong>{formatShortDate(plan.endDate)}</strong> ({daysLeft} days remaining)
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <Link
                          to={consoleRoute}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-5 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95"
                        >
                          <Terminal className="h-4 w-4" />
                          <span>Launch {plan.crmName}</span>
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link
                          to="/download"
                          className="inline-flex items-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-5 py-3 text-sm font-bold text-[#5B21B6] hover:bg-[#F3EEFF]"
                        >
                          <span>Mobile App</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
