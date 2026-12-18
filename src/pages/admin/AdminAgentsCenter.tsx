import React, { useState } from 'react';
import {
  Bot,
  FileText,
  Printer,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  BarChart3,
  HeartHandshake,
  TrendingUp,
} from 'lucide-react';
import { useRbac } from '../../context/RbacContext';

interface AutoAgent {
  id: string;
  name: string;
  schedule: string;
  lastRun: string;
  active: boolean;
  summary: string;
}

const REPORT_CATEGORIES = [
  { group: 'Sales & Leads (18 Reports)', items: ['Lead SLA 15m Compliance', 'HOT/WARM/COLD Funnel', 'Lost Reason Breakdown', 'Quote Version Conversion', 'Margin Approval Audit', 'Customer 360 LTV'] },
  { group: 'Events & Kitchen (22 Reports)', items: ['12-Stage Event Pipeline', 'BEO Revision History', 'Kitchen Yield Variance', 'Cooking Qty Learning (Cooked vs Leftover)', 'Waste >8% Alert Log', 'Counter Refill Velocity'] },
  { group: 'Stock & Purchasing (24 Reports)', items: ['FEFO Expiry Watch', 'Quarantined Stock Audit', '15-Type Movement Ledger', '3-Way Match Hold Report', 'Outside Food Accepted vs Ordered', 'Vendor Quality Score'] },
  { group: 'Accounts, Staff & GST (28 Reports)', items: ['Event P&L Contribution', 'GSTR-1 Ready Register', 'E-Way Bill Log', 'Month Lock Status', 'Staff Attendance & OT', 'Ads ROI & Channel CAC'] },
];

