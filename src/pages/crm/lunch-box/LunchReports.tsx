import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  BarChart3, TrendingUp, Users, Truck, RotateCcw, 
  Download, Calendar, ArrowUpRight, CheckCircle2, ShieldCheck, Plus, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface CorridorPerf {
  id: string;
  corridor: string;
  dabbasPerDay: number;
  onTimeRate: string;
  riders: number;
}

export const LunchReports: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [selectedMonth, setSelectedMonth] = useState('November 2026');

  const stats = [
    { label: 'Meals Delivered', value: '5,824 Dabbas', detail: 'November 2026 Run', trend: '+12.4% MoM' },
    { label: 'On-Time Delivery %', value: '98.8%', detail: 'Before 01:00 PM Lock', trend: '+0.5%' },
    { label: 'Dabba Recovery Rate', value: '97.4%', detail: 'Only 2.6% Lost Tins', trend: '+1.2%' },
    { label: 'Subscriber Retention', value: '94.2%', detail: 'Low 5.8% Churn', trend: 'High Loyalty' }
  ];

  const [corridors, setCorridors] = useSyncedCrmState<CorridorPerf>('lunch-box-crm', 'reports', [
    { id: 'CP-1', corridor: 'Madhapur IT Mindspace', dabbasPerDay: 84, onTimeRate: '99.2%', riders: 2 },
    { id: 'CP-2', corridor: 'Gachibowli DLF & Wipro Circle', dabbasPerDay: 72, onTimeRate: '98.5%', riders: 2 },
    { id: 'CP-3', corridor: 'Raidurg Knowledge City / T-Hub', dabbasPerDay: 58, onTimeRate: '98.0%', riders: 1 },
    { id: 'CP-4', corridor: 'Kondapur / Botanical Garden', dabbasPerDay: 50, onTimeRate: '99.5%', riders: 1 }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCorridor, setEditingCorridor] = useState<CorridorPerf | null>(null);
  const [deleteCorridorId, setDeleteCorridorId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<CorridorPerf>>({
    corridor: '',
    dabbasPerDay: 40,
    onTimeRate: '99.0%',
    riders: 1,
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.corridor) return;
    const item: CorridorPerf = {
      id: `CP-${corridors.length + 1}`,
      corridor: formData.corridor || '',
      dabbasPerDay: Number(formData.dabbasPerDay) || 40,
      onTimeRate: formData.onTimeRate || '99.0%',
      riders: Number(formData.riders) || 1,
    };
    setCorridors([...corridors, item]);
    setShowAddModal(false);
    onNotify?.(`Corridor report for ${item.corridor} added!`);
    setFormData({
      corridor: '',
      dabbasPerDay: 40,
      onTimeRate: '99.0%',
      riders: 1,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCorridor) return;
    setCorridors(corridors.map(c => c.id === editingCorridor.id ? editingCorridor : c));
    onNotify?.(`Corridor ${editingCorridor.corridor} metrics updated!`);
    setEditingCorridor(null);
  };

  const handleDelete = () => {
    if (!deleteCorridorId) return;
    setCorridors(corridors.filter(c => c.id !== deleteCorridorId));
    onNotify?.(`Corridor metric removed!`);
    setDeleteCorridorId(null);
  };

  return (
    <div className="space-y-6">
      {/* Title Card */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-extrabold text-gray-900">Lunch Box Operations & Delivery Analytics</h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Dispatch performance, corridor timeliness, subscriber retention, and dabba return reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-1.5 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Corridor Metric</span>
          </button>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-bold bg-white text-gray-700"
          >
            <option value="November 2026">November 2026</option>
            <option value="October 2026">October 2026</option>
            <option value="September 2026">September 2026</option>
          </select>
          <button
            type="button"
            onClick={() => { window.print(); onNotify?.('Exported monthly lunch dispatch and corridor performance report!'); }}
            className="px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => (
          <div key={idx} className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
            <span className="text-xs font-bold text-gray-500">{s.label}</span>
            <div className="text-xl font-extrabold text-gray-900">{s.value}</div>
            <div className="flex justify-between items-center text-[11px] pt-1 border-t border-gray-100">
              <span className="text-gray-500">{s.detail}</span>
              <span className="text-emerald-700 font-extrabold flex items-center gap-0.5">
                <ArrowUpRight className="w-3 h-3" />
                {s.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Corridor Breakdown Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200">
          <h3 className="font-extrabold text-sm text-gray-900">Corridor-wise Delivery & On-Time Performance</h3>
        </div>
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Corridor Cluster</th>
                <th className="p-3 font-bold text-center">Avg Dabbas / Day</th>
                <th className="p-3 font-bold text-center">On-Time Rate (&lt;01:00 PM)</th>
                <th className="p-3 font-bold text-center">Assigned Riders</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {corridors.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-bold text-[#1E1B4B]">{c.corridor}</td>
                  <td className="p-3 text-center font-extrabold text-[#5B21B6]">{c.dabbasPerDay} Boxes</td>
                  <td className="p-3 text-center">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                      {c.onTimeRate}
                    </span>
                  </td>
                  <td className="p-3 text-center font-medium text-gray-600">{c.riders} Riders</td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingCorridor(c)}
                        className="p-1.5 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                        title="Edit Metric"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteCorridorId(c.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Delete Metric"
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

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Add Corridor Metric</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Corridor Name</label>
                <input
                  type="text"
                  required
                  value={formData.corridor}
                  onChange={(e) => setFormData({ ...formData, corridor: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Kokapet SEZ"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Dabbas / Day</label>
                  <input
                    type="number"
                    required
                    value={formData.dabbasPerDay}
                    onChange={(e) => setFormData({ ...formData, dabbasPerDay: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">On-Time %</label>
                  <input
                    type="text"
                    required
                    value={formData.onTimeRate}
                    onChange={(e) => setFormData({ ...formData, onTimeRate: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Riders</label>
                  <input
                    type="number"
                    required
                    value={formData.riders}
                    onChange={(e) => setFormData({ ...formData, riders: Number(e.target.value) })}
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
                  Save Metric
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingCorridor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Corridor Metric</h3>
              <button onClick={() => setEditingCorridor(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Corridor Name</label>
                <input
                  type="text"
                  required
                  value={editingCorridor.corridor}
                  onChange={(e) => setEditingCorridor({ ...editingCorridor, corridor: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Dabbas / Day</label>
                  <input
                    type="number"
                    required
                    value={editingCorridor.dabbasPerDay}
                    onChange={(e) => setEditingCorridor({ ...editingCorridor, dabbasPerDay: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">On-Time %</label>
                  <input
                    type="text"
                    required
                    value={editingCorridor.onTimeRate}
                    onChange={(e) => setEditingCorridor({ ...editingCorridor, onTimeRate: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Riders</label>
                  <input
                    type="number"
                    required
                    value={editingCorridor.riders}
                    onChange={(e) => setEditingCorridor({ ...editingCorridor, riders: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingCorridor(null)}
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
      {deleteCorridorId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Remove Metric</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to delete this corridor report entry?
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteCorridorId(null)}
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
