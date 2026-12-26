import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { Trophy, TrendingUp, Target, CheckCircle2, AlertCircle, Edit3, X, Save, Plus, Trash2 } from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface MonthTarget {
  id: string;
  month: string;
  boxes: number;
  target: number;
  revenue: string;
  targetRev: string;
  status: string;
}

export const LunchTargets: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [showModal, setShowModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTarget, setEditingTarget] = useState<MonthTarget | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const [dailyBoxTarget, setDailyBoxTarget] = useState(300);
  const [monthlyRevenueTarget, setMonthlyRevenueTarget] = useState('₹15,00,000');
  const [subscribersTarget, setSubscribersTarget] = useState(150);
  const [grossMarginTarget, setGrossMarginTarget] = useState('42%');

  const [months, setMonths] = useSyncedCrmState<MonthTarget>('lunch-box-crm', 'targets', [
    { id: 'T-01', month: 'April 2026', boxes: 240, target: 250, revenue: '₹12.2 L', targetRev: '₹12.5 L', status: 'Met (98%)' },
    { id: 'T-02', month: 'May 2026', boxes: 255, target: 260, revenue: '₹13.0 L', targetRev: '₹13.0 L', status: 'Exceeded (100%)' },
    { id: 'T-03', month: 'June 2026', boxes: 250, target: 270, revenue: '₹12.8 L', targetRev: '₹13.5 L', status: 'Pacing (93%)' },
    { id: 'T-04', month: 'July 2026', boxes: 260, target: 280, revenue: '₹13.4 L', targetRev: '₹14.0 L', status: 'Pacing (95%)' },
    { id: 'T-05', month: 'August 2026', boxes: 270, target: 280, revenue: '₹13.9 L', targetRev: '₹14.0 L', status: 'Met (99%)' },
    { id: 'T-06', month: 'September 2026', boxes: 264, target: 290, revenue: '₹13.8 L', targetRev: '₹14.5 L', status: 'Pacing (95%)' },
    { id: 'T-07', month: 'October 2026', boxes: 280, target: 290, revenue: '₹14.4 L', targetRev: '₹14.5 L', status: 'Met (99%)' },
    { id: 'T-08', month: 'November 2026', boxes: 285, target: 300, revenue: '₹14.7 L', targetRev: '₹15.0 L', status: 'Pacing (98%)' },
    { id: 'T-09', month: 'December 2026', boxes: 275, target: 300, revenue: '₹14.1 L', targetRev: '₹15.0 L', status: 'Pacing (94%)' },
    { id: 'T-10', month: 'January 2027', boxes: 290, target: 300, revenue: '₹14.9 L', targetRev: '₹15.0 L', status: 'Met (99%)' },
    { id: 'T-11', month: 'February 2027', boxes: 295, target: 300, revenue: '₹15.1 L', targetRev: '₹15.0 L', status: 'Exceeded (101%)' },
    { id: 'T-12', month: 'March 2027 (Active)', boxes: 264, target: 300, revenue: '₹13.6 L', targetRev: '₹15.0 L', status: 'In Progress (88%)' },
  ]);

  const [newMonthForm, setNewMonthForm] = useState({
    month: '',
    boxes: 280,
    target: 300,
    revenue: '₹14.0 L',
    targetRev: '₹15.0 L',
    status: 'Planned',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setShowModal(false);
    onNotify?.('Lunch Box subscription targets updated successfully!');
  };

  const handleAddMonth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonthForm.month) return;
    const item: MonthTarget = {
      id: `T-${months.length + 1}`,
      month: newMonthForm.month,
      boxes: Number(newMonthForm.boxes),
      target: Number(newMonthForm.target),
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
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Performance & OKRs</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Subscription & Dispatch Targets</h2>
          <p className="text-xs text-[#64748B]">
            Track daily meal box volumes, corridor subscriber quotas, gross margins and 12-month pacing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Month Target</span>
          </button>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#5B21B6] text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Adjust Targets</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Daily Dispatch Target</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">{dailyBoxTarget} Boxes/Day</p>
          <span className="text-[11px] text-purple-700 font-semibold">Active Run: 264 Boxes (88%)</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Monthly Revenue Target</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">{monthlyRevenueTarget}</p>
          <span className="text-[11px] text-emerald-700 font-medium">Achieved: ₹13.6 L (91%)</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Subscriber Target</span>
          <p className="text-2xl font-black text-blue-600 mt-1">{subscribersTarget} Subscribers</p>
          <span className="text-[11px] text-blue-700 font-medium">Active Now: 112 Tech Pros</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Gross Kitchen Margin</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{grossMarginTarget}</p>
          <span className="text-[11px] text-amber-700 font-medium">Actual P&L: 40.8%</span>
        </div>
      </div>

      {/* 12-Month Grid Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E8F0]">
          <h3 className="font-extrabold text-sm text-[#1E1B4B]">FY 2026-27 Monthly Target vs Actual Pacing</h3>
        </div>
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Month</th>
                <th className="p-3 font-bold text-center">Avg Boxes / Day</th>
                <th className="p-3 font-bold text-center">Target Boxes</th>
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
                  <td className="p-3 text-center font-bold text-[#5B21B6]">{m.boxes}</td>
                  <td className="p-3 text-center text-gray-600">{m.target}</td>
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

      {/* Adjust Global Targets Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Adjust OKR & Targets</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Daily Boxes Target</label>
                <input
                  type="number"
                  value={dailyBoxTarget}
                  onChange={(e) => setDailyBoxTarget(Number(e.target.value))}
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
                  <label className="font-bold text-gray-700 block mb-1">Subscribers Target</label>
                  <input
                    type="number"
                    value={subscribersTarget}
                    onChange={(e) => setSubscribersTarget(Number(e.target.value))}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Gross Margin Target</label>
                  <input
                    type="text"
                    value={grossMarginTarget}
                    onChange={(e) => setGrossMarginTarget(e.target.value)}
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
                  Save Targets
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Month Modal */}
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
                  <label className="font-bold text-gray-700 block mb-1">Actual / Run Boxes</label>
                  <input
                    type="number"
                    required
                    value={newMonthForm.boxes}
                    onChange={(e) => setNewMonthForm({ ...newMonthForm, boxes: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Boxes</label>
                  <input
                    type="number"
                    required
                    value={newMonthForm.target}
                    onChange={(e) => setNewMonthForm({ ...newMonthForm, target: Number(e.target.value) })}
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
                    placeholder="e.g. ₹14.2 L"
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
                    placeholder="e.g. ₹15.0 L"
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
                  <label className="font-bold text-gray-700 block mb-1">Actual Boxes</label>
                  <input
                    type="number"
                    required
                    value={editingTarget.boxes}
                    onChange={(e) => setEditingTarget({ ...editingTarget, boxes: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Boxes</label>
                  <input
                    type="number"
                    required
                    value={editingTarget.target}
                    onChange={(e) => setEditingTarget({ ...editingTarget, target: Number(e.target.value) })}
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
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this monthly target?
            </p>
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