export function AdminAgentsCenter() {
  const { gstInclusive, setGstInclusive, language, setLanguage } = useRbac();
  const [tab, setTab] = useState<'agents' | 'reports' | 'menupdf'>('agents');
  const [toast, setToast] = useState<string | null>(null);
  const [menuVersion, setMenuVersion] = useState('v2.1 (Ugadi Royal)');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const [agents, setAgents] = useState<AutoAgent[]>([
    { id: 'AG-01', name: 'Morning Owner Summary Agent', schedule: 'Daily 07:30 AM', lastRun: 'Today 07:30 AM', active: true, summary: 'Sends today events, cashbook & kitchen prep to WhatsApp' },
    { id: 'AG-02', name: 'Dues & Payment Reminder Agent', schedule: 'Daily 10:00 AM', lastRun: 'Today 10:00 AM', active: true, summary: 'Chases overdue advance & balance invoices' },
    { id: 'AG-03', name: 'Daily Backup & Restore Agent', schedule: 'Daily 11:30 PM', lastRun: 'Yesterday', active: true, summary: 'Snapshots database and verifies restore checksum' },
    { id: 'AG-04', name: 'Waste >8% Alert Agent', schedule: 'Real-time', lastRun: '2 hrs ago', active: true, summary: 'Flags any event or batch exceeding 8% food wastage' },
    { id: 'AG-05', name: 'Pooja & Annadanam Reminder Agent', schedule: 'Weekly / Tithi', lastRun: 'Yesterday', active: true, summary: 'Tracks family pooja meals & charity annadanam dates' },
    { id: 'AG-06', name: '15-Min Lead SLA Escalation Agent', schedule: 'Every 5 mins', lastRun: 'Just now', active: true, summary: 'Escalates uncontacted HOT leads to Sales Manager' },
    { id: 'AG-07', name: 'Vehicle Insurance/Permit Blocker', schedule: 'Daily 06:00 AM', lastRun: 'Today', active: true, summary: 'Blocks dispatch assignment for expired vehicles' },
    { id: 'AG-08', name: 'FEFO Batch Quarantine Agent', schedule: 'Daily 05:00 AM', lastRun: 'Today', active: true, summary: 'Auto-locks expired dairy/perishable batches' },
    { id: 'AG-09', name: 'Cooking Quantity Learning Agent', schedule: 'Post-Event', lastRun: 'Yesterday', active: true, summary: 'Learns cooked vs leftover ratio to optimize next BEO' },
    { id: 'AG-10', name: 'Ads ROI & Campaign Agent', schedule: 'Weekly', lastRun: '3 days ago', active: true, summary: 'Computes ROAS across Meta, Google & WhatsApp' },
    { id: 'AG-11', name: '3-Way Match Hold Agent', schedule: 'On GRN', lastRun: 'Today', active: true, summary: 'Places payment hold when GRN qty < PO billed qty' },
    { id: 'AG-12', name: 'Tentative Hold Auto-Expiry Agent', schedule: 'Hourly', lastRun: 'Just now', active: true, summary: 'Releases unconfirmed holds past expiry deadline' },
    { id: 'AG-13', name: 'Double-Click Safe Posting Guard', schedule: 'Real-time', lastRun: 'Active', active: true, summary: 'Prevents duplicate payment or stock movement entries' },
  ]);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#1E1B4B] px-4 py-2.5 text-xs font-bold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">
            Phase 2 — 13 Automatic Agents, 92 Reports & Menu PDF
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-[#1E1B4B]">
            Automation Center, Reports & Branded Menu PDF
          </h1>
          <p className="text-xs text-[#64748B]">
            Waste &gt;8% alerts, Pooja/Annadanam reminders, Ads ROI, Cooking quantity learning, and Telugu/Hindi controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('agents')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'agents' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <Bot className="w-3.5 h-3.5 inline mr-1" />
            <span>13 Agents</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('reports')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'reports' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 inline mr-1" />
            <span>92 Reports</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('menupdf')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'menupdf' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <FileText className="w-3.5 h-3.5 inline mr-1" />
            <span>Menu PDF</span>
          </button>
        </div>
      </div>

      {/* Quick Feature Strip: Waste Alert, Pooja Reminder, GST Toggle, Language */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Waste &gt;8% Alert</span>
          </div>
          <p className="text-[11px] text-amber-800">EVT-0012 Paneer Gravy leftover at 9.4% — flagged for chef review.</p>
        </div>
        <div className="rounded-2xl border border-purple-200 bg-[#FAF8FF] p-4 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-[#5B21B6]">
            <HeartHandshake className="w-4 h-4" />
            <span>Pooja & Annadanam</span>
          </div>
          <p className="text-[11px] text-gray-700">Upcoming: Ekadashi Annadanam (300 Meals) • Reminder set.</p>
        </div>
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-4 flex items-center justify-between">
          <div>
            <div className="font-bold text-[#1E1B4B]">GST Price Mode</div>
            <div className="text-[11px] text-gray-500">{gstInclusive ? 'GST Inclusive' : 'GST Exclusive (+5/18%)'}</div>
          </div>
          <button
            type="button"
            onClick={() => setGstInclusive(!gstInclusive)}
            className="rounded-xl bg-[#7C3AED] px-3 py-1.5 font-bold text-white cursor-pointer"
          >
            Toggle
          </button>
        </div>
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-4 flex items-center justify-between">
          <div>
            <div className="font-bold text-[#1E1B4B]">Language</div>
            <div className="text-[11px] text-gray-500">EN / తెలుగు / हिन्दी</div>
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="rounded-xl border border-[#EDE9FE] px-2 py-1 font-bold text-[#5B21B6]"
          >
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
            <option value="hi">हिन्दी</option>
          </select>
        </div>
      </div>

      {/* 13 Agents */}
      {tab === 'agents' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((a) => (
            <div key={a.id} className="rounded-2xl border border-[#EDE9FE] bg-white p-4 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold text-[#5B21B6]">{a.id}</span>
                <button
                  type="button"
                  onClick={() => {
                    setAgents(agents.map((x) => (x.id === a.id ? { ...x, active: !x.active } : x)));
                    notify(`${a.name} ${!a.active ? 'Enabled' : 'Paused'}`);
                  }}
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold cursor-pointer ${
                    a.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {a.active ? 'Active' : 'Paused'}
                </button>
              </div>
              <h3 className="font-bold text-sm text-[#1E1B4B]">{a.name}</h3>
              <p className="text-xs text-gray-600">{a.summary}</p>
              <div className="text-[10px] text-gray-400 pt-1 border-t border-gray-100 flex justify-between">
                <span>Schedule: {a.schedule}</span>
                <span>Last: {a.lastRun}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 92 Reports Directory */}
      {tab === 'reports' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {REPORT_CATEGORIES.map((cat) => (
            <div key={cat.group} className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#1E1B4B]">{cat.group}</h3>
                <TrendingUp className="w-4 h-4 text-[#7C3AED]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {cat.items.map((rep) => (
                  <button
                    key={rep}
                    type="button"
                    onClick={() => notify(`Generated report: ${rep}`)}
                    className="text-left p-2.5 rounded-xl border border-[#EDE9FE] bg-[#FAF8FF]/60 hover:bg-[#EDE9FE] font-semibold text-[#1E1B4B] transition cursor-pointer"
                  >
                    {rep}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Branded Menu PDF Template */}
      {tab === 'menupdf' && (
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-6 shadow-xs space-y-4 max-w-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-[#5B21B6]">Branded Menu PDF</span>
              <h3 className="text-lg font-black text-[#1E1B4B]">Swastik Royal Catering — {menuVersion}</h3>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={menuVersion}
                onChange={(e) => setMenuVersion(e.target.value)}
                className="rounded-xl border border-[#EDE9FE] px-3 py-1.5 text-xs font-bold"
              >
                <option value="v2.1 (Ugadi Royal)">v2.1 (Ugadi Royal)</option>
                <option value="v2.0 (Wedding Platinum)">v2.0 (Wedding Platinum)</option>
                <option value="v1.0 (Corporate Standard)">v1.0 (Corporate Standard)</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  notify(`Opened print/PDF view for ${menuVersion}`);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl bg-[#FAF8FF] p-4 border border-[#EDE9FE] space-y-1.5">
              <div className="font-extrabold text-[#5B21B6] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Welcome & Starters
              </div>
              <p>• Rose Milk & Badam Thandai</p>
              <p>• Crispy Corn & Paneer 65</p>
              <p>• Mirchi Bajji & Punugulu Live</p>
            </div>
            <div className="rounded-xl bg-[#FAF8FF] p-4 border border-[#EDE9FE] space-y-1.5">
              <div className="font-extrabold text-[#5B21B6]">Main Course & Sweets</div>
              <p>• Hyderabadi Veg / Mutton Dum Biryani</p>
              <p>• Gutti Vankaya & Pappu</p>
              <p>• Live Bobbatlu & Double Ka Meetha</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
