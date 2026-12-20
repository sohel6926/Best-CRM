import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { Trophy, TrendingUp, Target, CheckCircle2, AlertCircle, Edit3, Trash2, Plus, X, Save } from 'lucide-react';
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

export const PickleTargets: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [showOverallModal, setShowOverallModal] = useState(false);
  const [monthlyTargetJars, setMonthlyTargetJars] = useState(2500);
  const [monthlyRevenueTarget, setMonthlyRevenueTarget] = useState('₹12,50,000');
  const [wholesaleChainsTarget, setWholesaleChainsTarget] = useState(6);
  const [targetMargin, setTargetMargin] = useState('60%');

  const [months, setMonths] = useSyncedCrmState<MonthTarget>('pickles-sales-crm', 'targets', [
    { id: 'm-1', month: 'April 2026', volume: '1,900 jars', targetVol: '2,000 jars', revenue: '₹9.8 L', targetRev: '₹10.0 L', status: 'Met (98%)' },
    { id: 'm-2', month: 'May 2026', volume: '2,200 jars', targetVol: '2,000 jars', revenue: '₹11.2 L', targetRev: '₹10.0 L', status: 'Exceeded (112%)' },
    { id: 'm-3', month: 'June 2026', volume: '2,100 jars', targetVol: '2,200 jars', revenue: '₹10.6 L', targetRev: '₹11.0 L', status: 'Pacing (96%)' },
    { id: 'm-4', month: 'July 2026', volume: '2,250 jars', targetVol: '2,200 jars', revenue: '₹11.4 L', targetRev: '₹11.0 L', status: 'Exceeded (104%)' },
    { id: 'm-5', month: 'August 2026', volume: '2,350 jars', targetVol: '2,300 jars', revenue: '₹11.9 L', targetRev: '₹11.5 L', status: 'Met (103%)' },
    { id: 'm-6', month: 'September 2026', volume: '2,280 jars', targetVol: '2,400 jars', revenue: '₹11.5 L', targetRev: '₹12.0 L', status: 'Pacing (95%)' },
    { id: 'm-7', month: 'October 2026', volume: '2,480 jars', targetVol: '2,500 jars', revenue: '₹12.6 L', targetRev: '₹12.5 L', status: 'Met (101%)' },
    { id: 'm-8', month: 'November 2026', volume: '2,420 jars', targetVol: '2,500 jars', revenue: '₹12.2 L', targetRev: '₹12.5 L', status: 'Pacing (97%)' },
    { id: 'm-9', month: 'December 2026', volume: '2,550 jars', targetVol: '2,500 jars', revenue: '₹12.9 L', targetRev: '₹12.5 L', status: 'Exceeded (103%)' },
    { id: 'm-10', month: 'January 2027', volume: '2,460 jars', targetVol: '2,500 jars', revenue: '₹12.4 L', targetRev: '₹12.5 L', status: 'Met (99%)' },
    { id: 'm-11', month: 'February 2027', volume: '2,520 jars', targetVol: '2,500 jars', revenue: '₹12.7 L', targetRev: '₹12.5 L', status: 'Exceeded (102%)' },
    { id: 'm-12', month: 'March 2027 (Active)', volume: '2,340 jars', targetVol: '2,500 jars', revenue: '₹11.8 L', targetRev: '₹12.5 L', status: 'In Progress (94%)' },
  ]);

  const [showAddMonth, setShowAddMonth] = useState(false);
  const [editingMonth, setEditingMonth] = useState<MonthTarget | null>(null);
  const [deleteMonthId, setDeleteMonthId] = useState<string | null>(null);

  const [monthForm, setMonthForm] = useState({
    month: '',
    volume: '2,000 jars',
    targetVol: '2,500 jars',
    revenue: '₹10.5 L',
    targetRev: '₹12.5 L',
    status: 'In Progress (84%)'
  });

  const handleSaveOverall = (e: React.FormEvent) => {
    e.preventDefault();
    setShowOverallModal(false);
    onNotify?.('Pickle sales & bottling targets updated successfully!');
  };

  const handleSaveMonth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!monthForm.month.trim()) return;
    if (editingMonth) {
      setMonths(months.map(m => m.id === editingMonth.id ? { ...m, ...monthForm } : m));
      setEditingMonth(null);
      onNotify?.(`Target for ${monthForm.month} updated!`);
    } else {
      const newM: MonthTarget = {
        id: `m-${Date.now()}`,
        ...monthForm
      };
      setMonths([...months, newM]);
      setShowAddMonth(false);
      onNotify?.(`New target for ${monthForm.month} added!`);
    }
  };

  const handleDeleteMonth = () => {
    if (!deleteMonthId) return;
    const m = months.find(x => x.id === deleteMonthId);
    setMonths(months.filter(x => x.id !== deleteMonthId));
    setDeleteMonthId(null);
    onNotify?.(`Month target "${m?.month || deleteMonthId}" removed.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Performance & OKRs</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Pickle Sales & Bottling Targets</h2>
          <p className="text-xs text-[#64748B]">
            Track monthly jar bottling volumes, supermarket chain onboarding, export orders and gross margins.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMonthForm({ month: '', volume: '2,000 jars', targetVol: '2,500 jars', revenue: '₹10.0 L', targetRev: '₹12.5 L', status: 'In Progress' });
              setShowAddMonth(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#5B21B6] text-xs font-bold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Month</span>
          </button>
          <button
            type="button"
            onClick={() => setShowOverallModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Adjust OKRs</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>Monthly Bottling Target</span>
            <Target className="w-4 h-4 text-[#5B21B6]" />
          </div>
          <div className="mt-2 text-2xl font-black text-[#1E1B4B]">{monthlyTargetJars.toLocaleString()} Jars</div>
          <div className="mt-1 text-xs text-emerald-600 font-bold">2,340 Bottled (94%)</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>Monthly Revenue Target</span>
            <TrendingUp className="w-4 h-4 text-[#5B21B6]" />
          </div>
          <div className="mt-2 text-2xl font-black text-[#1E1B4B]">{monthlyRevenueTarget}</div>
          <div className="mt-1 text-xs text-emerald-600 font-bold">₹11.80 L Achieved</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>Supermarket Chains</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-[#1E1B4B]">{wholesaleChainsTarget} Chains</div>
          <div className="mt-1 text-xs text-[#64748B] font-bold">Ratnadeep, Vijetha, MK Retail</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>Gross Profit Target</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-[#1E1B4B]">{targetMargin}</div>
          <div className="mt-1 text-xs text-emerald-600 font-bold">Current Margin: 60.4%</div>
        </div>
      </div>

      {/* Monthly Performance Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-[#1E1B4B]">Monthly Bottling & Revenue Pacing</h3>
          <span className="text-xs text-[#64748B] font-medium">{months.length} Records</span>
        </div>
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#FAF5FF] text-gray-700 uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">Month</th>
                <th className="p-3.5">Volume (Actual / Target)</th>
                <th className="p-3.5">Revenue (Actual / Target)</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {months.map((m) => (
                <tr key={m.id} className="hover:bg-purple-50/40 transition">
                  <td className="p-3.5 font-bold text-gray-900">{m.month}</td>
                  <td className="p-3.5 font-semibold text-gray-800">{m.volume} / {m.targetVol}</td>
                  <td className="p-3.5 font-semibold text-[#5B21B6]">{m.revenue} / {m.targetRev}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                      {m.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => {
                          setEditingMonth(m);
                          setMonthForm({
                            month: m.month,
                            volume: m.volume,
                            targetVol: m.targetVol,
                            revenue: m.revenue,
                            targetRev: m.targetRev,
                            status: m.status
                          });
                        }}
                        className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteMonthId(m.id)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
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

      {/* Adjust Overall OKRs Modal */}
      {showOverallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Adjust OKRs & Targets</h3>
              <button onClick={() => setShowOverallModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveOverall} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Monthly Bottling Target (Jars)</label>
                <input
                  type="number"
                  value={monthlyTargetJars}
                  onChange={e => setMonthlyTargetJars(Number(e.target.value))}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Monthly Revenue Target</label>
                <input
                  type="text"
                  value={monthlyRevenueTarget}
                  onChange={e => setMonthlyRevenueTarget(e.target.value)}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Supermarket Chains</label>
                  <input
                    type="number"
                    value={wholesaleChainsTarget}
                    onChange={e => setWholesaleChainsTarget(Number(e.target.value))}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Target Margin</label>
                  <input
                    type="text"
                    value={targetMargin}
                    onChange={e => setTargetMargin(e.target.value)}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOverallModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Targets
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Month Modal */}
      {(showAddMonth || editingMonth) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingMonth ? 'Edit Month Target' : 'Add Month Target'}</h3>
              <button onClick={() => { setShowAddMonth(false); setEditingMonth(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveMonth} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Month Name</label>
                <input
                  type="text"
                  required
                  value={monthForm.month}
                  onChange={e => setMonthForm({ ...monthForm, month: e.target.value })}
                  placeholder="e.g. April 2027"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Actual Volume</label>
                  <input
                    type="text"
                    value={monthForm.volume}
                    onChange={e => setMonthForm({ ...monthForm, volume: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Target Volume</label>
                  <input
                    type="text"
                    value={monthForm.targetVol}
                    onChange={e => setMonthForm({ ...monthForm, targetVol: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Actual Revenue</label>
                  <input
                    type="text"
                    value={monthForm.revenue}
                    onChange={e => setMonthForm({ ...monthForm, revenue: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Target Revenue</label>
                  <input
                    type="text"
                    value={monthForm.targetRev}
                    onChange={e => setMonthForm({ ...monthForm, targetRev: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Status Label</label>
                <input
                  type="text"
                  value={monthForm.status}
                  onChange={e => setMonthForm({ ...monthForm, status: e.target.value })}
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
                  Save Month
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Month Confirmation */}
      {deleteMonthId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Month Target</h3>
            <p className="text-gray-600">Remove month <span className="font-bold text-gray-900">{months.find(m => m.id === deleteMonthId)?.month}</span>?</p>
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
                onClick={handleDeleteMonth}
                className="px-4 py-2 bg-red-600 text-white rounded-xl font-bold"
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
