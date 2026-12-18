import { useState } from 'react';
import {
  Trophy,
  Target,
  TrendingUp,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Plus,
  Edit3,
  Trash2,
  X,
  Flame,
  Award,
} from 'lucide-react';

interface MonthlyTarget {
  id: string;
  month: string;
  quarter: string;
  targetRevenue: number;
  achievedRevenue: number;
  platesTarget: number;
  platesAchieved: number;
  eventDescription: string;
  status: 'Pacing' | 'Exceeded' | 'Action Needed' | 'Upcoming';
}

export function AdminTargets() {
  const [annualTarget, setAnnualTarget] = useState(25000000);
  const [achievedRevenue, setAchievedRevenue] = useState(18400000);
  const [confirmedWeddings, setConfirmedWeddings] = useState(142);
  const [corporateRecurringLunches, setCorporateRecurringLunches] = useState(264);

  const [monthlyTargets, setMonthlyTargets] = useState<MonthlyTarget[]>([
    {
      id: 'm-1',
      month: 'April 2026',
      quarter: 'Q1',
      targetRevenue: 1800000,
      achievedRevenue: 1950000,
      platesTarget: 3500,
      platesAchieved: 3800,
      eventDescription: 'Vaisakha Wedding Season & Chaitra Feasts',
      status: 'Exceeded',
    },
    {
      id: 'm-2',
      month: 'May 2026',
      quarter: 'Q1',
      targetRevenue: 2000000,
      achievedRevenue: 2120000,
      platesTarget: 4000,
      platesAchieved: 4250,
      eventDescription: 'Peak Summer Muhurtham Lagnams',
      status: 'Exceeded',
    },
    {
      id: 'm-3',
      month: 'June 2026',
      quarter: 'Q1',
      targetRevenue: 1200000,
      achievedRevenue: 1130000,
      platesTarget: 2800,
      platesAchieved: 2600,
      eventDescription: 'Corporate Tech Park Onboarding',
      status: 'Pacing',
    },
    {
      id: 'm-4',
      month: 'July 2026',
      quarter: 'Q2',
      targetRevenue: 1300000,
      achievedRevenue: 1420000,
      platesTarget: 2900,
      platesAchieved: 3100,
      eventDescription: 'Monsoon Comfort & Shravanam Inquiries',
      status: 'Exceeded',
    },
    {
      id: 'm-5',
      month: 'August 2026',
      quarter: 'Q2',
      targetRevenue: 2400000,
      achievedRevenue: 2350000,
      platesTarget: 4500,
      platesAchieved: 4400,
      eventDescription: 'Varalakshmi Vratam & Independence Banquets',
      status: 'Pacing',
    },
    {
      id: 'm-6',
      month: 'September 2026',
      quarter: 'Q2',
      targetRevenue: 1900000,
      achievedRevenue: 1780000,
      platesTarget: 3600,
      platesAchieved: 3350,
      eventDescription: 'Ganesh Navaratri Community Prasadams',
      status: 'Action Needed',
    },
    {
      id: 'm-7',
      month: 'October 2026',
      quarter: 'Q3',
      targetRevenue: 2200000,
      achievedRevenue: 2290000,
      platesTarget: 4200,
      platesAchieved: 4350,
      eventDescription: 'Navaratri Dussehra Corporate Feasts',
      status: 'Exceeded',
    },
    {
      id: 'm-8',
      month: 'November 2026',
      quarter: 'Q3',
      targetRevenue: 2600000,
      achievedRevenue: 2710000,
      platesTarget: 5000,
      platesAchieved: 5200,
      eventDescription: 'Kartika Masam Grand Muhurtham Weddings',
      status: 'Exceeded',
    },
    {
      id: 'm-9',
      month: 'December 2026',
      quarter: 'Q3',
      targetRevenue: 2500000,
      achievedRevenue: 2580000,
      platesTarget: 4800,
      platesAchieved: 4950,
      eventDescription: 'Year-End Corporate Galas & NRI Receptions',
      status: 'Exceeded',
    },
    {
      id: 'm-10',
      month: 'January 2027',
      quarter: 'Q4',
      targetRevenue: 2300000,
      achievedRevenue: 2240000,
      platesTarget: 4400,
      platesAchieved: 4300,
      eventDescription: 'Sankranti Pongal Harvest Caterings',
      status: 'Pacing',
    },
    {
      id: 'm-11',
      month: 'February 2027',
      quarter: 'Q4',
      targetRevenue: 2000000,
      achievedRevenue: 2050000,
      platesTarget: 3800,
      platesAchieved: 3900,
      eventDescription: 'Magha Masam Pre-Wedding Feasts',
      status: 'Exceeded',
    },
    {
      id: 'm-12',
      month: 'March 2027 (Active)',
      quarter: 'Q4',
      targetRevenue: 2500000,
      achievedRevenue: 1820000,
      platesTarget: 4800,
      platesAchieved: 3700,
      eventDescription: 'Ugadi Telugu New Year & Fiscal Closing Push',
      status: 'Pacing',
    },
  ]);

  const [quarterFilter, setQuarterFilter] = useState<'All' | 'Q1' | 'Q2' | 'Q3' | 'Q4'>('All');
  const [showAddMonth, setShowAddMonth] = useState(false);
  const [editingMonth, setEditingMonth] = useState<MonthlyTarget | null>(null);
  const [deleteMonthId, setDeleteMonthId] = useState<string | null>(null);

  const [showAnnualModal, setShowAnnualModal] = useState(false);

  const [formData, setFormData] = useState({
    month: '',
    quarter: 'Q1',
    targetRevenue: 2000000,
    achievedRevenue: 1800000,
    platesTarget: 4000,
    platesAchieved: 3600,
    eventDescription: '',
    status: 'Pacing' as MonthlyTarget['status']
  });

  const handleOpenAdd = () => {
    setFormData({
      month: '',
      quarter: 'Q1',
      targetRevenue: 2000000,
      achievedRevenue: 1800000,
      platesTarget: 4000,
      platesAchieved: 3600,
      eventDescription: '',
      status: 'Pacing'
    });
    setShowAddMonth(true);
  };

  const handleOpenEdit = (m: MonthlyTarget) => {
    setEditingMonth(m);
    setFormData({
      month: m.month,
      quarter: m.quarter,
      targetRevenue: m.targetRevenue,
      achievedRevenue: m.achievedRevenue,
      platesTarget: m.platesTarget,
      platesAchieved: m.platesAchieved,
      eventDescription: m.eventDescription,
      status: m.status
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.month.trim()) return;
    const newM: MonthlyTarget = {
      id: `m-${Date.now()}`,
      ...formData,
      targetRevenue: Number(formData.targetRevenue),
      achievedRevenue: Number(formData.achievedRevenue),
      platesTarget: Number(formData.platesTarget),
      platesAchieved: Number(formData.platesAchieved)
    };
    setMonthlyTargets([...monthlyTargets, newM]);
    setShowAddMonth(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMonth || !formData.month.trim()) return;
    setMonthlyTargets(monthlyTargets.map(m => m.id === editingMonth.id ? {
      ...m,
      ...formData,
      targetRevenue: Number(formData.targetRevenue),
      achievedRevenue: Number(formData.achievedRevenue),
      platesTarget: Number(formData.platesTarget),
      platesAchieved: Number(formData.platesAchieved)
    } : m));
    setEditingMonth(null);
  };

  const handleDelete = () => {
    if (!deleteMonthId) return;
    setMonthlyTargets(monthlyTargets.filter(m => m.id !== deleteMonthId));
    setDeleteMonthId(null);
  };

  const filtered = monthlyTargets.filter(m => quarterFilter === 'All' || m.quarter === quarterFilter);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E1B4B]">Annual Targets & Monthly Progress Tracker (FY 2026-2027)</h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Track revenue targets, wedding plate goals, corridor subscription KPIs, and quarterly business milestones.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#5B21B6] text-xs font-bold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Target Month</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAnnualModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Set / Edit Target</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-2xs">
          <span className="text-xs font-semibold text-[#64748B]">Annual GMV Target</span>
          <div className="mt-1 text-2xl font-black text-[#1E1B4B]">₹{(achievedRevenue / 10000000).toFixed(2)} Cr</div>
          <div className="text-xs text-purple-700 font-bold">Target: ₹{(annualTarget / 10000000).toFixed(2)} Cr (74%)</div>
        </div>
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-2xs">
          <span className="text-xs font-semibold text-[#64748B]">Confirmed Wedding Contracts</span>
          <div className="mt-1 text-2xl font-black text-[#1E1B4B]">{confirmedWeddings} Events</div>
          <div className="text-xs text-emerald-600 font-bold">Target: 180 Events (79%)</div>
        </div>
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-2xs">
          <span className="text-xs font-semibold text-[#64748B]">Corporate Recurring Lunches</span>
          <div className="mt-1 text-2xl font-black text-[#1E1B4B]">{corporateRecurringLunches} Boxes/Day</div>
          <div className="text-xs text-blue-600 font-bold">Target: 300 Boxes/Day (88%)</div>
        </div>
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-2xs">
          <span className="text-xs font-semibold text-[#64748B]">Average Gross Margin</span>
          <div className="mt-1 text-2xl font-black text-emerald-700">38.4%</div>
          <div className="text-xs text-gray-500 font-medium">Target: 42% (Mandi price stability)</div>
        </div>
      </div>

      {/* Monthly Targets Section */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <h3 className="font-extrabold text-sm text-[#1E1B4B]">Monthly Progress & Target Cards ({monthlyTargets.length} Months)</h3>
          <div className="flex items-center gap-1.5">
            {(['All', 'Q1', 'Q2', 'Q3', 'Q4'] as const).map(q => (
              <button
                key={q}
                type="button"
                onClick={() => setQuarterFilter(q)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  quarterFilter === q ? 'bg-[#5B21B6] text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {filtered.map(m => (
            <div key={m.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                  {m.quarter}
                </span>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                  m.status === 'Exceeded' ? 'bg-emerald-100 text-emerald-800' :
                  m.status === 'Pacing' ? 'bg-blue-100 text-blue-800' :
                  'bg-amber-100 text-amber-800'
                }`}>
                  {m.status}
                </span>
              </div>
              <h4 className="font-extrabold text-sm text-[#1E1B4B]">{m.month}</h4>
              <p className="text-xs text-gray-500 line-clamp-1">{m.eventDescription}</p>

              <div className="bg-white p-2.5 rounded-lg border border-gray-100 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Achieved:</span>
                  <span className="font-bold text-gray-900">₹{(m.achievedRevenue / 100000).toFixed(2)} L / ₹{(m.targetRevenue / 100000).toFixed(2)} L</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Plates Volume:</span>
                  <span className="font-semibold text-gray-800">{m.platesAchieved.toLocaleString()} / {m.platesTarget.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-end gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(m)}
                  className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteMonthId(m.id)}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Month Modal */}
      {(showAddMonth || editingMonth) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingMonth ? 'Edit Month Target' : 'Add Target Month'}</h3>
              <button onClick={() => { setShowAddMonth(false); setEditingMonth(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingMonth ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Month Name</label>
                <input
                  type="text"
                  required
                  value={formData.month}
                  onChange={e => setFormData({ ...formData, month: e.target.value })}
                  placeholder="e.g. April 2027"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Quarter</label>
                  <select
                    value={formData.quarter}
                    onChange={e => setFormData({ ...formData, quarter: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Q1">Q1</option>
                    <option value="Q2">Q2</option>
                    <option value="Q3">Q3</option>
                    <option value="Q4">Q4</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Exceeded">Exceeded</option>
                    <option value="Pacing">Pacing</option>
                    <option value="Action Needed">Action Needed</option>
                    <option value="Upcoming">Upcoming</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Target Revenue (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.targetRevenue}
                    onChange={e => setFormData({ ...formData, targetRevenue: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Achieved Revenue (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.achievedRevenue}
                    onChange={e => setFormData({ ...formData, achievedRevenue: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Event / Campaign Description</label>
                <input
                  type="text"
                  value={formData.eventDescription}
                  onChange={e => setFormData({ ...formData, eventDescription: e.target.value })}
                  placeholder="e.g. Peak Summer Muhurtham Lagnams"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddMonth(false); setEditingMonth(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteMonthId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Month</h3>
            <p className="text-gray-600">Remove target entry <span className="font-bold text-gray-900">{monthlyTargets.find(m => m.id === deleteMonthId)?.month}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteMonthId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-xl font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Annual Targets Modal */}
      {showAnnualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Adjust Annual Targets</h3>
              <button onClick={() => setShowAnnualModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={e => { e.preventDefault(); setShowAnnualModal(false); }} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Annual Revenue Target (₹)</label>
                <input
                  type="number"
                  value={annualTarget}
                  onChange={e => setAnnualTarget(Number(e.target.value))}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Confirmed Weddings Target</label>
                <input
                  type="number"
                  value={confirmedWeddings}
                  onChange={e => setConfirmedWeddings(Number(e.target.value))}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Corporate Lunch Boxes Target (Boxes/Day)</label>
                <input
                  type="number"
                  value={corporateRecurringLunches}
                  onChange={e => setCorporateRecurringLunches(Number(e.target.value))}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAnnualModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Annual OKRs
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
