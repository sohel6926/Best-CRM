import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  BarChart3, TrendingUp, PieChart, DollarSign, 
  Sparkles, Award, ShieldCheck, ArrowUpRight, Plus, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface VarietyMetric {
  id: string;
  name: string;
  share: number;
  monthlyJars: number;
  revenue: number;
  marginPercent: number;
}

export const PickleAnalytics: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [varieties, setVarieties] = useSyncedCrmState<VarietyMetric>('pickles-sales-crm', 'analytics', [
    { id: 'vm-1', name: 'Grandmother Mango Avakaya', share: 36, monthlyJars: 850, revenue: 250750, marginPercent: 62 },
    { id: 'vm-2', name: 'Sour Gongura Pachadi', share: 24, monthlyJars: 580, revenue: 162400, marginPercent: 65 },
    { id: 'vm-3', name: 'Boneless Chicken Pickle', share: 18, monthlyJars: 320, revenue: 176000, marginPercent: 54 },
    { id: 'vm-4', name: 'Royal Prawn Pickle', share: 12, monthlyJars: 180, revenue: 122400, marginPercent: 51 },
    { id: 'vm-5', name: 'Country Garlic & Amla Achar', share: 10, monthlyJars: 240, revenue: 50400, marginPercent: 59 }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<VarietyMetric | null>(null);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    share: 10,
    monthlyJars: 200,
    revenue: 55000,
    marginPercent: 58
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      share: 10,
      monthlyJars: 200,
      revenue: 55000,
      marginPercent: 58
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (item: VarietyMetric) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      share: item.share,
      monthlyJars: item.monthlyJars,
      revenue: item.revenue,
      marginPercent: item.marginPercent
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    const newItem: VarietyMetric = {
      id: `vm-${Date.now()}`,
      name: formData.name.trim(),
      share: Number(formData.share),
      monthlyJars: Number(formData.monthlyJars),
      revenue: Number(formData.revenue),
      marginPercent: Number(formData.marginPercent)
    };
    setVarieties([...varieties, newItem]);
    setShowAddModal(false);
    onNotify?.(`Variety "${newItem.name}" added to popularity matrix!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !formData.name.trim()) return;
    setVarieties(varieties.map(v => v.id === editingItem.id ? {
      ...v,
      name: formData.name.trim(),
      share: Number(formData.share),
      monthlyJars: Number(formData.monthlyJars),
      revenue: Number(formData.revenue),
      marginPercent: Number(formData.marginPercent)
    } : v));
    setEditingItem(null);
    onNotify?.(`Variety "${formData.name}" metrics updated successfully!`);
  };

  const handleDelete = () => {
    if (!deleteItemId) return;
    const item = varieties.find(v => v.id === deleteItemId);
    setVarieties(varieties.filter(v => v.id !== deleteItemId));
    setDeleteItemId(null);
    onNotify?.(`Variety "${item?.name || deleteItemId}" removed from metrics.`);
  };

  const totalMonthlyPickleRevenue = varieties.reduce((sum, v) => sum + v.revenue, 0);
  const totalJarsSold = varieties.reduce((sum, v) => sum + v.monthlyJars, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Pickle Variety Matrix & Gross Margins</h2>
            <p className="text-sm text-gray-500">Sales volume per variety, fruit/oil raw cost breakdown vs retail margin (51% - 65%)</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Variety</span>
          </button>
          <button 
            onClick={() => onNotify?.("Quarterly Pickle Profit Audit Exported")}
            className="px-4 py-2 border border-purple-200 text-[#5B21B6] hover:bg-purple-50 rounded-xl text-xs font-semibold shadow-xs cursor-pointer"
          >
            Export PDF
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">Monthly Pickle Turnover</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">₹{totalMonthlyPickleRevenue.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">D2C + Supermarkets + NRI Exports</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">Monthly Jars Shipped</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">{totalJarsSold.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">+14% Growth MoM</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">Weighted Gross Margin</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">60.4%</div>
          <div className="text-[11px] text-purple-600 font-semibold mt-0.5">High Tang Traditional Recipes</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">Active Bharanis Maturing</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">42 Bharanis</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">Zero Spoilage Batches</div>
        </div>
      </div>

      {/* Varieties Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-900 text-sm">Product Matrix & Margins ({varieties.length} Varieties)</h3>
          <span className="text-xs text-gray-500 font-medium">Real-time Performance</span>
        </div>
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#FAF5FF] text-gray-700 uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">Variety Name</th>
                <th className="p-3.5">Volume Share</th>
                <th className="p-3.5">Monthly Jars</th>
                <th className="p-3.5">Turnover</th>
                <th className="p-3.5">Gross Margin</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {varieties.map((item) => (
                <tr key={item.id} className="hover:bg-purple-50/40 transition">
                  <td className="p-3.5 font-bold text-gray-900">{item.name}</td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-200 h-2 rounded-full overflow-hidden">
                        <div className="bg-[#5B21B6] h-full" style={{ width: `${item.share}%` }}></div>
                      </div>
                      <span className="font-semibold">{item.share}%</span>
                    </div>
                  </td>
                  <td className="p-3.5 font-medium">{item.monthlyJars.toLocaleString()} jars</td>
                  <td className="p-3.5 font-bold text-gray-900">₹{item.revenue.toLocaleString()}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                      {item.marginPercent}%
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition"
                        title="Edit Variety"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteItemId(item.id)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Delete Variety"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Add Pickle Variety</h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Variety Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Gongura Royyalu Pickle"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Volume Share (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.share}
                    onChange={e => setFormData({ ...formData, share: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Monthly Jars</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.monthlyJars}
                    onChange={e => setFormData({ ...formData, monthlyJars: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Monthly Revenue (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.revenue}
                    onChange={e => setFormData({ ...formData, revenue: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Gross Margin (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.marginPercent}
                    onChange={e => setFormData({ ...formData, marginPercent: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Add Variety
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Edit Variety Metrics</h3>
              <button onClick={() => setEditingItem(null)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Variety Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Volume Share (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.share}
                    onChange={e => setFormData({ ...formData, share: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Monthly Jars</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.monthlyJars}
                    onChange={e => setFormData({ ...formData, monthlyJars: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Monthly Revenue (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.revenue}
                    onChange={e => setFormData({ ...formData, revenue: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Gross Margin (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.marginPercent}
                    onChange={e => setFormData({ ...formData, marginPercent: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteItemId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Variety</h3>
            <p className="text-gray-600">Remove variety <span className="font-bold text-gray-900">{varieties.find(v => v.id === deleteItemId)?.name}</span> from analytics?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteItemId(null)}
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
    </div>
  );
};
