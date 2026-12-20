import React, { useState } from 'react';
import { 
  Package, AlertTriangle, CheckCircle2, Plus, 
  Search, RefreshCw, ShoppingCart, ArrowRight, Edit3, Trash2
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { StockMovementModal } from '../../../components/StockMovementModal';

interface InventoryItem {
  id: string;
  name: string;
  category: 'Linen & Bedding' | 'Guest Toiletries' | 'Minibar F&B' | 'Room Stationery & Tea Kit';
  inStock: number;
  minThreshold: number;
  unit: string;
  unitCost: number;
  supplier: string;
  status: 'In Stock' | 'Low Stock Alert';
}

const INITIAL_HOTEL_ITEMS: InventoryItem[] = [
  { id: 'inv-1', name: 'Egyptian Cotton King Bedsheets (300 TC)', category: 'Linen & Bedding', inStock: 140, minThreshold: 60, unit: 'pcs', unitCost: 850, supplier: 'Bombay Dyeing Hotel Supplies', status: 'In Stock' },
  { id: 'inv-2', name: 'Plush White Bath Towels (650 GSM)', category: 'Linen & Bedding', inStock: 180, minThreshold: 80, unit: 'pcs', unitCost: 450, supplier: 'Bombay Dyeing Hotel Supplies', status: 'In Stock' },
  { id: 'inv-3', name: 'Herbal Shampoo & Body Wash Bottles (50ml)', category: 'Guest Toiletries', inStock: 35, minThreshold: 50, unit: 'bottles', unitCost: 35, supplier: 'Kama Luxury Amenities', status: 'Low Stock Alert' },
  { id: 'inv-4', name: 'Dental Kit (Bamboo Toothbrush + Toothpaste)', category: 'Guest Toiletries', inStock: 120, minThreshold: 40, unit: 'kits', unitCost: 22, supplier: 'Kama Luxury Amenities', status: 'In Stock' },
  { id: 'inv-5', name: 'Assorted Roasted Cashews & Almonds (50g)', category: 'Minibar F&B', inStock: 22, minThreshold: 30, unit: 'jars', unitCost: 95, supplier: 'Haldiram Gourmet', status: 'Low Stock Alert' },
  { id: 'inv-6', name: 'Twinings English Breakfast Tea & Coffee Sachets', category: 'Room Stationery & Tea Kit', inStock: 450, minThreshold: 100, unit: 'pouches', unitCost: 12, supplier: 'Nestle Professional', status: 'In Stock' },
];

export const HotelInventory: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [items, setItems] = useSyncedCrmState<InventoryItem>(
    'hotel-crm',
    'inventory',
    INITIAL_HOTEL_ITEMS
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const [formItem, setFormItem] = useState({
    name: '',
    category: 'Linen & Bedding' as InventoryItem['category'],
    inStock: 50,
    minThreshold: 20,
    unit: 'pcs',
    unitCost: 150,
    supplier: '',
  });

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formItem.name.trim()) return;

    const status: InventoryItem['status'] = formItem.inStock <= formItem.minThreshold ? 'Low Stock Alert' : 'In Stock';
    const newItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      name: formItem.name,
      category: formItem.category,
      inStock: Number(formItem.inStock),
      minThreshold: Number(formItem.minThreshold),
      unit: formItem.unit,
      unitCost: Number(formItem.unitCost),
      supplier: formItem.supplier || 'Hotel Supplies Vendor',
      status,
    };

    setItems(prev => [newItem, ...prev]);
    setShowAddModal(false);
    setFormItem({
      name: '',
      category: 'Linen & Bedding',
      inStock: 50,
      minThreshold: 20,
      unit: 'pcs',
      unitCost: 150,
      supplier: '',
    });
    onNotify?.(`"${newItem.name}" added to hotel stock inventory!`);
  };

  const handleUpdateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const status: InventoryItem['status'] = editingItem.inStock <= editingItem.minThreshold ? 'Low Stock Alert' : 'In Stock';
    setItems(prev => prev.map(item => item.id === editingItem.id ? { ...editingItem, status } : item));
    onNotify?.(`"${editingItem.name}" updated successfully!`);
    setEditingItem(null);
  };

  const handleDeleteItem = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove "${name}" from hotel inventory?`)) {
      setItems(prev => prev.filter(i => i.id !== id));
      onNotify?.(`"${name}" removed from hotel inventory.`);
    }
  };

  const adjustStock = (id: string, delta: number) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        const newStock = Math.max(0, item.inStock + delta);
        const status: InventoryItem['status'] = newStock <= item.minThreshold ? 'Low Stock Alert' : 'In Stock';
        return { ...item, inStock: newStock, status };
      }
      return item;
    }));
  };

  const filtered = items.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <StockMovementModal
        open={showMovementModal}
        onClose={() => setShowMovementModal(false)}
        items={items.map((i) => ({
          id: i.id,
          name: i.name,
          currentStock: i.inStock,
          unit: i.unit,
          folder: i.category,
        }))}
        onStockUpdated={(itemId, newStock) => {
          setItems((prev) =>
            prev.map((item) =>
              item.id === itemId
                ? {
                    ...item,
                    inStock: newStock,
                    status: newStock <= item.minThreshold ? 'Low Stock Alert' : 'In Stock',
                  }
                : item
            )
          );
        }}
        onNotify={onNotify}
      />
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Hotel Linen, Toiletries & Minibar Inventory</h2>
            <p className="text-sm text-gray-500">Track cotton linens, guest vanity amenities, minibar snacks, and automatic reorder alerts</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMovementModal(true)}
            className="px-3.5 py-2 bg-white hover:bg-purple-50 text-[#5B21B6] border border-purple-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Stock In / Issue / Waste
          </button>
          <button 
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Item
          </button>
          <button 
            type="button"
            onClick={() => onNotify?.("Restock Purchase Order PO-2026-09 dispatched to suppliers!")}
            className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-[#5B21B6] border border-purple-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" /> Generate Restock Order
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-3 border-b border-purple-50">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
            Housekeeping Store & Amenities Stockroom ({items.length} SKUs)
          </h3>

          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input 
              type="text" 
              placeholder="Search linen, toiletries..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs border border-purple-200 rounded-xl text-gray-900 focus:outline-none focus:ring-1 focus:ring-purple-600 w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-purple-50/70 text-purple-900 font-semibold border-b border-purple-100">
              <tr>
                <th className="py-3 px-4">Item & Specification</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-center">Available Stock</th>
                <th className="py-3 px-4 text-center">Reorder Level</th>
                <th className="py-3 px-4 text-right">Unit Rate</th>
                <th className="py-3 px-4">Approved Supplier</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50 font-medium">
              {filtered.map(i => (
                <tr key={i.id} className="hover:bg-purple-50/30 transition-all">
                  <td className="py-3.5 px-4 font-bold text-gray-900">{i.name}</td>
                  <td className="py-3.5 px-4 text-gray-500">{i.category}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-purple-950 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustStock(i.id, -1)}
                        className="w-5 h-5 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-xs"
                      >
                        -
                      </button>
                      <span>{i.inStock} {i.unit}</span>
                      <button
                        type="button"
                        onClick={() => adjustStock(i.id, 1)}
                        className="w-5 h-5 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-xs"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-center text-gray-500 font-semibold">
                    {i.minThreshold} {i.unit}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-gray-900">₹{i.unitCost}</td>
                  <td className="py-3.5 px-4 text-gray-600 text-[11px]">{i.supplier}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      i.status === 'In Stock' 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}>
                      {i.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingItem({ ...i })}
                        className="p-1.5 text-purple-700 hover:bg-purple-100 rounded-lg transition cursor-pointer"
                        title="Edit Item"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(i.id, i.name)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        title="Remove Item"
                      >
                        <Trash2 className="w-4 h-4" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAddItem} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Add Hotel Inventory Item</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Item Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Plush Bath Towels 650 GSM"
                  value={formItem.name}
                  onChange={e => setFormItem({ ...formItem, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={formItem.category}
                    onChange={e => setFormItem({ ...formItem, category: e.target.value as InventoryItem['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Linen & Bedding">Linen & Bedding</option>
                    <option value="Guest Toiletries">Guest Toiletries</option>
                    <option value="Minibar F&B">Minibar F&B</option>
                    <option value="Room Stationery & Tea Kit">Room Stationery & Tea Kit</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Unit</label>
                  <input
                    type="text"
                    placeholder="pcs / bottles / jars"
                    value={formItem.unit}
                    onChange={e => setFormItem({ ...formItem, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">In-Stock</label>
                  <input
                    type="number"
                    value={formItem.inStock}
                    onChange={e => setFormItem({ ...formItem, inStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Min Buffer</label>
                  <input
                    type="number"
                    value={formItem.minThreshold}
                    onChange={e => setFormItem({ ...formItem, minThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Unit Cost (₹)</label>
                  <input
                    type="number"
                    value={formItem.unitCost}
                    onChange={e => setFormItem({ ...formItem, unitCost: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Supplier</label>
                <input
                  type="text"
                  placeholder="e.g. Bombay Dyeing Hotel Supplies"
                  value={formItem.supplier}
                  onChange={e => setFormItem({ ...formItem, supplier: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800 cursor-pointer"
              >
                Save Item
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdateItem} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Edit Inventory Item</h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Item Description</label>
                <input
                  type="text"
                  required
                  value={editingItem.name}
                  onChange={e => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">In-Stock</label>
                  <input
                    type="number"
                    value={editingItem.inStock}
                    onChange={e => setEditingItem({ ...editingItem, inStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Min Buffer</label>
                  <input
                    type="number"
                    value={editingItem.minThreshold}
                    onChange={e => setEditingItem({ ...editingItem, minThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Unit Cost (₹)</label>
                  <input
                    type="number"
                    value={editingItem.unitCost}
                    onChange={e => setEditingItem({ ...editingItem, unitCost: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Supplier</label>
                <input
                  type="text"
                  value={editingItem.supplier}
                  onChange={e => setEditingItem({ ...editingItem, supplier: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800 cursor-pointer"
              >
                Update Item
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
