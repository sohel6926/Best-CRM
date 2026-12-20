import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Trophy, TrendingUp, Target, Calendar, CheckCircle2, 
  AlertCircle, Edit3, DollarSign, BedDouble, Plus, Trash2, X
} from 'lucide-react';

interface HostelMonthlyTarget {
  month: string;
  targetRent: number;
  collectedRent: number;
  targetOccupancy: number;
  actualOccupancy: number;
  newAdmissions: number;
  status: 'Exceeded' | 'On Track' | 'Action Needed';
}

const INITIAL_HOSTEL_TARGETS: HostelMonthlyTarget[] = [
  { month: 'April 2026', targetRent: 950000, collectedRent: 940000, targetOccupancy: 90, actualOccupancy: 89, newAdmissions: 12, status: 'On Track' },
  { month: 'May 2026', targetRent: 950000, collectedRent: 920000, targetOccupancy: 90, actualOccupancy: 88, newAdmissions: 8, status: 'On Track' },
  { month: 'June 2026', targetRent: 1100000, collectedRent: 1180000, targetOccupancy: 95, actualOccupancy: 97, newAdmissions: 26, status: 'Exceeded' },
  { month: 'July 2026', targetRent: 1150000, collectedRent: 1210000, targetOccupancy: 98, actualOccupancy: 98, newAdmissions: 22, status: 'Exceeded' },
  { month: 'August 2026', targetRent: 1150000, collectedRent: 1140000, targetOccupancy: 95, actualOccupancy: 94, newAdmissions: 6, status: 'On Track' },
  { month: 'September 2026', targetRent: 1100000, collectedRent: 1080000, targetOccupancy: 92, actualOccupancy: 91, newAdmissions: 5, status: 'On Track' },
  { month: 'October 2026', targetRent: 1050000, collectedRent: 1020000, targetOccupancy: 90, actualOccupancy: 89, newAdmissions: 4, status: 'On Track' },
  { month: 'November 2026', targetRent: 1050000, collectedRent: 1040000, targetOccupancy: 90, actualOccupancy: 90, newAdmissions: 7, status: 'On Track' },
  { month: 'December 2026', targetRent: 1050000, collectedRent: 1010000, targetOccupancy: 90, actualOccupancy: 88, newAdmissions: 5, status: 'On Track' },
  { month: 'January 2027', targetRent: 1100000, collectedRent: 1120000, targetOccupancy: 92, actualOccupancy: 93, newAdmissions: 11, status: 'Exceeded' },
  { month: 'February 2027', targetRent: 1100000, collectedRent: 1090000, targetOccupancy: 92, actualOccupancy: 91, newAdmissions: 8, status: 'On Track' },
  { month: 'March 2027 (Active)', targetRent: 1150000, collectedRent: 960000, targetOccupancy: 95, actualOccupancy: 91, newAdmissions: 9, status: 'Action Needed' },
];

