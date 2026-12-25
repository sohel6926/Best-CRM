import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  BarChart3, TrendingUp, PieChart, DollarSign, 
  Sparkles, Award, ShieldCheck, ArrowUpRight, Plus, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface FlavorShare {
  id: string;
  name: string;
  share: number;
  monthlySalesKg: number;
  revenue: number;
  marginPercent: number;
}

export const KaramAnalytics: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [flavorShares, setFlavorShares] = useSyncedCrmState<FlavorShare>('karam-podi-crm', 'analytics', [
    { id: 'FL-01', name: 'Kandi Podi (Gunpowder)', share: 38, monthlySalesKg: 420, revenue: 315000, marginPercent: 54 },
    { id: 'FL-02', name: 'Vellulli (Garlic) Karam', share: 27, monthlySalesKg: 300, revenue: 240000, marginPercent: 58 },
    { id: 'FL-03', name: 'Idli / Dosa Karam Podi', share: 20, monthlySalesKg: 220, revenue: 165000, marginPercent: 51 },
    { id: 'FL-04', name: 'Karivepaku (Curry Leaf) Podi', share: 9, monthlySalesKg: 100, revenue: 85000, marginPercent: 62 },
    { id: 'FL-05', name: 'Nalla Karam (Black Sesame)', share: 6, monthlySalesKg: 65, revenue: 58500, marginPercent: 56 }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingFlavor, setEditingFlavor] = useState<FlavorShare | null>(null);
  const [deleteFlavorId, setDeleteFlavorId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<FlavorShare>>({
    name: '',
    share: 10,
    monthlySalesKg: 80,
    revenue: 65000,
    marginPercent: 55,
  });

  const totalMonthlyRevenue = flavorShares.reduce((sum, f) => sum + f.revenue, 0);
  const totalKgSold = flavorShares.reduce((sum, f) => sum + f.monthlySalesKg, 0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    const item: FlavorShare = {
      id: `FL-0${flavorShares.length + 1}`,
      name: formData.name || '',
      share: Number(formData.share) || 10,
      monthlySalesKg: Number(formData.monthlySalesKg) || 50,
      revenue: Number(formData.revenue) || 40000,
      marginPercent: Number(formData.marginPercent) || 55,
    };
    setFlavorShares([...flavorShares, item]);
    setShowAddModal(false);
    onNotify?.(`Flavor metric for ${item.name} added!`);
    setFormData({
      name: '',
      share: 10,
      monthlySalesKg: 80,
      revenue: 65000,
      marginPercent: 55,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFlavor) return;
    setFlavorShares(flavorShares.map(f => f.id === editingFlavor.id ? editingFlavor : f));
    onNotify?.(`Flavor ${editingFlavor.name} updated!`);
    setEditingFlavor(null);
  };

  const handleDelete = () => {
    if (!deleteFlavorId) return;
    setFlavorShares(flavorShares.filter(f => f.id !== deleteFlavorId));
    onNotify?.(`Flavor metric deleted!`);
    setDeleteFlavorId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Flavor Popularity Matrix & Gross Profit Margins</h2>
            <p className="text-sm text-gray-500">Real-time flavor revenue distribution, raw material costs vs retail margins (51% - 62% healthy FMCG margins)</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Flavor Metric</span>
          </button>
          <button 
            type="button"
            onClick={() => onNotify?.("Quarterly Spice Profitability Audit Exported")}
            className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-semibold shadow-sm"
          >
            Export Analytics
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-xs font-medium text-gray-500">Tracked Flavors</span>
          <div className="text-2xl font-bold text-gray-900 mt-1">{flavorShares.length} Variants</div>
          <span className="text-xs text-purple-600 font-medium">100% Guntur Chilis</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-xs font-medium text-gray-500">Total Monthly Revenue</span>
          <div className="text-2xl font-bold text-emerald-600 mt-1">₹{totalMonthlyRevenue.toLocaleString('en-IN')}</div>
          <span className="text-xs text-gray-400">Retail & Wholesale</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-xs font-medium text-gray-500">Monthly Volume Sold</span>
          <div className="text-2xl font-bold text-blue-600 mt-1">{totalKgSold} kg</div>
          <span className="text-xs text-gray-400">Roasted in batches</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-xs font-medium text-gray-500">Average Gross Margin</span>
          <div className="text-2xl font-bold text-[#5B21B6] mt-1">56.2%</div>
          <span className="text-xs text-emerald-600 font-semibold">+4.2% vs last quarter</span>
        </div>
      </div>

      {/* Breakdown Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        <h3 className="font-bold text-sm text-gray-900">Flavor Contribution Breakdown</h3>
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Flavor Name</th>
                <th className="p-3 font-bold text-center">Volume Share</th>
                <th className="p-3 font-bold text-center">Monthly Sold (Kg)</th>
                <th className="p-3 font-bold text-center">Revenue</th>
                <th className="p-3 font-bold text-center">Gross Margin %</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {flavorShares.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-bold text-gray-900">{f.name}</td>
                  <td className="p-3 text-center font-bold text-[#5B21B6]">{f.share}%</td>
                  <td className="p-3 text-center font-semibold text-gray-700">{f.monthlySalesKg} kg</td>
                  <td className="p-3 text-center font-bold text-emerald-600">₹{f.revenue.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-center">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                      {f.marginPercent}%
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingFlavor(f)}
                        className="p-1.5 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                        title="Edit Flavor"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteFlavorId(f.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Delete Flavor"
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
              <h3 className="font-black text-lg text-gray-900">Add Flavor Metric</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Flavor Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Gongura Karam Podi"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Volume Share (%)</label>
                  <input
                    type="number"
                    required
                    value={formData.share}
                    onChange={(e) => setFormData({ ...formData, share: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Monthly Sold (Kg)</label>
                  <input
                    type="number"
                    required
                    value={formData.monthlySalesKg}
                    onChange={(e) => setFormData({ ...formData, monthlySalesKg: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Monthly Revenue (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.revenue}
                    onChange={(e) => setFormData({ ...formData, revenue: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Gross Margin (%)</label>
                  <input
                    type="number"
                    required
                    value={formData.marginPercent}
                    onChange={(e) => setFormData({ ...formData, marginPercent: Number(e.target.value) })}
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
                  Save Flavor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingFlavor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Flavor ({editingFlavor.name})</h3>
              <button onClick={() => setEditingFlavor(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Flavor Name</label>
                <input
                  type="text"
                  required
                  value={editingFlavor.name}
                  onChange={(e) => setEditingFlavor({ ...editingFlavor, name: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Volume Share (%)</label>
                  <input
                    type="number"
                    required
                    value={editingFlavor.share}
                    onChange={(e) => setEditingFlavor({ ...editingFlavor, share: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Monthly Sold (Kg)</label>
                  <input
                    type="number"
                    required
                    value={editingFlavor.monthlySalesKg}
                    onChange={(e) => setEditingFlavor({ ...editingFlavor, monthlySalesKg: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Monthly Revenue (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingFlavor.revenue}
                    onChange={(e) => setEditingFlavor({ ...editingFlavor, revenue: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Gross Margin (%)</label>
                  <input
                    type="number"
                    required
                    value={editingFlavor.marginPercent}
                    onChange={(e) => setEditingFlavor({ ...editingFlavor, marginPercent: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingFlavor(null)}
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
      {deleteFlavorId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Flavor Metric</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this flavor metric from analytics?
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteFlavorId(null)}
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
