import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { Trophy, TrendingUp, Target, CheckCircle2, AlertCircle, Edit3, X, Save, Plus, Trash2 } from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface MonthTarget {
  id: string;
  month: string;
  volume: string;
  targetVol: string;
  revenue: string;
  targetRev: string;
  status: string;
}

export const KaramTargets: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [showModal, setShowModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTarget, setEditingTarget] = useState<MonthTarget | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const [monthlyTargetKg, setMonthlyTargetKg] = useState(1200);
  const [monthlyRevenueTarget, setMonthlyRevenueTarget] = useState('₹10,00,000');
  const [wholesaleChainsTarget, setWholesaleChainsTarget] = useState(6);
  const [targetMargin, setTargetMargin] = useState('58%');

  const [months, setMonths] = useSyncedCrmState<MonthTarget>('karam-podi-crm', 'targets', [
    { id: 'T-01', month: 'April 2026', volume: '950 kg', targetVol: '1,000 kg', revenue: '₹7.8 L', targetRev: '₹8.0 L', status: 'Met (98%)' },
    { id: 'T-02', month: 'May 2026', volume: '1,050 kg', targetVol: '1,000 kg', revenue: '₹8.5 L', targetRev: '₹8.0 L', status: 'Exceeded (106%)' },
    { id: 'T-03', month: 'June 2026', volume: '1,020 kg', targetVol: '1,100 kg', revenue: '₹8.2 L', targetRev: '₹9.0 L', status: 'Pacing (91%)' },
    { id: 'T-04', month: 'July 2026', volume: '1,080 kg', targetVol: '1,100 kg', revenue: '₹8.7 L', targetRev: '₹9.0 L', status: 'Met (97%)' },
    { id: 'T-05', month: 'August 2026', volume: '1,150 kg', targetVol: '1,100 kg', revenue: '₹9.3 L', targetRev: '₹9.0 L', status: 'Exceeded (103%)' },
    { id: 'T-06', month: 'September 2026', volume: '1,120 kg', targetVol: '1,150 kg', revenue: '₹9.0 L', targetRev: '₹9.5 L', status: 'Pacing (95%)' },
    { id: 'T-07', month: 'October 2026', volume: '1,220 kg', targetVol: '1,200 kg', revenue: '₹9.9 L', targetRev: '₹10.0 L', status: 'Met (99%)' },
    { id: 'T-08', month: 'November 2026', volume: '1,180 kg', targetVol: '1,200 kg', revenue: '₹9.6 L', targetRev: '₹10.0 L', status: 'Pacing (96%)' },
    { id: 'T-09', month: 'December 2026', volume: '1,250 kg', targetVol: '1,200 kg', revenue: '₹10.2 L', targetRev: '₹10.0 L', status: 'Exceeded (102%)' },
    { id: 'T-10', month: 'January 2027', volume: '1,210 kg', targetVol: '1,200 kg', revenue: '₹9.8 L', targetRev: '₹10.0 L', status: 'Met (98%)' },
    { id: 'T-11', month: 'February 2027', volume: '1,240 kg', targetVol: '1,200 kg', revenue: '₹10.1 L', targetRev: '₹10.0 L', status: 'Exceeded (101%)' },
    { id: 'T-12', month: 'March 2027 (Active)', volume: '1,110 kg', targetVol: '1,200 kg', revenue: '₹9.2 L', targetRev: '₹10.0 L', status: 'In Progress (92%)' },
  ]);

  const [newMonthForm, setNewMonthForm] = useState({
    month: '',
    volume: '1,200 kg',
    targetVol: '1,250 kg',
    revenue: '₹10.0 L',
    targetRev: '₹10.5 L',
    status: 'Planned',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setShowModal(false);
    onNotify?.('Karam Podi production & sales targets updated successfully!');
  };

  const handleAddMonth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonthForm.month) return;
    const item: MonthTarget = {
      id: `T-${months.length + 1}`,
      month: newMonthForm.month,
      volume: newMonthForm.volume,
      targetVol: newMonthForm.targetVol,
      revenue: newMonthForm.revenue,
      targetRev: newMonthForm.targetRev,
      status: newMonthForm.status,
    };
    setMonths([...months, item]);
    setShowAddModal(false);
    onNotify?.(`Target for ${item.month} added!`);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTarget) return;
    setMonths(months.map(m => m.id === editingTarget.id ? editingTarget : m));
    onNotify?.(`Target for ${editingTarget.month} updated!`);
    setEditingTarget(null);
  };

  const handleDelete = () => {
    if (!deleteTargetId) return;
    setMonths(months.filter(m => m.id !== deleteTargetId));
    onNotify?.(`Target deleted!`);
    setDeleteTargetId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Spice Pacing & Targets</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Production Volume & Revenue Goals</h2>
          <p className="text-xs text-[#64748B]">
            Monthly production targets in kg, retail packaging quotas, gross margin benchmarks and pacing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Monthly Target</span>
          </button>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#5B21B6] text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Adjust OKRs</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Monthly Output Target</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">{monthlyTargetKg} kg/mo</p>
          <span className="text-[11px] text-purple-700 font-semibold">Active Run: 1,110 kg (92%)</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Monthly Gross Revenue</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">{monthlyRevenueTarget}</p>
          <span className="text-[11px] text-emerald-700 font-medium">Achieved: ₹9.2 L (92%)</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Retail Chain Accounts</span>
          <p className="text-2xl font-black text-blue-600 mt-1">{wholesaleChainsTarget} Chains</p>
          <span className="text-[11px] text-blue-700 font-medium">Ratnadeep, Vijetha & Heritage</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Target Gross Margin</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{targetMargin}</p>
          <span className="text-[11px] text-amber-700 font-medium">Actual FMCG: 56.2%</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
        <h3 className="font-extrabold text-sm text-[#1E1B4B]">FY 2026-27 Production vs Sales Pacing</h3>
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Month</th>
                <th className="p-3 font-bold text-center">Output Volume</th>
                <th className="p-3 font-bold text-center">Target Output</th>
                <th className="p-3 font-bold text-center">Achieved Revenue</th>
                <th className="p-3 font-bold text-center">Target Revenue</th>
                <th className="p-3 font-bold text-center">Status</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {months.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-bold text-[#1E1B4B]">{m.month}</td>
                  <td className="p-3 text-center font-bold text-[#5B21B6]">{m.volume}</td>
                  <td className="p-3 text-center text-gray-600">{m.targetVol}</td>
                  <td className="p-3 text-center font-black text-emerald-600">{m.revenue}</td>
                  <td className="p-3 text-center text-gray-500">{m.targetRev}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      m.status.includes('Exceeded') ? 'bg-emerald-100 text-emerald-800' :
                      m.status.includes('Met') ? 'bg-purple-100 text-purple-800' :
                      m.status.includes('Pacing') ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingTarget(m)}
                        className="p-1 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                        title="Edit Target"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(m.id)}
                        className="p-1 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Delete Target"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </PaginatedTable>
        </div>
      </div>

      {/* Adjust Targets Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Adjust OKRs</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Monthly Production Target (Kg)</label>
                <input
                  type="number"
                  value={monthlyTargetKg}
                  onChange={(e) => setMonthlyTargetKg(Number(e.target.value))}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Monthly Revenue Target</label>
                <input
                  type="text"
                  value={monthlyRevenueTarget}
                  onChange={(e) => setMonthlyRevenueTarget(e.target.value)}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Wholesale Accounts Target</label>
                  <input
                    type="number"
                    value={wholesaleChainsTarget}
                    onChange={(e) => setWholesaleChainsTarget(Number(e.target.value))}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Gross Margin</label>
                  <input
                    type="text"
                    value={targetMargin}
                    onChange={(e) => setTargetMargin(e.target.value)}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl font-bold shadow-xs"
                >
                  Save OKRs
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Target Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Add Monthly Target</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddMonth} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Month Name</label>
                <input
                  type="text"
                  required
                  value={newMonthForm.month}
                  onChange={(e) => setNewMonthForm({ ...newMonthForm, month: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. April 2027"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Output Volume</label>
                  <input
                    type="text"
                    required
                    value={newMonthForm.volume}
                    onChange={(e) => setNewMonthForm({ ...newMonthForm, volume: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Volume</label>
                  <input
                    type="text"
                    required
                    value={newMonthForm.targetVol}
                    onChange={(e) => setNewMonthForm({ ...newMonthForm, targetVol: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Achieved Revenue</label>
                  <input
                    type="text"
                    required
                    value={newMonthForm.revenue}
                    onChange={(e) => setNewMonthForm({ ...newMonthForm, revenue: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Revenue</label>
                  <input
                    type="text"
                    required
                    value={newMonthForm.targetRev}
                    onChange={(e) => setNewMonthForm({ ...newMonthForm, targetRev: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl font-bold shadow-xs"
                >
                  Save Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Month Target Modal */}
      {editingTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Month Target ({editingTarget.month})</h3>
              <button onClick={() => setEditingTarget(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Month Name</label>
                <input
                  type="text"
                  required
                  value={editingTarget.month}
                  onChange={(e) => setEditingTarget({ ...editingTarget, month: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Output Volume</label>
                  <input
                    type="text"
                    required
                    value={editingTarget.volume}
                    onChange={(e) => setEditingTarget({ ...editingTarget, volume: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Volume</label>
                  <input
                    type="text"
                    required
                    value={editingTarget.targetVol}
                    onChange={(e) => setEditingTarget({ ...editingTarget, targetVol: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Achieved Revenue</label>
                  <input
                    type="text"
                    required
                    value={editingTarget.revenue}
                    onChange={(e) => setEditingTarget({ ...editingTarget, revenue: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Revenue</label>
                  <input
                    type="text"
                    required
                    value={editingTarget.targetRev}
                    onChange={(e) => setEditingTarget({ ...editingTarget, targetRev: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingTarget(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl font-bold shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Target</h3>
            <p className="text-xs text-gray-600">Remove this monthly target entry?</p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