export const HostelTargets: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [months, setMonths] = useSyncedCrmState<HostelMonthlyTarget>('hostel-crm', 'targets', INITIAL_HOSTEL_TARGETS);
  const [editingTarget, setEditingTarget] = useState<HostelMonthlyTarget | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTargetMonth, setDeleteTargetMonth] = useState<string | null>(null);

  const [newTarget, setNewTarget] = useState<HostelMonthlyTarget>({
    month: '',
    targetRent: 1100000,
    collectedRent: 0,
    targetOccupancy: 95,
    actualOccupancy: 0,
    newAdmissions: 10,
    status: 'On Track'
  });

  const handleCreateTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTarget.month) return;
    setMonths(prev => [...prev, newTarget]);
    setShowAddModal(false);
    setNewTarget({
      month: '',
      targetRent: 1100000,
      collectedRent: 0,
      targetOccupancy: 95,
      actualOccupancy: 0,
      newAdmissions: 10,
      status: 'On Track'
    });
    onNotify?.("Target added for " + newTarget.month + "!");
  };

  const handleDeleteTarget = () => {
    if (!deleteTargetMonth) return;
    setMonths(prev => prev.filter(m => m.month !== deleteTargetMonth));
    setDeleteTargetMonth(null);
    onNotify?.("Target removed successfully!");
  };

  const totalTarget = months.reduce((acc, m) => acc + m.targetRent, 0);
  const totalCollected = months.reduce((acc, m) => acc + m.collectedRent, 0);
  const overallPercentage = Math.round((totalCollected / totalTarget) * 100);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTarget) return;

    setMonths(prev => prev.map(m => {
      if (m.month === editingTarget.month) {
        const pct = Math.round((editingTarget.collectedRent / editingTarget.targetRent) * 100);
        const status = pct >= 100 ? 'Exceeded' : pct >= 90 ? 'On Track' : 'Action Needed';
        return { ...editingTarget, status };
      }
      return m;
    }));

    onNotify?.(`Hostel targets updated for ${editingTarget.month}!`);
    setEditingTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            Annual Occupancy & Collection Targets
          </div>
          <h1 className="text-2xl font-black">Hostel Target Board</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Track annual rent collections, bed occupancy rate quotas, and academic semester admission surges.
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
          <span className="text-[10px] text-white">Collected: ₹{(totalCollected / 10000000).toFixed(2)} Cr ({overallPercentage}%)</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Annual Fee Realized</span>
          <p className="text-2xl font-black text-purple-900 mt-1">₹{(totalCollected / 100000).toFixed(1)}L</p>
          <div className="w-full bg-gray-100 h-2 rounded-full mt-2 overflow-hidden">
            <div className="bg-purple-700 h-full rounded-full" style={{ width: `${Math.min(overallPercentage, 100)}%` }} />
          </div>
          <span className="text-[10px] text-purple-700 font-extrabold mt-1 block">{overallPercentage}% of Annual Goal</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Current Bed Occupancy</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">91% (120 Beds)</p>
          <span className="text-[10px] text-gray-500 font-medium">Target: 95% (125 Beds)</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">Total Admissions</span>
          <p className="text-2xl font-black text-blue-700 mt-1">122 Students</p>
          <span className="text-[10px] text-gray-500 font-medium">Avg stay: 11 months</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">March Rent Collection Gap</span>
          <p className="text-2xl font-black text-amber-600 mt-1">₹1.90 Lakhs</p>
          <span className="text-[10px] text-gray-500 font-medium">14 pending resident dues</span>
        </div>
      </div>

      {/* Monthly Target Grid */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-gray-900">Monthly Rent Pacing & Occupancy Benchmarks</h3>
            <p className="text-xs text-gray-500">Track target vs actual fee collections and bed occupancy by month</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {months.map(m => {
            const pct = Math.round((m.collectedRent / m.targetRent) * 100);
            return (
              <div 
                key={m.month}
                className="p-4 rounded-2xl border border-gray-200 bg-white hover:border-purple-300 transition space-y-3 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <span className="text-xs font-black text-gray-900">{m.month}</span>
                      <p className="text-[11px] text-purple-700 font-medium">{m.newAdmissions} New Admissions</p>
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
                      <span>Target Rent:</span>
                      <span className="font-bold text-gray-900">₹{(m.targetRent / 100000).toFixed(2)}L</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Collected Rent:</span>
                      <span className="font-black text-purple-900">₹{(m.collectedRent / 100000).toFixed(2)}L</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span>Occupancy Rate:</span>
                      <span className="font-semibold text-gray-700">{m.actualOccupancy}% / {m.targetOccupancy}%</span>
                    </div>
                  </div>

                  <div className="w-full bg-gray-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${m.status === 'Exceeded' ? 'bg-emerald-600' : m.status === 'On Track' ? 'bg-purple-600' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(pct, 100)}%` }} 
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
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
                    onClick={() => setDeleteTargetMonth(m.month)}
                    className="p-1 rounded-lg text-red-500 hover:bg-red-50 flex items-center gap-1 text-xs font-bold cursor-pointer"
                    title="Remove target"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
                <label className="font-bold text-gray-700 block mb-1">Target Rent Collection (₹)</label>
                <input
                  type="number"
                  value={editingTarget.targetRent}
                  onChange={e => setEditingTarget({ ...editingTarget, targetRent: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Collected Rent (₹)</label>
                <input
                  type="number"
                  value={editingTarget.collectedRent}
                  onChange={e => setEditingTarget({ ...editingTarget, collectedRent: Number(e.target.value) })}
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
              <h3 className="font-extrabold text-base text-gray-900">Set New Target Quota</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Month / Academic Quarter</label>
                <input required className="w-full px-3 py-2 rounded-xl border border-gray-200" placeholder="e.g. April 2027" value={newTarget.month} onChange={e => setNewTarget({ ...newTarget, month: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Rent (₹)</label>
                  <input type="number" required className="w-full px-3 py-2 rounded-xl border border-gray-200" value={newTarget.targetRent} onChange={e => setNewTarget({ ...newTarget, targetRent: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Collected Rent (₹)</label>
                  <input type="number" className="w-full px-3 py-2 rounded-xl border border-gray-200" value={newTarget.collectedRent} onChange={e => setNewTarget({ ...newTarget, collectedRent: Number(e.target.value) })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Occupancy %</label>
                  <input type="number" className="w-full px-3 py-2 rounded-xl border border-gray-200" value={newTarget.targetOccupancy} onChange={e => setNewTarget({ ...newTarget, targetOccupancy: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">New Admissions</label>
                  <input type="number" className="w-full px-3 py-2 rounded-xl border border-gray-200" value={newTarget.newAdmissions} onChange={e => setNewTarget({ ...newTarget, newAdmissions: Number(e.target.value) })} />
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
