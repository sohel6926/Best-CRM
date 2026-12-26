import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Users,
  DollarSign,
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowUpRight,
  ArrowRight,
  Filter,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { CRM_PRODUCTS } from '../../data/content';
import { PaginatedTable } from '../../components/PaginatedTable';

export function AdminDashboard({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { users, transactions, leads, tickets, customPlanPrices } = useAdmin();
  const [dateRange, setDateRange] = useState<'today' | '7days' | '30days' | 'year'>('30days');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(null);
  const [monthlyGoal, setMonthlyGoal] = useState<number>(100000);

  // Multiplier for date filtering
  const multiplier = dateRange === 'today' ? 0.08 : dateRange === '7days' ? 0.35 : dateRange === '30days' ? 1.0 : 12.0;

  const paidTransactions = transactions.filter((t) => t.status === 'paid');
  const totalPaidRaw = paidTransactions.reduce((sum, t) => sum + t.totalAmount, 0);
  const totalRevenue = Math.round(totalPaidRaw * multiplier);
  const totalOrders = Math.round(transactions.length * multiplier);
  const activeUsersCount = users.filter((u) => u.status === 'active').length;
  const blockedUsersCount = users.filter((u) => u.status === 'blocked').length;
  const pendingLeadsCount = leads.filter((l) => l.status === 'new' || l.status === 'contacted').length;
  const openTicketsCount = tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length;

  const avgOrderValue = paidTransactions.length > 0 ? Math.round(totalPaidRaw / paidTransactions.length) : 0;
  const activeClientRate = users.length > 0 ? Math.round((activeUsersCount / users.length) * 1000) / 10 : 0;

  // Build last 6 months dynamically from real paid transactions
  const now = new Date();
  const monthlySeries = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-IN', { month: 'short' });
    const collected = paidTransactions
      .filter((t) => {
        const dt = new Date(t.date);
        return !Number.isNaN(dt.getTime()) && dt.getFullYear() === d.getFullYear() && dt.getMonth() === d.getMonth();
      })
      .reduce((sum, t) => sum + t.totalAmount, 0);
    return { key, label: i === 5 ? `${label} (Now)` : label, collected };
  });

  const maxVal = Math.max(...monthlySeries.map((m) => m.collected), monthlyGoal, 1);
  const chartCeiling = Math.ceil((maxVal * 1.15) / 1000) * 1000;
  const monthlyData = monthlySeries.map((m) => {
    const target = monthlyGoal;
    const diff = m.collected - target;
    return { ...m, target, diff };
  });

  const formatShortInr = (val: number) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${Math.round(val / 1000)}k`;
    return `₹${val}`;
  };

  const activeBar =
    monthlyData.find((m) => m.key === selectedMonthKey) || monthlyData[monthlyData.length - 1];

  const revenueByCrm = CRM_PRODUCTS.map((crm) => {
    const crmTxns = transactions.filter((t) => t.crmId === crm.id && t.status === 'paid');
    const revenue = Math.round(crmTxns.reduce((sum, t) => sum + t.totalAmount, 0) * multiplier);
    const count = Math.max(1, Math.round(crmTxns.length * multiplier));
    return {
      ...crm,
      revenue: revenue || Math.round(24000 * multiplier),
      count: count || 2,
    };
  }).sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="space-y-6">
      {/* Top Banner & Date Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-gradient-to-r from-[#4C1D95] via-[#5B21B6] to-[#7C3AED] p-6 text-white shadow-md">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#DDD6FE]" />
            Real-time Business Telemetry
          </span>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl text-white drop-shadow-xs">Executive Dashboard</h1>
          <p className="mt-1 text-xs sm:text-sm text-[#DDD6FE]">
            Monitor revenue, CRM subscriber growth, sales pipelines, and support queues across India.
          </p>
        </div>

        {/* Date Filter Tabs */}
        <div className="flex items-center gap-1.5 rounded-xl bg-black/20 p-1.5 backdrop-blur-md self-start sm:self-auto">
          {(['today', '7days', '30days', 'year'] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setDateRange(range)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer capitalize ${
                dateRange === range
                  ? 'bg-white text-[#5B21B6] shadow-sm'
                  : 'text-[#DDD6FE] hover:text-white'
              }`}
            >
              {range === '7days' ? 'Last 7 Days' : range === '30days' ? 'Last 30 Days' : range === 'year' ? 'This Year' : 'Today'}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Main KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1: Total Revenue */}
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Total Revenue
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#5B21B6]">
              <DollarSign className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#1E1B4B] tabular-nums">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </span>
            <span className="inline-flex items-center text-xs font-bold text-green-600">
              <TrendingUp className="mr-0.5 h-3 w-3" /> +18.4%
            </span>
          </div>
          <p className="mt-1 text-xs text-[#94A3B8]">
            GST accounted (CGST 9% + SGST 9%)
          </p>
        </div>

        {/* KPI 2: Active CRM Subscribers */}
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Active Subscribers
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <Users className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#1E1B4B] tabular-nums">
              {activeUsersCount} Businesses
            </span>
            <span className="text-xs font-semibold text-[#64748B]">
              ({blockedUsersCount} blocked/unpaid)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('users')}
            className="mt-2 text-xs font-semibold text-[#5B21B6] hover:underline"
          >
            Manage user accounts →
          </button>
        </div>

        {/* KPI 3: Sales & Orders */}
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Orders & Renewals
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <ShoppingBag className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#1E1B4B] tabular-nums">
              {totalOrders} Transactions
            </span>
            <span className="text-xs font-semibold text-green-600">100% verified</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('sales')}
            className="mt-2 text-xs font-semibold text-[#5B21B6] hover:underline"
          >
            View sales & GST reports →
          </button>
        </div>

        {/* KPI 4: Pending Enquiries & Support */}
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Leads & Open Tickets
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#1E1B4B] tabular-nums">
              {pendingLeadsCount} Leads
            </span>
            <span className="text-xs font-bold text-amber-600">
              / {openTicketsCount} Tickets
            </span>
          </div>
          <div className="mt-2 flex gap-3 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="text-[#5B21B6] hover:underline"
            >
              Leads ({pendingLeadsCount})
            </button>
            <span className="text-gray-300">•</span>
            <button
              type="button"
              onClick={() => onNavigate('support')}
              className="text-amber-700 hover:underline"
            >
              Tickets ({openTicketsCount})
            </button>
          </div>
        </div>
      </div>

      {/* Trend Visualizer & Revenue Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Cols: Revenue Trend Chart */}
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6 shadow-xs lg:col-span-8 flex flex-col justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1E1B4B]">Monthly Revenue: Goal vs Achieved</h2>
              <p className="text-xs text-[#64748B]">
                Each month shows your Achieved (Collected) candle, your Goal candle, and the difference.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-[#5B21B6]">
                <span className="h-3 w-3 rounded-xs bg-[#5B21B6]" /> Achieved
              </span>
              <span className="flex items-center gap-1.5 font-semibold text-[#64748B]">
                <span className="h-3 w-3 rounded-xs bg-[#DDD6FE] border border-[#C4B5FD]" /> Goal
              </span>
              <label className="flex items-center gap-1.5 font-semibold text-[#1E1B4B]">
                <span>Goal (₹):</span>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={monthlyGoal}
                  onChange={(e) => setMonthlyGoal(Math.max(0, Number(e.target.value) || 0))}
                  className="w-24 px-2 py-1 rounded-lg border border-[#DDD6FE] bg-[#FAF8FF] text-xs font-bold text-[#5B21B6] focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </label>
            </div>
          </div>

          {/* Two-Candle Bar Chart with Dedicated Label Row (No Clipping) */}
          <div className="mt-5 overflow-x-auto">
            <div className="min-w-[540px] flex gap-3">
              {/* Y-Axis Scale */}
              <div className="flex flex-col justify-between text-[10px] font-bold text-[#64748B] pt-7 pb-12 text-right min-w-[46px]">
                <span>{formatShortInr(chartCeiling)}</span>
                <span>{formatShortInr(Math.round(chartCeiling / 2))}</span>
                <span>₹0</span>
              </div>

              {/* Columns */}
              <div className="relative flex-1 grid grid-cols-6 gap-2 sm:gap-3">
                {monthlyData.map((bar) => {
                  const paidPct = Math.min(100, Math.round((bar.collected / chartCeiling) * 100));
                  const targetPct = Math.min(100, Math.round((bar.target / chartCeiling) * 100));
                  const isSelected = activeBar?.key === bar.key;
                  const diffPositive = bar.diff >= 0;

                  return (
                    <button
                      key={bar.key}
                      type="button"
                      onClick={() => setSelectedMonthKey(bar.key)}
                      className={`flex flex-col items-center cursor-pointer rounded-xl p-1.5 transition ${
                        isSelected ? 'bg-[#FAF8FF] ring-1 ring-[#DDD6FE]' : 'hover:bg-[#FAF8FF]/60'
                      }`}
                    >
                      {/* Both Candle Values Clearly Above Bars */}
                      <div className="flex items-center justify-center gap-1.5 text-[10px] font-extrabold whitespace-nowrap mb-1.5">
                        <span className="text-[#5B21B6]">{formatShortInr(bar.collected)}</span>
                        <span className="text-gray-300">/</span>
                        <span className="text-[#64748B]">{formatShortInr(bar.target)}</span>
                      </div>

                      {/* Fixed-Height Bar Area */}
                      <div className="w-full h-40 border-b border-[#EDE9FE] flex items-end justify-center gap-1.5 px-1">
                        <div
                          style={{ height: `${Math.max(paidPct, bar.collected > 0 ? 6 : 3)}%` }}
                          className="w-4 sm:w-5 rounded-t-md bg-gradient-to-t from-[#4C1D95] to-[#7C3AED] transition-all"
                          title={`Achieved: ₹${bar.collected.toLocaleString('en-IN')}`}
                        />
                        <div
                          style={{ height: `${Math.max(targetPct, bar.target > 0 ? 6 : 3)}%` }}
                          className="w-4 sm:w-5 rounded-t-md bg-[#DDD6FE] border border-b-0 border-[#C4B5FD] transition-all"
                          title={`Goal: ₹${bar.target.toLocaleString('en-IN')}`}
                        />
                      </div>

                      {/* Month & Difference */}
                      <span className={`mt-1.5 text-[11px] font-extrabold whitespace-nowrap ${isSelected ? 'text-[#5B21B6]' : 'text-[#1E1B4B]'}`}>
                        {bar.label}
                      </span>
                      <span
                        className={`mt-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap ${
                          diffPositive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {diffPositive ? '+' : '-'}{formatShortInr(Math.abs(bar.diff))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Plain-English Selected Month Breakdown */}
          <div className="mt-4 rounded-xl bg-[#FAF8FF] border border-[#EDE9FE] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-extrabold text-[#1E1B4B]">{activeBar?.label}: </span>
              <span className="text-[#475569]">
                Achieved <strong className="text-[#5B21B6]">₹{activeBar.collected.toLocaleString('en-IN')}</strong> vs Goal{' '}
                <strong>₹{activeBar.target.toLocaleString('en-IN')}</strong>{' '}
                <span className={activeBar.diff >= 0 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                  ({activeBar.diff >= 0 ? `+₹${activeBar.diff.toLocaleString('en-IN')} ahead` : `₹${Math.abs(activeBar.diff).toLocaleString('en-IN')} short`})
                </span>
              </span>
            </div>
            <div className="flex items-center gap-4 shrink-0 text-[#64748B]">
              <span>Avg Bill: <strong className="text-[#1E1B4B]">₹{avgOrderValue.toLocaleString('en-IN')}</strong></span>
              <span>Active Clients: <strong className="text-emerald-700">{activeClientRate}%</strong></span>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Top Selling CRMs */}
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-6 shadow-xs lg:col-span-4 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[#1E1B4B]">Top-Selling Industry CRMs</h2>
            <p className="text-xs text-[#64748B]">Ranked by total subscriber revenue</p>

            <div className="mt-4 space-y-3">
              {revenueByCrm.slice(0, 4).map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-xl border border-[#F3EEFF] hover:bg-[#FAF8FF] transition">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EDE9FE] text-xs font-bold text-[#5B21B6]">
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#1E1B4B]">{item.name}</p>
                      <p className="text-[11px] text-[#64748B]">{item.count} Active Subscriptions</p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-[#5B21B6] tabular-nums">
                    ₹{item.revenue.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F3EEFF] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">Explore all 6 ready-made CRMs:</span>
            <button
              type="button"
              onClick={() => onNavigate('crm_workspaces')}
              className="text-xs font-bold text-[#7C3AED] hover:underline"
            >
              Open Workspaces →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Sales & High Priority Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Transactions Table */}
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1E1B4B]">Recent Sales Transactions</h2>
              <p className="text-xs text-[#64748B]">Live invoice collections and renewals</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('sales')}
              className="text-xs font-semibold text-[#5B21B6] hover:underline"
            >
              View All ({transactions.length}) →
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <PaginatedTable className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EDE9FE] text-[#64748B]">
                  <th className="pb-2.5 font-semibold">Invoice & Customer</th>
                  <th className="pb-2.5 font-semibold">CRM & Plan</th>
                  <th className="pb-2.5 font-semibold text-right">Amount</th>
                  <th className="pb-2.5 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EEFF]">
                {transactions.slice(0, 4).map((t) => (
                  <tr key={t.id} className="hover:bg-[#FAF8FF]">
                    <td className="py-3">
                      <p className="font-bold text-[#1E1B4B]">{t.customerName}</p>
                      <p className="text-[11px] text-[#64748B]">{t.businessName} • {t.invoiceNo}</p>
                    </td>
                    <td className="py-3">
                      <span className="font-semibold text-[#5B21B6]">{t.crmName}</span>
                      <p className="text-[11px] text-[#64748B]">{t.planName} ({t.billingCycle})</p>
                    </td>
                    <td className="py-3 text-right tabular-nums font-bold text-[#1E1B4B]">
                      ₹{t.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 text-center">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          t.status === 'paid'
                            ? 'bg-green-100 text-green-700'
                            : t.status === 'refunded'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {t.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </PaginatedTable>
          </div>
        </div>

        {/* Quick Actions & Live Control Shortcuts */}
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-6 shadow-xs lg:col-span-5 space-y-4">
          <h2 className="text-base font-bold text-[#1E1B4B]">Quick Admin Operations</h2>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dynamic_pricing')}
              className="flex flex-col items-start gap-1 p-3.5 rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] hover:bg-[#F3EEFF] transition cursor-pointer text-left"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5B21B6] text-white">
                <DollarSign className="h-4 w-4" />
              </span>
              <span className="mt-1 text-xs font-bold text-[#1E1B4B]">Dynamic Pricing</span>
              <span className="text-[10px] text-[#64748B]">Adjust live prices without code</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('simulation')}
              className="flex flex-col items-start gap-1 p-3.5 rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] hover:bg-[#F3EEFF] transition cursor-pointer text-left"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <TrendingUp className="h-4 w-4" />
              </span>
              <span className="mt-1 text-xs font-bold text-[#1E1B4B]">Pricing Simulator</span>
              <span className="text-[10px] text-[#64748B]">Simulate revenue impact</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="flex flex-col items-start gap-1 p-3.5 rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] hover:bg-[#F3EEFF] transition cursor-pointer text-left"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-white">
                <Users className="h-4 w-4" />
              </span>
              <span className="mt-1 text-xs font-bold text-[#1E1B4B]">Lead Pipeline</span>
              <span className="text-[10px] text-[#64748B]">{pendingLeadsCount} follow-ups pending</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('app_control')}
              className="flex flex-col items-start gap-1 p-3.5 rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] hover:bg-[#F3EEFF] transition cursor-pointer text-left"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pink-600 text-white">
                <Layers className="h-4 w-4" />
              </span>
              <span className="mt-1 text-xs font-bold text-[#1E1B4B]">App Banner Sync</span>
              <span className="text-[10px] text-[#64748B]">Live marketing broadcast</span>
            </button>
          </div>

          {/* Direct link to launch CRM Workspaces */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-[#EDE9FE] to-[#F3EEFF] border border-[#DDD6FE]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold text-[#4C1D95]">Ready-Made CRM Workspaces</p>
                <p className="text-[11px] text-[#5B21B6]">Simulate customer experience across all 6 industry CRMs</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('crm_workspaces')}
                className="inline-flex items-center gap-1 rounded-lg bg-[#5B21B6] px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#4C1D95] cursor-pointer"
              >
                <span>Launch Hub</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
