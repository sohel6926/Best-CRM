import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  ShoppingBag, Truck, MapPin, DollarSign, CheckCircle2, 
  Plus, Search, AlertCircle, TrendingUp, Edit3, Trash2, X
} from 'lucide-react';

interface RawSpice {
  id: string;
  name: string;
  sourcingOrigin: string;
  grade: string;
  availableStockKg: number;
  minThresholdKg: number;
  lastPurchaseRatePerKg: number;
  primaryVendor: string;
  vendorPhone: string;
}

export const KaramProcurement: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [spices, setSpices] = useSyncedCrmState<RawSpice>('karam-podi-crm', 'procurement', [
    { id: 'sp-1', name: 'Guntur Teja S17 Red Chilis (Stemless)', sourcingOrigin: 'Guntur Mirchi Yard, AP', grade: 'Grade A Export', availableStockKg: 420, minThresholdKg: 150, lastPurchaseRatePerKg: 240, primaryVendor: 'Guntur Agro Spice Traders', vendorPhone: '+91 98480 33412' },
    { id: 'sp-2', name: 'Byadgi KDL Chilis (Deep Natural Red Color)', sourcingOrigin: 'Byadgi APMC Yard, Karnataka', grade: 'Special Wrinkled', availableStockKg: 280, minThresholdKg: 100, lastPurchaseRatePerKg: 380, primaryVendor: 'Malaprabha Spices Hub', vendorPhone: '+91 98221 78901' },
    { id: 'sp-3', name: 'Desi Toor Dal (Unpolished Kandulu)', sourcingOrigin: 'Tandur Mandi, Telangana', grade: 'GI Tagged Organic', availableStockKg: 650, minThresholdKg: 200, lastPurchaseRatePerKg: 145, primaryVendor: 'Tandur Dal Mill Cooperative', vendorPhone: '+91 94401 11209' },
    { id: 'sp-4', name: 'Whole Garlic Pods (Peeled Desi Vellulli)', sourcingOrigin: 'Indore Mandi, MP', grade: 'Firm Bulbs', availableStockKg: 180, minThresholdKg: 80, lastPurchaseRatePerKg: 190, primaryVendor: 'Malwa Garlic Suppliers', vendorPhone: '+91 98902 44321' },
    { id: 'sp-5', name: 'Black Sesame Seeds (Nalla Nuvvulu)', sourcingOrigin: 'Adilabad, Telangana', grade: 'Natural Organic', availableStockKg: 120, minThresholdKg: 50, lastPurchaseRatePerKg: 220, primaryVendor: 'Adilabad Agro Produce', vendorPhone: '+91 97650 99812' },
    { id: 'sp-6', name: 'Fresh Dehydrated Curry Leaves', sourcingOrigin: 'Cumbum Valley, Tamil Nadu', grade: 'Shadow Dried Aromatic', availableStockKg: 90, minThresholdKg: 40, lastPurchaseRatePerKg: 310, primaryVendor: 'Green Heritage Organics', vendorPhone: '+91 94140 12891' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSpice, setEditingSpice] = useState<RawSpice | null>(null);
  const [deleteSpiceId, setDeleteSpiceId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<RawSpice>>({
    name: '',
    sourcingOrigin: '',
    grade: 'Grade A',
    availableStockKg: 100,
    minThresholdKg: 40,
    lastPurchaseRatePerKg: 200,
    primaryVendor: '',
    vendorPhone: '+91 98000 00000',
  });

  const totalStockKg = spices.reduce((sum, s) => sum + s.availableStockKg, 0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    const item: RawSpice = {
      id: `sp-${spices.length + 1}`,
      name: formData.name || '',
      sourcingOrigin: formData.sourcingOrigin || 'Mandi Yard',
      grade: formData.grade || 'Grade A',
      availableStockKg: Number(formData.availableStockKg) || 100,
      minThresholdKg: Number(formData.minThresholdKg) || 50,
      lastPurchaseRatePerKg: Number(formData.lastPurchaseRatePerKg) || 200,
      primaryVendor: formData.primaryVendor || 'Spice Vendor',
      vendorPhone: formData.vendorPhone || '+91 98000 00000',
    };
    setSpices([...spices, item]);
    setShowAddModal(false);
    onNotify?.(`Raw material lot for "${item.name}" registered!`);
    setFormData({
      name: '',
      sourcingOrigin: '',
      grade: 'Grade A',
      availableStockKg: 100,
      minThresholdKg: 40,
      lastPurchaseRatePerKg: 200,
      primaryVendor: '',
      vendorPhone: '+91 98000 00000',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSpice) return;
    setSpices(spices.map(s => s.id === editingSpice.id ? editingSpice : s));
    onNotify?.(`Raw spice "${editingSpice.name}" updated!`);
    setEditingSpice(null);
  };

  const handleDelete = () => {
    if (!deleteSpiceId) return;
    setSpices(spices.filter(s => s.id !== deleteSpiceId));
    onNotify?.(`Raw material lot removed!`);
    setDeleteSpiceId(null);
  };

  const filtered = spices.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.sourcingOrigin.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">APMC Mandi Yard & Origin Procurement</h2>
            <p className="text-sm text-gray-500">Direct sourcing from Guntur, Byadgi, Tandur and Indore farmers with lab tested moisture level</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Raw Material Lot</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-xs font-medium text-gray-500">Total Raw Spice Stock</span>
          <div className="text-2xl font-bold text-gray-900 mt-1">{totalStockKg.toLocaleString()} kg</div>
          <span className="text-xs text-purple-600 font-medium">{spices.length} Essential Commodities</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-xs font-medium text-gray-500">Guntur Chilis S17 Stock</span>
          <div className="text-2xl font-bold text-red-600 mt-1">420 kg</div>
          <span className="text-xs text-emerald-600 font-semibold">Adequate for 35 days</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-xs font-medium text-gray-500">Tandur Desi Kandulu</span>
          <div className="text-2xl font-bold text-amber-600 mt-1">650 kg</div>
          <span className="text-xs text-gray-400">GI Certified Batch</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-xs font-medium text-gray-500">Procurement Run Rate</span>
          <div className="text-2xl font-bold text-emerald-600 mt-1">₹3,45,000 / mo</div>
          <span className="text-xs text-gray-400">Direct mandi price savings</span>
        </div>
      </div>

      {/* Spices Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-gray-200">
              <th className="py-3 px-4">Commodity &amp; Origin</th>
              <th className="py-3 px-4">Grade</th>
              <th className="py-3 px-4">In Stock</th>
              <th className="py-3 px-4">Last Rate</th>
              <th className="py-3 px-4">Vendor &amp; Phone</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filtered.map(s => (
              <tr key={s.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4">
                  <p className="font-bold text-gray-900">{s.name}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">{s.sourcingOrigin}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="text-[10px] font-bold bg-purple-50 text-[#5B21B6] px-2 py-0.5 rounded-md">
                    {s.grade}
                  </span>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-extrabold text-gray-900">
                  {s.availableStockKg} kg
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-extrabold text-emerald-700">
                  ₹{s.lastPurchaseRatePerKg} / kg
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-800">{s.primaryVendor}</p>
                  <p className="text-[11px] text-gray-500 font-mono">{s.vendorPhone}</p>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onNotify?.(`PO Request sent to ${s.primaryVendor} (${s.vendorPhone})!`)}
                      className="px-2.5 py-1 rounded-lg bg-purple-50 text-[#5B21B6] hover:bg-purple-100 font-bold text-[11px] cursor-pointer"
                    >
                      Send PO
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSpice(s)}
                      className="p-1.5 text-gray-500 hover:text-purple-700 rounded-lg hover:bg-purple-50 cursor-pointer"
                      title="Edit Spice"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteSpiceId(s.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                      title="Delete Spice"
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

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Add Raw Material Lot</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Commodity / Spice Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Cumin Seeds (Jeera)"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Mandi / Origin</label>
                  <input
                    type="text"
                    required
                    value={formData.sourcingOrigin}
                    onChange={(e) => setFormData({ ...formData, sourcingOrigin: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Unjha Mandi, Gujarat"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Grade</label>
                  <input
                    type="text"
                    required
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Stock (Kg)</label>
                  <input
                    type="number"
                    required
                    value={formData.availableStockKg}
                    onChange={(e) => setFormData({ ...formData, availableStockKg: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rate / Kg (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.lastPurchaseRatePerKg}
                    onChange={(e) => setFormData({ ...formData, lastPurchaseRatePerKg: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Vendor Name</label>
                  <input
                    type="text"
                    required
                    value={formData.primaryVendor}
                    onChange={(e) => setFormData({ ...formData, primaryVendor: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Vendor Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.vendorPhone}
                    onChange={(e) => setFormData({ ...formData, vendorPhone: e.target.value })}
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
                  Save Commodity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingSpice && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Spice ({editingSpice.name})</h3>
              <button onClick={() => setEditingSpice(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Commodity Name</label>
                <input
                  type="text"
                  required
                  value={editingSpice.name}
                  onChange={(e) => setEditingSpice({ ...editingSpice, name: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Stock (Kg)</label>
                  <input
                    type="number"
                    required
                    value={editingSpice.availableStockKg}
                    onChange={(e) => setEditingSpice({ ...editingSpice, availableStockKg: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rate / Kg (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingSpice.lastPurchaseRatePerKg}
                    onChange={(e) => setEditingSpice({ ...editingSpice, lastPurchaseRatePerKg: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingSpice(null)}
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
      {deleteSpiceId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Commodity</h3>
            <p className="text-xs text-gray-600">Remove spice entry <span className="font-bold text-gray-900">{deleteSpiceId}</span>?</p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteSpiceId(null)}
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
