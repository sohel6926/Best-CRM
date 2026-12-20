import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Trophy, TrendingUp, Target, Calendar, CheckCircle2, 
  AlertCircle, Edit3, DollarSign, Building2, Plus, Trash2, X
} from 'lucide-react';

interface HotelMonthlyTarget {
  month: string;
  seasonTheme: string;
  targetRevenue: number;
  actualRevenue: number;
  targetOccupancy: number;
  actualOccupancy: number;
  revPar: number;
  banquetRevenue: number;
  status: 'Exceeded' | 'On Track' | 'Action Needed';
}

const INITIAL_HOTEL_TARGETS: HotelMonthlyTarget[] = [
  { month: 'April 2026', seasonTheme: 'Chaitra Wedding Stays & Business Travel', targetRevenue: 1800000, actualRevenue: 1920000, targetOccupancy: 80, actualOccupancy: 83, revPar: 3400, banquetRevenue: 450000, status: 'Exceeded' },
  { month: 'May 2026', seasonTheme: 'Summer Holidays & Transit Vacationers', targetRevenue: 1900000, actualRevenue: 2050000, targetOccupancy: 82, actualOccupancy: 86, revPar: 3600, banquetRevenue: 480000, status: 'Exceeded' },
  { month: 'June 2026', seasonTheme: 'Corporate Tech Park Business Delegations', targetRevenue: 1700000, actualRevenue: 1680000, targetOccupancy: 78, actualOccupancy: 77, revPar: 3200, banquetRevenue: 380000, status: 'On Track' },
  { month: 'July 2026', seasonTheme: 'Medical Conferences & Monsoon Tourism', targetRevenue: 1600000, actualRevenue: 1650000, targetOccupancy: 75, actualOccupancy: 76, revPar: 3150, banquetRevenue: 390000, status: 'Exceeded' },
  { month: 'August 2026', seasonTheme: 'Long Weekend Holiday Getaways', targetRevenue: 1800000, actualRevenue: 1780000, targetOccupancy: 80, actualOccupancy: 79, revPar: 3350, banquetRevenue: 420000, status: 'On Track' },
  { month: 'September 2026', seasonTheme: 'Pharma & Biotech Expo Hotel Bookings', targetRevenue: 2000000, actualRevenue: 2150000, targetOccupancy: 85, actualOccupancy: 88, revPar: 3800, banquetRevenue: 520000, status: 'Exceeded' },
  { month: 'October 2026', seasonTheme: 'Festive Vacations & Family Reunions', targetRevenue: 1900000, actualRevenue: 1850000, targetOccupancy: 82, actualOccupancy: 81, revPar: 3400, banquetRevenue: 460000, status: 'On Track' },
  { month: 'November 2026', seasonTheme: 'Winter Muhurtham Wedding Guest Room Blocks', targetRevenue: 2400000, actualRevenue: 2580000, targetOccupancy: 90, actualOccupancy: 92, revPar: 4200, banquetRevenue: 680000, status: 'Exceeded' },
  { month: 'December 2026', seasonTheme: 'Christmas & New Year Gala Stays', targetRevenue: 2600000, actualRevenue: 2720000, targetOccupancy: 92, actualOccupancy: 94, revPar: 4400, banquetRevenue: 750000, status: 'Exceeded' },
  { month: 'January 2027', seasonTheme: 'Sankranti Feasts & NRI Holiday Bookings', targetRevenue: 2100000, actualRevenue: 2180000, targetOccupancy: 85, actualOccupancy: 87, revPar: 3750, banquetRevenue: 550000, status: 'Exceeded' },
  { month: 'February 2027', seasonTheme: 'Spring Corporate Retreats & Engagements', targetRevenue: 1800000, actualRevenue: 1820000, targetOccupancy: 80, actualOccupancy: 81, revPar: 3300, banquetRevenue: 440000, status: 'Exceeded' },
  { month: 'March 2027 (Active)', seasonTheme: 'Fiscal Year End Closing & Business Seminars', targetRevenue: 2100000, actualRevenue: 1840000, targetOccupancy: 85, actualOccupancy: 85, revPar: 3450, banquetRevenue: 450000, status: 'Action Needed' },
];

