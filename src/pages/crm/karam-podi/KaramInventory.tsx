import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Package, Printer, QrCode, Search, Plus, Edit3, Trash2, X, Save, 
  AlertTriangle, CheckCircle2, ArrowRight, DollarSign, Filter
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface PodiSku {
  id: string;
  podiName: string;
  packSize: '100g Pouch' | '250g Zipper Foil' | '500g Jar' | '1kg Food-Grade Bucket';
  stockUnits: number;
  minThreshold: number;
  mrp: number;
  wholesaleRate: number;
  barcode: string;
  shelfLifeMonths: number;
}

export const KaramInventory: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPack, setFilterPack] = useState<string>('All');
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingSku, setEditingSku] = useState<PodiSku | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [skus, setSkus] = useSyncedCrmState<PodiSku>('karam-podi-crm', 'inventory', [
    { id: 'sku-1', podiName: 'Kandi Podi (Gunpowder)', packSize: '100g Pouch', stockUnits: 450, minThreshold: 100, mrp: 85, wholesaleRate: 58, barcode: '890601248011', shelfLifeMonths: 9 },
    { id: 'sku-2', podiName: 'Kandi Podi (Gunpowder)', packSize: '250g Zipper Foil', stockUnits: 320, minThreshold: 80, mrp: 195, wholesaleRate: 135, barcode: '890601248012', shelfLifeMonths: 9 },
    { id: 'sku-3', podiName: 'Kandi Podi (Gunpowder)', packSize: '1kg Food-Grade Bucket', stockUnits: 45, minThreshold: 15, mrp: 680, wholesaleRate: 490, barcode: '890601248013', shelfLifeMonths: 9 },
    { id: 'sku-4', podiName: 'Vellulli (Garlic) Karam', packSize: '100g Pouch', stockUnits: 380, minThreshold: 80, mrp: 95, wholesaleRate: 65, barcode: '890601248021', shelfLifeMonths: 9 },
    { id: 'sku-5', podiName: 'Vellulli (Garlic) Karam', packSize: '250g Zipper Foil', stockUnits: 210, minThreshold: 60, mrp: 215, wholesaleRate: 150, barcode: '890601248022', shelfLifeMonths: 9 },
    { id: 'sku-6', podiName: 'Idli / Dosa Karam Podi', packSize: '250g Zipper Foil', stockUnits: 410, minThreshold: 100, mrp: 180, wholesaleRate: 125, barcode: '890601248031', shelfLifeMonths: 9 },
    { id: 'sku-7', podiName: 'Karivepaku (Curry Leaf) Podi', packSize: '100g Pouch', stockUnits: 190, minThreshold: 50, mrp: 95, wholesaleRate: 65, barcode: '890601248041', shelfLifeMonths: 9 },
    { id: 'sku-8', podiName: 'Nalla Karam Podi (Black Sesame)', packSize: '100g Pouch', stockUnits: 65, minThreshold: 75, mrp: 110, wholesaleRate: 75, barcode: '890601248051', shelfLifeMonths: 9 },
  ]);

  const [formData, setFormData] = useState<Omit<PodiSku, 'id'>>({
    podiName: '',
    packSize: '100g Pouch',
    stockUnits: 100,
    minThreshold: 50,
    mrp: 90,
    wholesaleRate: 60,
    barcode: '890601248' + Math.floor(100 + Math.random() * 900),
    shelfLifeMonths: 9,
  });

  const openAddModal = () => {
    setEditingSku(null);
    setFormData({
      podiName: '',
      packSize: '100g Pouch',
      stockUnits: 100,
      minThreshold: 50,
      mrp: 90,
      wholesaleRate: 60,
      barcode: '890601248' + Math.floor(100 + Math.random() * 900),
      shelfLifeMonths: 9,
    });
    setModalMode('add');
  };

  const openEditModal = (sku: PodiSku) => {
    setEditingSku(sku);
    setFormData({
      podiName: sku.podiName,
      packSize: sku.packSize,
      stockUnits: sku.stockUnits,
      minThreshold: sku.minThreshold,
      mrp: sku.mrp,
      wholesaleRate: sku.wholesaleRate,
      barcode: sku.barcode,
      shelfLifeMonths: sku.shelfLifeMonths,
    });
    setModalMode('edit');
  };

  const handleStockDelta = (id: string, delta: number) => {
    setSkus((prev) =>
      prev.map((sku) => {
        if (sku.id === id) {
          return { ...sku, stockUnits: Math.max(0, sku.stockUnits + delta) };
        }
        return sku;
      })
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.podiName.trim()) return;

    if (modalMode === 'add') {
      const newSku: PodiSku = {
        id: `sku-${Date.now()}`,
        ...formData,
      };
      setSkus((prev) => [newSku, ...prev]);
      onNotify?.(`Added SKU "${formData.podiName} (${formData.packSize})" to inventory!`);
    } else if (modalMode === 'edit' && editingSku) {
      setSkus((prev) =>
        prev.map((s) => (s.id === editingSku.id ? { ...s, ...formData } : s))
      );
      onNotify?.(`Updated SKU "${formData.podiName}" details!`);
    }

    setModalMode(null);
    setEditingSku(null);
  };

  const handleDelete = (id: string) => {
    const sku = skus.find((s) => s.id === id);
    setSkus((prev) => prev.filter((s) => s.id !== id));
    setDeleteId(null);
    onNotify?.(`Removed "${sku?.podiName} (${sku?.packSize})" from inventory.`);
  };

  const totalFinishedPouches = skus.reduce((sum, s) => sum + s.stockUnits, 0);
  const totalStockRetailValue = skus.reduce((sum, s) => sum + (s.stockUnits * s.mrp), 0);

  const filtered = skus.filter(s => {
    const matchesSearch = s.podiName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.packSize.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.barcode.includes(searchTerm);
    const matchesPack = filterPack === 'All' || s.packSize === filterPack;
    return matchesSearch && matchesPack;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Finished Goods Warehouse</span>
            <h2 className="text-xl font-extrabold text-[#1E1B4B]">Inventory Management</h2>
            <p className="text-xs text-[#64748B]">Grammage stock counting (100g, 250g, 500g, 1kg), thermal barcode stickers & SKU management</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Podi SKU</span>
          </button>
          <button 
            type="button"
            onClick={() => { window.print(); onNotify?.("Thermal Barcode Label Roll Printed with FSSAI License & Expiry!"); }}
            className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-[#5B21B6] border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Labels</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs text-gray-500 font-bold uppercase">Total Packaged Pouches</div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-1">{totalFinishedPouches.toLocaleString()} <span className="text-xs font-normal text-gray-500">units</span></div>
          <div className="text-[11px] text-purple-700 font-semibold mt-0.5">Across {skus.length} active SKUs</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs text-gray-500 font-bold uppercase">Warehouse Valuation</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">₹{totalStockRetailValue.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 font-semibold">Retail MRP inventory worth</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs text-gray-500 font-bold uppercase">Shelf Life Guarantee</div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-1">9 Months</div>
          <div className="text-[11px] text-gray-500 mt-0.5">Nitrogen-flushed aroma lock</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs text-gray-500 font-bold uppercase">Reorder Alerts</div>
          <div className="text-2xl font-black text-amber-700 mt-1">
            {skus.filter(s => s.stockUnits < s.minThreshold).length} SKUs
          </div>
          <div className="text-[11px] text-amber-700 font-semibold mt-0.5">Below buffer threshold</div>
        </div>
      </div>

      {/* Pack Size Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {['All', '100g Pouch', '250g Zipper Foil', '500g Jar', '1kg Food-Grade Bucket'].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setFilterPack(p)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterPack === p
                ? 'bg-[#5B21B6] text-white shadow-xs'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* SKUs Table */}
      <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-3 border-b border-gray-100">
          <h3 className="text-sm font-extrabold text-[#1E1B4B] uppercase tracking-wide">
            Master SKU Catalog ({filtered.length} SKUs)
          </h3>

          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input 
              type="text" 
              placeholder="Search podi flavor, pack size, barcode..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#5B21B6] w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#475569] font-bold border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3 px-4">Podi Flavor & Variety</th>
                <th className="py-3 px-4">Grammage Pack Size</th>
                <th className="py-3 px-4 text-center">In-Stock Units</th>
                <th className="py-3 px-4">Adjust (+ / -)</th>
                <th className="py-3 px-4 text-right">Retail MRP</th>
                <th className="py-3 px-4 text-right">Wholesale Rate</th>
                <th className="py-3 px-4">Barcode / EAN-13</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(s => {
                const isLow = s.stockUnits < s.minThreshold;
                return (
                  <tr key={s.id} className="hover:bg-slate-50/60 transition-all">
                    <td className="py-3.5 px-4 font-bold text-[#1E1B4B]">{s.podiName}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-900 border border-purple-100">
                        {s.packSize}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-black text-[#5B21B6] text-sm tabular-nums">
                      {s.stockUnits} <span className="text-xs font-normal text-gray-400">units</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => handleStockDelta(s.id, -10)}
                          className="px-1.5 py-0.5 rounded bg-white hover:bg-gray-200 text-gray-700 font-bold text-[10px] shadow-2xs"
                          title="Reduce 10"
                        >
                          -10
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStockDelta(s.id, 10)}
                          className="px-1.5 py-0.5 rounded bg-white hover:bg-purple-100 text-[#5B21B6] font-bold text-[10px] shadow-2xs"
                          title="Add 10"
                        >
                          +10
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#1E1B4B]">₹{s.mrp}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#5B21B6]">₹{s.wholesaleRate}</td>
                    <td className="py-3.5 px-4 font-mono text-gray-500 text-[10px]">{s.barcode}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-full ${
                        isLow ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        {isLow ? 'Low Stock' : 'Optimal'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(s)}
                          className="p-1 rounded-lg text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 transition cursor-pointer"
                          title="Edit SKU"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(s.id)}
                          className="p-1 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                          title="Delete SKU"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </PaginatedTable>
        </div>
      </div>

      {/* Add / Edit SKU Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-[#1E1B4B]">
                {modalMode === 'add' ? 'Add New Podi SKU' : 'Edit Podi SKU'}
              </h3>
              <button 
                type="button" 
                onClick={() => setModalMode(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Podi Flavor / Variety</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Kandi Podi, Vellulli Karam"
                  value={formData.podiName} 
                  onChange={(e) => setFormData({ ...formData, podiName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Grammage Pack Size</label>
                  <select
                    value={formData.packSize}
                    onChange={(e) => setFormData({ ...formData, packSize: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  >
                    <option value="100g Pouch">100g Pouch</option>
                    <option value="250g Zipper Foil">250g Zipper Foil</option>
                    <option value="500g Jar">500g Jar</option>
                    <option value="1kg Food-Grade Bucket">1kg Food-Grade Bucket</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Current Stock (Units)</label>
                  <input 
                    type="number" 
                    required
                    value={formData.stockUnits} 
                    onChange={(e) => setFormData({ ...formData, stockUnits: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Retail MRP (₹)</label>
                  <input 
                    type="number" 
                    required
                    value={formData.mrp} 
                    onChange={(e) => setFormData({ ...formData, mrp: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">B2B Wholesale (₹)</label>
                  <input 
                    type="number" 
                    required
                    value={formData.wholesaleRate} 
                    onChange={(e) => setFormData({ ...formData, wholesaleRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Min Buffer Threshold</label>
                  <input 
                    type="number" 
                    required
                    value={formData.minThreshold} 
                    onChange={(e) => setFormData({ ...formData, minThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Barcode / EAN-13</label>
                  <input 
                    type="text" 
                    value={formData.barcode} 
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="flex-1 py-2 text-xs font-bold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold text-white bg-[#5B21B6] rounded-xl hover:bg-[#4C1D95] transition flex items-center justify-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{modalMode === 'add' ? 'Save SKU' : 'Update SKU'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <h3 className="font-extrabold text-base text-[#1E1B4B]">Confirm Removal</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this SKU from your finished podi inventory?
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2 text-xs font-bold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteId)}
                className="flex-1 py-2 text-xs font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition"
              >
                Yes, Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
