import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Package, ShoppingCart, Plus, Edit3, Trash2, X, Save, 
  CheckCircle2, AlertTriangle, ArrowUpDown, Filter
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { StockMovementModal } from '../../../components/StockMovementModal';

interface InventoryItem {
  id: string;
  itemName: string;
  category: 'Grains & Atta' | 'Dairy & Paneer' | 'Oils & Ghee' | 'Packaging & Containers';
  currentStock: number;
  unit: string;
  bufferThreshold: number;
  supplierName: string;
  leadTime: string;
  status: 'In Stock' | 'Low Stock' | 'Critical Reorder';
}

export const LunchInventory: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [items, setItems] = useSyncedCrmState<InventoryItem>('lunch-box-crm', 'inventory', [
    {
      id: 'INV-101',
      itemName: 'MP Sharbati Whole Wheat Atta',
      category: 'Grains & Atta',
      currentStock: 180,
      unit: 'Kg',
      bufferThreshold: 80,
      supplierName: 'Sri Balaji Mandi Wholesalers, Begum Bazar',
      leadTime: '1 Day',
      status: 'In Stock',
    },
    {
      id: 'INV-102',
      itemName: 'Kurnool Sona Masoori Raw Rice (Aged)',
      category: 'Grains & Atta',
      currentStock: 240,
      unit: 'Kg',
      bufferThreshold: 100,
      supplierName: 'Kurnool Rice Mills Depot',
      leadTime: '2 Days',
      status: 'In Stock',
    },
    {
      id: 'INV-103',
      itemName: 'Fresh Malai Paneer Blocks',
      category: 'Dairy & Paneer',
      currentStock: 14,
      unit: 'Kg',
      bufferThreshold: 20,
      supplierName: 'Heritage Dairy Fresh Hub',
      leadTime: 'Daily 05:00 AM',
      status: 'Low Stock',
    },
    {
      id: 'INV-104',
      itemName: 'Cold Pressed Sunflower Oil',
      category: 'Oils & Ghee',
      currentStock: 65,
      unit: 'Liters',
      bufferThreshold: 30,
      supplierName: 'Tenali Natural Oils Depot',
      leadTime: '1 Day',
      status: 'In Stock',
    },
    {
      id: 'INV-105',
      itemName: 'Eco Sugarcane Bagasse 5-CP Meal Trays',
      category: 'Packaging & Containers',
      currentStock: 450,
      unit: 'Pieces',
      bufferThreshold: 500,
      supplierName: 'EcoPack India Ltd, Cherlapally',
      leadTime: '3 Days',
      status: 'Low Stock',
    },
    {
      id: 'INV-106',
      itemName: 'Leak-Proof Gravy Bowls (150ml PP Grade)',
      category: 'Packaging & Containers',
      currentStock: 850,
      unit: 'Pieces',
      bufferThreshold: 400,
      supplierName: 'Universal Packaging Hub',
      leadTime: '2 Days',
      status: 'In Stock',
    },
  ]);

  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<InventoryItem, 'id' | 'status'>>({
    itemName: '',
    category: 'Grains & Atta',
    currentStock: 50,
    unit: 'Kg',
    bufferThreshold: 20,
    supplierName: '',
    leadTime: '1 Day',
  });

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      itemName: '',
      category: 'Grains & Atta',
      currentStock: 50,
      unit: 'Kg',
      bufferThreshold: 20,
      supplierName: '',
      leadTime: '1 Day',
    });
    setModalMode('add');
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      itemName: item.itemName,
      category: item.category,
      currentStock: item.currentStock,
      unit: item.unit,
      bufferThreshold: item.bufferThreshold,
      supplierName: item.supplierName,
      leadTime: item.leadTime,
    });
    setModalMode('edit');
  };

  const handleStockDelta = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(0, item.currentStock + delta);
          let newStatus: 'In Stock' | 'Low Stock' | 'Critical Reorder' = 'In Stock';
          if (newQty === 0) newStatus = 'Critical Reorder';
          else if (newQty < item.bufferThreshold) newStatus = 'Low Stock';
          return { ...item, currentStock: newQty, status: newStatus };
        }
        return item;
      })
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.itemName.trim()) return;

    let status: 'In Stock' | 'Low Stock' | 'Critical Reorder' = 'In Stock';
    if (formData.currentStock === 0) status = 'Critical Reorder';
    else if (formData.currentStock < formData.bufferThreshold) status = 'Low Stock';

    if (modalMode === 'add') {
      const newItem: InventoryItem = {
        id: `INV-${Date.now().toString().slice(-3)}`,
        ...formData,
        status,
      };
      setItems((prev) => [newItem, ...prev]);
      onNotify?.(`Added "${formData.itemName}" to inventory!`);
    } else if (modalMode === 'edit' && editingItem) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === editingItem.id ? { ...it, ...formData, status } : it
        )
      );
      onNotify?.(`Updated "${formData.itemName}" inventory details!`);
    }

    setModalMode(null);
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    const item = items.find((i) => i.id === id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    setDeleteId(null);
    onNotify?.(`Removed "${item?.itemName || 'Item'}" from inventory.`);
  };

  const filteredItems = items.filter(
    (item) => filterCategory === 'All' || item.category === filterCategory
  );

  const [showMovementModal, setShowMovementModal] = useState(false);
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <StockMovementModal
        open={showMovementModal}
        onClose={() => setShowMovementModal(false)}
        items={items.map((i) => ({
          id: i.id,
          name: i.itemName,
          currentStock: i.currentStock,
          unit: i.unit,
          folder: i.category,
        }))}
        onStockUpdated={(itemId, newStock) => {
          setItems((prev) =>
            prev.map((item) => {
              if (item.id !== itemId) return item;
              let newStatus: 'In Stock' | 'Low Stock' | 'Critical Reorder' = 'In Stock';
              if (newStock === 0) newStatus = 'Critical Reorder';
              else if (newStock < item.bufferThreshold) newStatus = 'Low Stock';
              return { ...item, currentStock: newStock, status: newStatus };
            })
          );
        }}
        onNotify={onNotify}
      />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Kitchen Pantry & Packaging Depot</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Inventory Management</h2>
          <p className="text-xs text-[#64748B]">
            Atta, rice, dairy, cold pressed oils & eco sugarcane meal tray stocks with complete Add, Edit & Remove control.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMovementModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-purple-50 text-[#5B21B6] border border-purple-200 text-xs font-bold transition cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>Stock In / Issue / Waste</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Stock Item</span>
          </button>
          <button
            type="button"
            onClick={() => onNotify?.('Draft purchase order dispatched to Heritage Dairy & EcoPack!')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#5B21B6] border border-purple-200 text-xs font-bold transition cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>Generate Mandi PO</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Pantry Stock Value</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">₹1,42,800</p>
          <span className="text-[11px] text-gray-500">7-Day Kitchen Runway</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Bagasse Meal Trays</span>
          <p className="text-2xl font-black text-amber-600 mt-1">450 Trays</p>
          <span className="text-[11px] text-amber-700 font-medium">Reorder required by Friday</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Dairy Standing Order</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">Daily 05:00 AM</p>
          <span className="text-[11px] text-gray-500">Fresh morning procurement</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Low Stock Alerts</span>
          <p className="text-2xl font-black text-red-600 mt-1">
            {items.filter(i => i.status !== 'In Stock').length} Items
          </p>
          <span className="text-[11px] text-red-700 font-medium">Attention needed</span>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {['All', 'Grains & Atta', 'Dairy & Paneer', 'Oils & Ghee', 'Packaging & Containers'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterCategory === cat
                ? 'bg-[#5B21B6] text-white shadow-xs'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-[#1E1B4B]">Stock Buffer & Reorder Management</h3>
          <span className="text-xs text-gray-500">Begum Bazar & Cherlapally Hubs</span>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Item Description</th>
                <th className="p-3 font-bold">Category</th>
                <th className="p-3 font-bold text-right">In-Stock</th>
                <th className="p-3 font-bold text-right">Buffer</th>
                <th className="p-3 font-bold">Adjust (+ / -)</th>
                <th className="p-3 font-bold">Supplier</th>
                <th className="p-3 font-bold">Lead Time</th>
                <th className="p-3 font-bold text-center">Status</th>
                <th className="p-3 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredItems.map((it) => (
                <tr key={it.id} className="hover:bg-slate-50/60 transition">
                  <td className="p-3 font-bold text-[#1E1B4B]">{it.itemName}</td>
                  <td className="p-3 text-gray-600">{it.category}</td>
                  <td className="p-3 text-right font-extrabold text-[#5B21B6] tabular-nums">
                    {it.currentStock} {it.unit}
                  </td>
                  <td className="p-3 text-right text-gray-600 tabular-nums">
                    {it.bufferThreshold} {it.unit}
                  </td>
                  <td className="p-3">
                    <div className="inline-flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => handleStockDelta(it.id, -10)}
                        className="px-1.5 py-0.5 rounded bg-white hover:bg-gray-200 text-gray-700 font-bold text-[10px] shadow-2xs"
                        title="Reduce 10"
                      >
                        -10
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStockDelta(it.id, 10)}
                        className="px-1.5 py-0.5 rounded bg-white hover:bg-purple-100 text-[#5B21B6] font-bold text-[10px] shadow-2xs"
                        title="Add 10"
                      >
                        +10
                      </button>
                    </div>
                  </td>
                  <td className="p-3 text-gray-700 font-medium">{it.supplierName}</td>
                  <td className="p-3 text-gray-500">{it.leadTime}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      it.status === 'In Stock' ? 'bg-emerald-100 text-emerald-800' :
                      it.status === 'Low Stock' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {it.status}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(it)}
                        className="p-1 rounded-lg text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 transition cursor-pointer"
                        title="Edit Item"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(it.id)}
                        className="p-1 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                        title="Delete Item"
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

      {/* Add / Edit Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-[#1E1B4B]">
                {modalMode === 'add' ? 'Add Inventory Item' : 'Edit Inventory Item'}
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
                <label className="block text-xs font-bold text-gray-700 mb-1">Item Description</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Basmati Rice, Atta, Meal Trays"
                  value={formData.itemName} 
                  onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  >
                    <option value="Grains & Atta">Grains & Atta</option>
                    <option value="Dairy & Paneer">Dairy & Paneer</option>
                    <option value="Oils & Ghee">Oils & Ghee</option>
                    <option value="Packaging & Containers">Packaging & Containers</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Unit</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Kg, Liters, Pieces"
                    value={formData.unit} 
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Current Stock</label>
                  <input 
                    type="number" 
                    required
                    value={formData.currentStock} 
                    onChange={(e) => setFormData({ ...formData, currentStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Buffer Threshold</label>
                  <input 
                    type="number" 
                    required
                    value={formData.bufferThreshold} 
                    onChange={(e) => setFormData({ ...formData, bufferThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Supplier Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Sri Balaji Mandi Wholesalers"
                  value={formData.supplierName} 
                  onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Lead Time</label>
                <input 
                  type="text" 
                  placeholder="e.g. 1 Day, Daily 05:00 AM"
                  value={formData.leadTime} 
                  onChange={(e) => setFormData({ ...formData, leadTime: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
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
                  <span>{modalMode === 'add' ? 'Save Item' : 'Update Item'}</span>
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
              Are you sure you want to remove this item from your lunch box inventory stock?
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
