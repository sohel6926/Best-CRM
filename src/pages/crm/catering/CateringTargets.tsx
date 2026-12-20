import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Trophy, TrendingUp, Target, Calendar, CheckCircle2, 
  AlertCircle, Edit3, ArrowUpRight, DollarSign, Sparkles,
  Plus, Trash2, X, Save
} from 'lucide-react';

interface MonthlyTarget {
  month: string;
  seasonTheme: string;
  targetRevenue: number;
  achievedRevenue: number;
  targetPlates: number;
  achievedPlates: number;
  weddingContracts: number;
  status: 'Exceeded' | 'On Track' | 'Action Needed';
}

const INITIAL_MONTHS: MonthlyTarget[] = [
  { month: 'April 2026', seasonTheme: 'Chaitra Vaisakha Muhurtham Push', targetRevenue: 1800000, achievedRevenue: 1950000, targetPlates: 3200, achievedPlates: 3800, weddingContracts: 8, status: 'Exceeded' },
  { month: 'May 2026', seasonTheme: 'Peak Summer Muhurtham Lagnams', targetRevenue: 2200000, achievedRevenue: 2420000, targetPlates: 4200, achievedPlates: 4600, weddingContracts: 11, status: 'Exceeded' },
  { month: 'June 2026', seasonTheme: 'Early Monsoon Corporate Receptions', targetRevenue: 1200000, achievedRevenue: 1150000, targetPlates: 2400, achievedPlates: 2300, weddingContracts: 4, status: 'On Track' },
  { month: 'July 2026', seasonTheme: 'Shravana Festive Feasts & Housewarmings', targetRevenue: 1400000, achievedRevenue: 1480000, targetPlates: 2800, achievedPlates: 3050, weddingContracts: 6, status: 'Exceeded' },
  { month: 'August 2026', seasonTheme: 'Varalakshmi & Krishna Janmashtami', targetRevenue: 1500000, achievedRevenue: 1420000, targetPlates: 3000, achievedPlates: 2850, weddingContracts: 5, status: 'On Track' },
  { month: 'September 2026', seasonTheme: 'Vinayaka Chavithi Community Bhog', targetRevenue: 1600000, achievedRevenue: 1650000, targetPlates: 3400, achievedPlates: 3500, weddingContracts: 7, status: 'Exceeded' },
  { month: 'October 2026', seasonTheme: 'Navratri & Dussehra Feasts', targetRevenue: 1800000, achievedRevenue: 1720000, targetPlates: 3500, achievedPlates: 3300, weddingContracts: 8, status: 'On Track' },
  { month: 'November 2026', seasonTheme: 'Karthika Winter Wedding Boom', targetRevenue: 2500000, achievedRevenue: 2680000, targetPlates: 5000, achievedPlates: 5400, weddingContracts: 14, status: 'Exceeded' },
  { month: 'December 2026', seasonTheme: 'Year-End NRI & Destination Weddings', targetRevenue: 2800000, achievedRevenue: 2750000, targetPlates: 5500, achievedPlates: 5300, weddingContracts: 15, status: 'On Track' },
  { month: 'January 2027', seasonTheme: 'Sankranti Feasts & Marriage Muhurtham', targetRevenue: 2000000, achievedRevenue: 2100000, targetPlates: 4000, achievedPlates: 4200, weddingContracts: 10, status: 'Exceeded' },
  { month: 'February 2027', seasonTheme: 'Spring Weddings & Reception Banquets', targetRevenue: 1800000, achievedRevenue: 1850000, targetPlates: 3600, achievedPlates: 3750, weddingContracts: 9, status: 'Exceeded' },
  { month: 'March 2027', seasonTheme: 'Ugadi Telugu New Year & Fiscal Closing (Active)', targetRevenue: 2500000, achievedRevenue: 1820000, targetPlates: 4800, achievedPlates: 3700, weddingContracts: 7, status: 'Action Needed' },
];

