import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  ShoppingBag, Truck, MapPin, DollarSign, CheckCircle2, 
  Plus, Search, AlertCircle, TrendingUp, Droplets, Edit3, Trash2, X
} from 'lucide-react';

interface HarvestBatch {
  id: string;
  cropName: string;
  mandiSource: string;
  varietySpec: string;
  procuredWeightKg: number;
  ratePerKg: number;
  firmnessAcidityScore: string;
  vendorName: string;
  vendorPhone: string;
  purchaseDate: string;
}

export const PickleProcurement: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [procurements, setProcurements] = useSyncedCrmState<HarvestBatch>('pickles-sales-crm', 'procurement', [
    {
      id: 'harv-1',
      cropName: 'Raw Sour Mangoes (Kachha Aam)',
      mandiSource: 'Nuzvid Mango Orchards, AP',
      varietySpec: 'Pedda Rasalu & Collector (High Acidity, Firm Kernel)',
      procuredWeightKg: 1200,
      ratePerKg: 42,
      firmnessAcidityScore: '9.4 / 10 (Peak Firmness)',
      vendorName: 'Nuzvid Mango Farmers Syndicate',
      vendorPhone: '+91 98480 11209',
      purchaseDate: '20 Nov 2026'
    },
    {
      id: 'harv-2',
      cropName: 'Wood-Pressed Gingelly (Sesame) Oil',
      mandiSource: 'Tenali Oil Mills, AP',
      varietySpec: '100% Cold-Pressed Unrefined Sesame',
      procuredWeightKg: 450,
      ratePerKg: 340,
      firmnessAcidityScore: 'Pure Cold-Pressed Virgin',
      vendorName: 'Tenali Pure Oil Traders',
      vendorPhone: '+91 98210 55412',
      purchaseDate: '22 Nov 2026'
    },
    {
      id: 'harv-3',
      cropName: 'Fresh Gongura (Red Sorrel Leaves)',
      mandiSource: 'Guntur Rural Farms, AP',
      varietySpec: 'Red Stem High-Tang Gongura',
      procuredWeightKg: 280,
      ratePerKg: 35,
      firmnessAcidityScore: 'Sun Dried Moisture Free',
      vendorName: 'Guntur Vegetable Commission Agent',
      vendorPhone: '+91 94401 88712',
      purchaseDate: '24 Nov 2026'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<HarvestBatch | null>(null);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<HarvestBatch, 'id'>>({
    cropName: '',
    mandiSource: '',
    varietySpec: '',
    procuredWeightKg: 500,
    ratePerKg: 45,
    firmnessAcidityScore: '9.0 / 10 (High Quality)',
    vendorName: '',
    vendorPhone: '+91 ',
    purchaseDate: 'Today'
  });

  const handleOpenAdd = () => {
    setFormData({
      cropName: '',
      mandiSource: 'Guntur Mandi, AP',
      varietySpec: 'Grade A Export Quality',
      procuredWeightKg: 300,
      ratePerKg: 50,
      firmnessAcidityScore: '9.2 / 10',
      vendorName: '',
      vendorPhone: '+91 ',
      purchaseDate: 'Today'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (b: HarvestBatch) => {
    setEditingItem(b);
    setFormData({
      cropName: b.cropName,
      mandiSource: b.mandiSource,
      varietySpec: b.varietySpec,
      procuredWeightKg: b.procuredWeightKg,
      ratePerKg: b.ratePerKg,
      firmnessAcidityScore: b.firmnessAcidityScore,
      vendorName: b.vendorName,
      vendorPhone: b.vendorPhone,
      purchaseDate: b.purchaseDate
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.cropName.trim()) return;
    const newB: HarvestBatch = {
      id: `harv-${Date.now()}`,
      ...formData
    };
    setProcurements([newB, ...procurements]);
    setShowAddModal(false);
    onNotify?.(`Raw commodity "${newB.cropName}" procurement recorded!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !formData.cropName.trim()) return;
    setProcurements(procurements.map(b => b.id === editingItem.id ? { ...b, ...formData } : b));
    setEditingItem(null);
    onNotify?.(`Commodity "${formData.cropName}" updated successfully!`);
  };

  const handleDelete = () => {
    if (!deleteItemId) return;
    const b = procurements.find(x => x.id === deleteItemId);
    setProcurements(procurements.filter(x => x.id !== deleteItemId));
    setDeleteItemId(null);
    onNotify?.(`Commodity batch "${b?.cropName || deleteItemId}" removed.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Mandi Raw Procurement & Seasonal Harvest</h2>
            <p className="text-sm text-gray-500">Nuzvid mango orchards, Guntur chilli mandis & Tenali cold-pressed sesame oil sourcing</p>
          </div>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Mandi Inflow</span>
        </button>
      </div>

      {/* Procurement Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
              <th className="py-3 px-4">ID &amp; Crop</th>
              <th className="py-3 px-4">Mandi &amp; Vendor</th>
              <th className="py-3 px-4">Weight &amp; Rate</th>
              <th className="py-3 px-4">Total Value</th>
              <th className="py-3 px-4">Quality Score</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-50 text-xs">
            {procurements.map((p) => (
              <tr key={p.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                    {p.id}
                  </span>
                  <p className="font-bold text-gray-900 mt-1">{p.cropName}</p>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-medium text-gray-800">{p.mandiSource}</p>
                  <p className="text-[11px] text-gray-500">{p.vendorName}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-900">{p.procuredWeightKg} kg</p>
                  <p className="text-[11px] font-bold text-emerald-700">₹{p.ratePerKg}/kg</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-bold text-[#5B21B6]">
                  ₹{(p.procuredWeightKg * p.ratePerKg).toLocaleString()}
                </td>
                <td className="py-3.5 px-4 font-semibold text-emerald-700">{p.firmnessAcidityScore}</td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(p)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteItemId(p.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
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

      {/* Add / Edit Modal */}
      {(showAddModal || editingItem) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingItem ? 'Edit Mandi Inflow' : 'New Raw Procurement'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingItem(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingItem ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Crop / Commodity Name</label>
                <input
                  type="text"
                  required
                  value={formData.cropName}
                  onChange={e => setFormData({ ...formData, cropName: e.target.value })}
                  placeholder="e.g. Raw Sour Mangoes (Kachha Aam)"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Mandi Source</label>
                  <input
                    type="text"
                    required
                    value={formData.mandiSource}
                    onChange={e => setFormData({ ...formData, mandiSource: e.target.value })}
                    placeholder="e.g. Nuzvid Orchards, AP"
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Variety Spec</label>
                  <input
                    type="text"
                    value={formData.varietySpec}
                    onChange={e => setFormData({ ...formData, varietySpec: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Weight (kg)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.procuredWeightKg}
                    onChange={e => setFormData({ ...formData, procuredWeightKg: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Rate (₹/kg)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.ratePerKg}
                    onChange={e => setFormData({ ...formData, ratePerKg: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Vendor Name</label>
                  <input
                    type="text"
                    required
                    value={formData.vendorName}
                    onChange={e => setFormData({ ...formData, vendorName: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Quality Score</label>
                  <input
                    type="text"
                    value={formData.firmnessAcidityScore}
                    onChange={e => setFormData({ ...formData, firmnessAcidityScore: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Vendor Phone</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile"
                    value={formData.vendorPhone}
                    onChange={e => setFormData({ ...formData, vendorPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Purchase Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Dec 25, 2026"
                    value={formData.purchaseDate}
                    onChange={e => setFormData({ ...formData, purchaseDate: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingItem(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Inflow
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
            <h3 className="font-bold text-base text-gray-900">Delete Commodity</h3>
            <p className="text-gray-600">Remove procurement entry <span className="font-bold text-gray-900">{procurements.find(p => p.id === deleteItemId)?.cropName}</span>?</p>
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
