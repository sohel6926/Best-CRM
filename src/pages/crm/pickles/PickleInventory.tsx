import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Package, Printer, Search, Plus, Edit3, Trash2, X, Save, 
  AlertTriangle, CheckCircle2, DollarSign, ShieldCheck, QrCode
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { StockMovementModal } from '../../../components/StockMovementModal';

interface PickleSku {
  id: string;
  name: string;
  containerType: '300g Hex Glass Jar' | '500g Glass Jar' | '1kg Food-Grade PET Jar' | '5kg Catering Bucket';
  stockJars: number;
  minThreshold: number;
  retailMrp: number;
  wholesaleRate: number;
  inductionSealTested: boolean;
  barcode: string;
}

export const PickleInventory: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterContainer, setFilterContainer] = useState<string>('All');
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [editingSku, setEditingSku] = useState<PickleSku | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [inventory, setInventory] = useSyncedCrmState<PickleSku>('pickles-sales-crm', 'inventory', [
    { id: 'sku-1', name: 'Grandmother Mango Avakaya', containerType: '500g Glass Jar', stockJars: 380, minThreshold: 80, retailMrp: 295, wholesaleRate: 210, inductionSealTested: true, barcode: '890702144011' },
    { id: 'sku-2', name: 'Grandmother Mango Avakaya', containerType: '1kg Food-Grade PET Jar', stockJars: 240, minThreshold: 50, retailMrp: 540, wholesaleRate: 395, inductionSealTested: true, barcode: '890702144012' },
    { id: 'sku-3', name: 'Sour Gongura Pachadi (Pure Sesame Oil)', containerType: '300g Hex Glass Jar', stockJars: 190, minThreshold: 50, retailMrp: 185, wholesaleRate: 130, inductionSealTested: true, barcode: '890702144021' },
    { id: 'sku-4', name: 'Sour Gongura Pachadi (Pure Sesame Oil)', containerType: '500g Glass Jar', stockJars: 310, minThreshold: 70, retailMrp: 280, wholesaleRate: 195, inductionSealTested: true, barcode: '890702144022' },
    { id: 'sku-5', name: 'Boneless Chicken Pickle (Zero Water Fried)', containerType: '500g Glass Jar', stockJars: 160, minThreshold: 60, retailMrp: 550, wholesaleRate: 420, inductionSealTested: true, barcode: '890702144031' },
    { id: 'sku-6', name: 'Royal Prawn Pickle (Jumbo Tiger Prawns)', containerType: '500g Glass Jar', stockJars: 85, minThreshold: 40, retailMrp: 680, wholesaleRate: 510, inductionSealTested: true, barcode: '890702144041' },
    { id: 'sku-7', name: 'Country Garlic (Vellulli) Pickle', containerType: '300g Hex Glass Jar', stockJars: 220, minThreshold: 60, retailMrp: 210, wholesaleRate: 145, inductionSealTested: true, barcode: '890702144051' },
    { id: 'sku-8', name: 'Usirikaya (Whole Amla) Achar', containerType: '500g Glass Jar', stockJars: 45, minThreshold: 60, retailMrp: 260, wholesaleRate: 185, inductionSealTested: true, barcode: '890702144061' },
  ]);

  const [formData, setFormData] = useState<Omit<PickleSku, 'id'>>({
    name: '',
    containerType: '500g Glass Jar',
    stockJars: 100,
    minThreshold: 50,
    retailMrp: 295,
    wholesaleRate: 210,
    inductionSealTested: true,
    barcode: '890702144' + Math.floor(100 + Math.random() * 900),
  });

  const openAddModal = () => {
    setEditingSku(null);
    setFormData({
      name: '',
      containerType: '500g Glass Jar',
      stockJars: 100,
      minThreshold: 50,
      retailMrp: 295,
      wholesaleRate: 210,
      inductionSealTested: true,
      barcode: '890702144' + Math.floor(100 + Math.random() * 900),
    });
    setModalMode('add');
  };

  const openEditModal = (sku: PickleSku) => {
    setEditingSku(sku);
    setFormData({
      name: sku.name,
      containerType: sku.containerType,
      stockJars: sku.stockJars,
      minThreshold: sku.minThreshold,
      retailMrp: sku.retailMrp,
      wholesaleRate: sku.wholesaleRate,
      inductionSealTested: sku.inductionSealTested,
      barcode: sku.barcode,
    });
    setModalMode('edit');
  };

  const handleStockDelta = (id: string, delta: number) => {
    setInventory((prev) =>
      prev.map((sku) => {
        if (sku.id === id) {
          return { ...sku, stockJars: Math.max(0, sku.stockJars + delta) };
        }
        return sku;
      })
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (modalMode === 'add') {
      const newSku: PickleSku = {
        id: `sku-${Date.now()}`,
        ...formData,
      };
      setInventory((prev) => [newSku, ...prev]);
      onNotify?.(`Added "${formData.name} (${formData.containerType})" to inventory!`);
    } else if (modalMode === 'edit' && editingSku) {
      setInventory((prev) =>
        prev.map((s) => (s.id === editingSku.id ? { ...s, ...formData } : s))
      );
      onNotify?.(`Updated "${formData.name}" inventory details!`);
    }

    setModalMode(null);
    setEditingSku(null);
  };

  const handleDelete = (id: string) => {
    const sku = inventory.find((s) => s.id === id);
    setInventory((prev) => prev.filter((s) => s.id !== id));
    setDeleteId(null);
    onNotify?.(`Removed "${sku?.name} (${sku?.containerType})" from inventory.`);
  };

  const totalJarsCount = inventory.reduce((sum, i) => sum + i.stockJars, 0);
  const totalStockMrpValue = inventory.reduce((sum, i) => sum + (i.stockJars * i.retailMrp), 0);

  const filtered = inventory.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.containerType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.barcode.includes(searchTerm);
    const matchesContainer = filterContainer === 'All' || i.containerType === filterContainer;
    return matchesSearch && matchesContainer;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <StockMovementModal
        open={showMovementModal}
        onClose={() => setShowMovementModal(false)}
        items={inventory.map((i) => ({
          id: i.id,
          name: `${i.name} (${i.containerType})`,
          currentStock: i.stockJars,
          unit: 'Jars',
          folder: i.containerType,
        }))}
        onStockUpdated={(itemId, newStock) => {
          setInventory((prev) =>
            prev.map((sku) => (sku.id === itemId ? { ...sku, stockJars: newStock } : sku))
          );
        }}
        onNotify={onNotify}
      />
      <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Bottling Warehouse & QA</span>
            <h2 className="text-xl font-extrabold text-[#1E1B4B]">Inventory Management</h2>
            <p className="text-xs text-[#64748B]">Track 300g glass jars, 500g dining jars, 1kg PET containers, induction seals & stock thresholds</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMovementModal(true)}
            className="px-3.5 py-2 bg-white hover:bg-purple-50 text-[#5B21B6] border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <span>Stock In / Issue / Waste</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Pickle SKU</span>
          </button>
          <button 
            type="button"
            onClick={() => { window.print(); onNotify?.("Thermal Barcode Labels printed with Induction Seal Certification!"); }}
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
          <div className="text-xs text-gray-500 font-bold uppercase">Bottled Jars in Stock</div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-1">{totalJarsCount.toLocaleString()} <span className="text-xs font-normal text-gray-500">jars</span></div>
          <div className="text-[11px] text-purple-700 font-semibold mt-0.5">Across {inventory.length} active SKUs</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs text-gray-500 font-bold uppercase">Warehouse Valuation</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">₹{totalStockMrpValue.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 font-semibold">Retail MRP stock valuation</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs text-gray-500 font-bold uppercase">Induction Foil Seal Pass</div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-1">100% Tested</div>
          <div className="text-[11px] text-emerald-600 font-semibold">Zero courier leakage risk</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="text-xs text-gray-500 font-bold uppercase">Low Stock Alerts</div>
          <div className="text-2xl font-black text-amber-700 mt-1">
            {inventory.filter(i => i.stockJars < i.minThreshold).length} SKUs
          </div>
          <div className="text-[11px] text-amber-700 font-semibold mt-0.5">Below buffer threshold</div>
        </div>
      </div>

      {/* Container Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {['All', '300g Hex Glass Jar', '500g Glass Jar', '1kg Food-Grade PET Jar', '5kg Catering Bucket'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilterContainer(c)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterContainer === c
                ? 'bg-[#5B21B6] text-white shadow-xs'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* SKUs Table */}
      <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-3 border-b border-gray-100">
          <h3 className="text-sm font-extrabold text-[#1E1B4B] uppercase tracking-wide">
            Bottled Inventory Catalog ({filtered.length} SKUs)
          </h3>

          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input 
              type="text" 
              placeholder="Search pickle variety, jar format, barcode..."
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
                <th className="py-3 px-4">Pickle Variety</th>
                <th className="py-3 px-4">Bottle Format</th>
                <th className="py-3 px-4 text-center">In-Stock Jars</th>
                <th className="py-3 px-4">Adjust (+ / -)</th>
                <th className="py-3 px-4 text-right">Retail MRP</th>
                <th className="py-3 px-4 text-right">Wholesale Rate</th>
                <th className="py-3 px-4 text-center">Induction Seal</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(i => {
                const isLow = i.stockJars < i.minThreshold;
                return (
                  <tr key={i.id} className="hover:bg-slate-50/60 transition-all">
                    <td className="py-3.5 px-4 font-bold text-[#1E1B4B]">
                      <div>{i.name}</div>
                      <div className="text-[10px] text-gray-400 font-mono">Barcode: {i.barcode}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-900 border border-purple-100">
                        {i.containerType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-black text-[#5B21B6] text-sm tabular-nums">
                      {i.stockJars} jars
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => handleStockDelta(i.id, -10)}
                          className="px-1.5 py-0.5 rounded bg-white hover:bg-gray-200 text-gray-700 font-bold text-[10px] shadow-2xs"
                          title="Reduce 10"
                        >
                          -10
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStockDelta(i.id, 10)}
                          className="px-1.5 py-0.5 rounded bg-white hover:bg-purple-100 text-[#5B21B6] font-bold text-[10px] shadow-2xs"
                          title="Add 10"
                        >
                          +10
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#1E1B4B]">₹{i.retailMrp}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#5B21B6]">₹{i.wholesaleRate}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <ShieldCheck className="w-3 h-3" /> Sealed
                      </span>
                    </td>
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
                          onClick={() => openEditModal(i)}
                          className="p-1 rounded-lg text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 transition cursor-pointer"
                          title="Edit SKU"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(i.id)}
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

      {/* Add / Edit Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-[#1E1B4B]">
                {modalMode === 'add' ? 'Add Pickle SKU' : 'Edit Pickle SKU'}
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
                <label className="block text-xs font-bold text-gray-700 mb-1">Pickle Variety Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Grandmother Mango Avakaya"
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Container Format</label>
                  <select
                    value={formData.containerType}
                    onChange={(e) => setFormData({ ...formData, containerType: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  >
                    <option value="300g Hex Glass Jar">300g Hex Glass Jar</option>
                    <option value="500g Glass Jar">500g Glass Jar</option>
                    <option value="1kg Food-Grade PET Jar">1kg Food-Grade PET Jar</option>
                    <option value="5kg Catering Bucket">5kg Catering Bucket</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">In-Stock Jars</label>
                  <input 
                    type="number" 
                    required
                    value={formData.stockJars} 
                    onChange={(e) => setFormData({ ...formData, stockJars: Number(e.target.value) })}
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
                    value={formData.retailMrp} 
                    onChange={(e) => setFormData({ ...formData, retailMrp: Number(e.target.value) })}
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
              Are you sure you want to remove this SKU from your bottled pickle inventory?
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