export const CateringTargets: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [months, setMonths] = useSyncedCrmState<MonthlyTarget>('catering-crm', 'targets', INITIAL_MONTHS);
  const [editingTarget, setEditingTarget] = useState<MonthlyTarget | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteMonthId, setDeleteMonthId] = useState<string | null>(null);

  const [newMonth, setNewMonth] = useState({
    month: '',
    seasonTheme: '',
    targetRevenue: 2000000,
    achievedRevenue: 0,
    targetPlates: 4000,
    achievedPlates: 0,
    weddingContracts: 0,
  });

  const totalTargetRevenue = months.reduce((acc, m) => acc + m.targetRevenue, 0);
  const totalAchievedRevenue = months.reduce((acc, m) => acc + m.achievedRevenue, 0);
  const totalTargetPlates = months.reduce((acc, m) => acc + m.targetPlates, 0);
  const totalAchievedPlates = months.reduce((acc, m) => acc + m.achievedPlates, 0);
  const overallPercentage = totalTargetRevenue > 0 ? Math.round((totalAchievedRevenue / totalTargetRevenue) * 100) : 0;

  const handleAddMonth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonth.month.trim()) return;

    const pct = newMonth.targetRevenue > 0 ? Math.round((newMonth.achievedRevenue / newMonth.targetRevenue) * 100) : 0;
    const status: MonthlyTarget['status'] = pct >= 100 ? 'Exceeded' : pct >= 90 ? 'On Track' : 'Action Needed';

    const created: MonthlyTarget = {
      month: newMonth.month,
      seasonTheme: newMonth.seasonTheme || 'Seasonal Wedding Quota',
      targetRevenue: Number(newMonth.targetRevenue) || 1000000,
      achievedRevenue: Number(newMonth.achievedRevenue) || 0,
      targetPlates: Number(newMonth.targetPlates) || 2000,
      achievedPlates: Number(newMonth.achievedPlates) || 0,
      weddingContracts: Number(newMonth.weddingContracts) || 0,
      status,
    };

    setMonths(prev => [...prev, created]);
    setShowAddModal(false);
    setNewMonth({
      month: '',
      seasonTheme: '',
      targetRevenue: 2000000,
      achievedRevenue: 0,
      targetPlates: 4000,
      achievedPlates: 0,
      weddingContracts: 0,
    });
    onNotify?.(`New target quota added for ${created.month}!`);
  };

  const handleDeleteMonth = (monthName: string) => {
    setMonths(prev => prev.filter(m => m.month !== monthName));
    setDeleteMonthId(null);
    onNotify?.(`Target month ${monthName} removed.`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTarget) return;

    setMonths(prev => prev.map(m => {
      if (m.month === editingTarget.month) {
        const pct = Math.round((editingTarget.achievedRevenue / editingTarget.targetRevenue) * 100);
        const status = pct >= 100 ? 'Exceeded' : pct >= 90 ? 'On Track' : 'Action Needed';
        return { ...editingTarget, status };
      }
      return m;
    }));

    onNotify?.(`Targets updated for ${editingTarget.month}!`);
    setEditingTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            Revenue Pacing & Milestone Tracker
          </div>
          <h1 className="text-2xl font-black">Catering Target Board</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Track annual wedding GMV targets, guest plate volumes, seasonal muhurtham quotas, and daily run rates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 font-bold text-xs text-purple-950 flex items-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Add Month Target
          </button>
          <div className="bg-white/10 backdrop-blur-xs p-3 rounded-xl border border-white/20 text-center">
            <span className="text-[10px] uppercase font-bold text-purple-200">Fiscal Year Target</span>
            <p className="text-xl font-black text-amber-300">₹{(totalTargetRevenue / 10000000).toFixed(2)} Cr</p>
            <span className="text-[10px] text-white">Achieved: ₹{(totalAchievedRevenue / 10000000).toFixed(2)} Cr ({overallPercentage}%)</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Annual GMV Achieved</span>
          <p className="text-2xl font-black text-purple-900 mt-1">₹{(totalAchievedRevenue / 100000).toFixed(1)}L</p>
          <div className="w-full bg-gray-100 h-2 rounded-full mt-2 overflow-hidden">
            <div className="bg-purple-700 h-full rounded-full" style={{ width: `${Math.min(overallPercentage, 100)}%` }} />
          </div>
          <span className="text-[10px] text-purple-700 font-extrabold mt-1 block">{overallPercentage}% of Annual Goal</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Total Guest Plates</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">{totalAchievedPlates.toLocaleString('en-IN')}</p>
          <span className="text-[10px] text-gray-500 font-medium">Target: {totalTargetPlates.toLocaleString('en-IN')} Plates</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">Confirmed Weddings</span>
          <p className="text-2xl font-black text-blue-700 mt-1">106 Contracts</p>
          <span className="text-[10px] text-gray-500 font-medium">Avg ₹6.4L per wedding</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Active Month Gap (March)</span>
          <p className="text-2xl font-black text-amber-600 mt-1">₹6.80 Lakhs</p>
          <span className="text-[10px] text-gray-500 font-medium">Daily run rate: ₹68,000/day</span>
        </div>
      </div>

      {/* Monthly Target Grid */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-gray-900">12-Month Target Pacing Breakdown</h3>
            <p className="text-xs text-gray-500">Review monthly seasonal quotas, wedding plate counts, and target variance</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {months.map(m => {
            const pct = Math.round((m.achievedRevenue / m.targetRevenue) * 100);
            return (
              <div 
                key={m.month}
                className="p-4 rounded-2xl border border-gray-200 bg-white hover:border-purple-300 transition space-y-3 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <span className="text-xs font-black text-gray-900">{m.month}</span>
                      <p className="text-[11px] text-purple-700 font-medium">{m.seasonTheme}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      m.status === 'Exceeded' ? 'bg-emerald-100 text-emerald-800' :
                      m.status === 'On Track' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {pct}%
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-gray-600">
                    <div className="flex justify-between">
                      <span>Target Revenue:</span>
                      <span className="font-bold text-gray-900">₹{(m.targetRevenue / 100000).toFixed(2)}L</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Realized Revenue:</span>
                      <span className="font-black text-purple-900">₹{(m.achievedRevenue / 100000).toFixed(2)}L</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span>Guest Plates Cooked:</span>
                      <span className="font-semibold text-gray-700">{m.achievedPlates} / {m.targetPlates}</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${m.status === 'Exceeded' ? 'bg-emerald-600' : m.status === 'On Track' ? 'bg-purple-600' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(pct, 100)}%` }} 
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 font-bold">{m.weddingContracts} Weddings Booked</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingTarget({ ...m })}
                      className="p-1 rounded-lg text-purple-700 hover:bg-purple-50 flex items-center gap-1 text-xs font-bold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Adjust</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteMonthId(m.month)}
                      className="p-1 rounded-lg text-red-600 hover:bg-red-50 flex items-center gap-1 text-xs font-bold cursor-pointer"
                      title="Remove Target Month"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Target Modal */}
      {editingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-purple-700">Adjust Monthly Targets</span>
                <h3 className="font-extrabold text-base text-gray-900">{editingTarget.month}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingTarget(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Target Revenue (₹)</label>
                <input
                  type="number"
                  value={editingTarget.targetRevenue}
                  onChange={e => setEditingTarget({ ...editingTarget, targetRevenue: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Achieved Revenue So Far (₹)</label>
                <input
                  type="number"
                  value={editingTarget.achievedRevenue}
                  onChange={e => setEditingTarget({ ...editingTarget, achievedRevenue: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Plates</label>
                  <input
                    type="number"
                    value={editingTarget.targetPlates}
                    onChange={e => setEditingTarget({ ...editingTarget, targetPlates: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Achieved Plates</label>
                  <input
                    type="number"
                    value={editingTarget.achievedPlates}
                    onChange={e => setEditingTarget({ ...editingTarget, achievedPlates: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTarget(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Update Targets
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Month Target Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddMonth} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Add Month Target</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Month & Year</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. April 2027"
                  value={newMonth.month}
                  onChange={e => setNewMonth({ ...newMonth, month: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Seasonal Theme / Focus</label>
                <input
                  type="text"
                  placeholder="e.g. Summer Weddings & Mango Festival"
                  value={newMonth.seasonTheme}
                  onChange={e => setNewMonth({ ...newMonth, seasonTheme: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Revenue (₹)</label>
                  <input
                    type="number"
                    required
                    value={newMonth.targetRevenue}
                    onChange={e => setNewMonth({ ...newMonth, targetRevenue: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Achieved (₹)</label>
                  <input
                    type="number"
                    value={newMonth.achievedRevenue}
                    onChange={e => setNewMonth({ ...newMonth, achievedRevenue: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Plates</label>
                  <input
                    type="number"
                    value={newMonth.targetPlates}
                    onChange={e => setNewMonth({ ...newMonth, targetPlates: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Weddings Quota</label>
                  <input
                    type="number"
                    value={newMonth.weddingContracts}
                    onChange={e => setNewMonth({ ...newMonth, weddingContracts: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-500 text-purple-950 rounded-xl text-xs font-bold hover:bg-amber-400"
              >
                Add Target Quota
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteMonthId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Remove Target Quota?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to remove target tracking for <strong className="text-gray-900">{deleteMonthId}</strong>?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteMonthId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteMonth(deleteMonthId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