export const HotelTargets: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [months, setMonths] = useSyncedCrmState<HotelMonthlyTarget>('hotel-crm', 'targets', INITIAL_HOTEL_TARGETS);
  const [editingTarget, setEditingTarget] = useState<HotelMonthlyTarget | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTargetMonth, setDeleteTargetMonth] = useState<string | null>(null);

  const [newTarget, setNewTarget] = useState<HotelMonthlyTarget>({
    month: '',
    seasonTheme: 'Peak Season Target',
    targetRevenue: 2000000,
    actualRevenue: 0,
    targetOccupancy: 85,
    actualOccupancy: 0,
    revPar: 3500,
    banquetRevenue: 400000,
    status: 'On Track'
  });

  const handleCreateTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTarget.month) return;
    setMonths(prev => [...prev, newTarget]);
    setShowAddModal(false);
    onNotify?.("Hotel target added for " + newTarget.month + "!");
  };

  const handleDeleteTarget = () => {
    if (!deleteTargetMonth) return;
    setMonths(prev => prev.filter(m => m.month !== deleteTargetMonth));
    setDeleteTargetMonth(null);
    onNotify?.("Target removed successfully!");
  };

  const totalTarget = months.reduce((acc, m) => acc + m.targetRevenue, 0);
  const totalActual = months.reduce((acc, m) => acc + m.actualRevenue, 0);
  const overallPercentage = Math.round((totalActual / totalTarget) * 100);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTarget) return;

    setMonths(prev => prev.map(m => {
      if (m.month === editingTarget.month) {
        const pct = Math.round((editingTarget.actualRevenue / editingTarget.targetRevenue) * 100);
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
            Hotel Hospitality Revenue & RevPAR Benchmarks
          </div>
          <h1 className="text-2xl font-black">Hotel Target Board</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Track room tariff targets, banquet hall wedding GMV, RevPAR yield, and OTA seasonal occupancy.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-purple-700 hover:bg-purple-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Target
          </button>
          <div className="bg-white/10 backdrop-blur-xs p-3 rounded-xl border border-white/20 text-center">
            <span className="text-[10px] uppercase font-bold text-purple-200">Annual Target</span>
            <p className="text-xl font-black text-amber-300">₹{(totalTarget / 10000000).toFixed(2)} Cr</p>
            <span className="text-[10px] text-white">Achieved: ₹{(totalActual / 10000000).toFixed(2)} Cr ({overallPercentage}%)</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Annual GMV Realized</span>
          <p className="text-2xl font-black text-purple-900 mt-1">₹{(totalActual / 100000).toFixed(1)}L</p>
          <div className="w-full bg-gray-100 h-2 rounded-full mt-2 overflow-hidden">
            <div className="bg-purple-700 h-full rounded-full" style={{ width: `${Math.min(overallPercentage, 100)}%` }} />
          </div>
          <span className="text-[10px] text-purple-700 font-extrabold mt-1 block">{overallPercentage}% of Annual Goal</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Avg Occupancy</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">85% Full</p>
          <span className="text-[10px] text-gray-500 font-medium">Target: 82%</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">RevPAR Yield</span>
          <p className="text-2xl font-black text-blue-700 mt-1">₹3,450 / night</p>
          <span className="text-[10px] text-gray-500 font-medium">Target: ₹3,200</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Banquet Revenue</span>
          <p className="text-2xl font-black text-amber-600 mt-1">₹59.7 Lakhs</p>
          <span className="text-[10px] text-gray-500 font-medium">Wedding & conference halls</span>
        </div>
      </div>

      {/* Monthly Target Grid */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-gray-900">Monthly Revenue & Occupancy Benchmarks</h3>
            <p className="text-xs text-gray-500">Track target vs actual hotel tariff collections, banquets, and RevPAR by month</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {months.map(m => {
            const pct = Math.round((m.actualRevenue / m.targetRevenue) * 100);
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
                      <span className="font-black text-purple-900">₹{(m.actualRevenue / 100000).toFixed(2)}L</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span>Occupancy & RevPAR:</span>
                      <span className="font-semibold text-gray-700">{m.actualOccupancy}% • ₹{m.revPar}</span>
                    </div>
                  </div>

                  <div className="w-full bg-gray-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${m.status === 'Exceeded' ? 'bg-emerald-600' : m.status === 'On Track' ? 'bg-purple-600' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(pct, 100)}%` }} 
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 font-bold">Banquet: ₹{(m.banquetRevenue / 100000).toFixed(1)}L</span>
                  <button
                    type="button"
                    onClick={() => setEditingTarget({ ...m })}
                    className="p-1 rounded-lg text-purple-700 hover:bg-purple-50 flex items-center gap-1 text-xs font-bold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Adjust</span>
                  </button>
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
                <label className="font-bold text-gray-700 block mb-1">Achieved Revenue (₹)</label>
                <input
                  type="number"
                  value={editingTarget.actualRevenue}
                  onChange={e => setEditingTarget({ ...editingTarget, actualRevenue: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Occupancy %</label>
                  <input
                    type="number"
                    value={editingTarget.targetOccupancy}
                    onChange={e => setEditingTarget({ ...editingTarget, targetOccupancy: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Actual Occupancy %</label>
                  <input
                    type="number"
                    value={editingTarget.actualOccupancy}
                    onChange={e => setEditingTarget({ ...editingTarget, actualOccupancy: Number(e.target.value) })}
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

      {/* Add Target Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreateTarget} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Set Monthly Target Quota</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Month / Fiscal Quarter</label>
                <input required className="w-full px-3 py-2 rounded-xl border border-gray-200" placeholder="e.g. April 2027" value={newTarget.month} onChange={e => setNewTarget({ ...newTarget, month: e.target.value })} />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Season / Event Theme</label>
                <input className="w-full px-3 py-2 rounded-xl border border-gray-200" placeholder="e.g. Wedding Season & Tech Expo" value={newTarget.seasonTheme} onChange={e => setNewTarget({ ...newTarget, seasonTheme: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Revenue (₹)</label>
                  <input type="number" required className="w-full px-3 py-2 rounded-xl border border-gray-200" value={newTarget.targetRevenue} onChange={e => setNewTarget({ ...newTarget, targetRevenue: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Occupancy %</label>
                  <input type="number" className="w-full px-3 py-2 rounded-xl border border-gray-200" value={newTarget.targetOccupancy} onChange={e => setNewTarget({ ...newTarget, targetOccupancy: Number(e.target.value) })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target RevPAR (₹)</label>
                  <input type="number" className="w-full px-3 py-2 rounded-xl border border-gray-200" value={newTarget.revPar} onChange={e => setNewTarget({ ...newTarget, revPar: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Banquet Goal (₹)</label>
                  <input type="number" className="w-full px-3 py-2 rounded-xl border border-gray-200" value={newTarget.banquetRevenue} onChange={e => setNewTarget({ ...newTarget, banquetRevenue: Number(e.target.value) })} />
                </div>
              </div>
            </div>
            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800">Add Target</button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Target Modal */}
      {deleteTargetMonth && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Remove Target?</h3>
            <p className="text-xs text-gray-500 mt-1">This target for {deleteTargetMonth} will be deleted.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteTargetMonth(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDeleteTarget} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};