import React, { useState } from 'react';
import { 
  Package, Plus, Search, Edit3, Trash2, AlertTriangle, 
  CheckCircle2, ArrowDownUp, RefreshCw, ShoppingCart, DollarSign,
  Building2, Printer, Filter
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { StockMovementModal } from '../../../components/StockMovementModal';

export interface CateringStockItem {
  id: string;
  name: string;
  category: 'Grains & Rice' | 'Ghee & Oils' | 'Spices & Masalas' | 'Dairy & Paneer' | 'Dry Fruits' | 'Commercial Gas' | 'Bio Plates';
  currentStock: number;
  unit: string;
  minBuffer: number;
  unitCost: number;
  storageAisle: string;
  supplier: string;
  status: 'In Stock' | 'Low Stock' | 'Critical';
}

const INITIAL_STOCK: CateringStockItem[] = [
  { id: 'STK-01', name: 'Daawat Classic Aged Basmati Rice (25kg Bag)', category: 'Grains & Rice', currentStock: 48, unit: 'Bags', minBuffer: 20, unitCost: 3100, storageAisle: 'Godown Bay A (Dry Racks)', supplier: 'Agarwal Rice Mills Depot', status: 'In Stock' },
  { id: 'STK-02', name: 'Pure Desi Cow Ghee (15L Tin)', category: 'Ghee & Oils', currentStock: 6, unit: 'Tins', minBuffer: 12, unitCost: 8800, storageAisle: 'Godown Ghee Vault', supplier: 'Sangam Dairy Wholesale', status: 'Low Stock' },
  { id: 'STK-03', name: 'Sharbati Whole Wheat Atta (50kg Bag)', category: 'Grains & Rice', currentStock: 25, unit: 'Bags', minBuffer: 10, unitCost: 2200, storageAisle: 'Godown Bay A (Dry Racks)', supplier: 'Begum Bazar Wholesalers', status: 'In Stock' },
  { id: 'STK-04', name: 'Kashmiri Premium Saffron (Kesar)', category: 'Spices & Masalas', currentStock: 450, unit: 'Grams', minBuffer: 200, unitCost: 240, storageAisle: 'Security Locked Cabinet', supplier: 'Kashmir Valley Spices', status: 'In Stock' },
  { id: 'STK-05', name: 'Fresh Malai Paneer Slabs (Vacuum Packed)', category: 'Dairy & Paneer', currentStock: 18, unit: 'Kg', minBuffer: 40, unitCost: 360, storageAisle: 'Walk-In Chiller (+2°C)', supplier: 'Heritage Dairy Depot', status: 'Critical' },
  { id: 'STK-06', name: 'Whole Cashews W-240 (Cashew Kernels)', category: 'Dry Fruits', currentStock: 65, unit: 'Kg', minBuffer: 30, unitCost: 780, storageAisle: 'Dry Fruits Storage Bay', supplier: 'Royal Dry Fruit Agency', status: 'In Stock' },
  { id: 'STK-07', name: 'Commercial 19kg Red LPG Cylinders', category: 'Commercial Gas', currentStock: 8, unit: 'Cylinders', minBuffer: 15, unitCost: 1950, storageAisle: 'Outdoor Ventilated Gas Shed', supplier: 'HPCL Commercial Agency', status: 'Low Stock' },
  { id: 'STK-08', name: 'Eco-Friendly Areca Palm Leaf Plates (12-inch)', category: 'Bio Plates', currentStock: 4500, unit: 'Plates', minBuffer: 2000, unitCost: 6.5, storageAisle: 'Packaging Loft 2', supplier: 'EcoWare Bio Plastics', status: 'In Stock' },
];

export const CateringInventory: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [stockItems, setStockItems] = useSyncedCrmState<CateringStockItem>(
    'catering-crm',
    'inventory',
    INITIAL_STOCK
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [editingItem, setEditingItem] = useState<CateringStockItem | null>(null);

  const [formItem, setFormItem] = useState({
    name: '',
    category: 'Grains & Rice' as CateringStockItem['category'],
    currentStock: 10,
    unit: 'Kg',
    minBuffer: 5,
    unitCost: 100,
    storageAisle: 'Godown Main Bay',
    supplier: '',
  });

  const totalStockValuation = stockItems.reduce((acc, i) => acc + (i.currentStock * i.unitCost), 0);
  const lowStockCount = stockItems.filter(i => i.status === 'Low Stock' || i.status === 'Critical').length;

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formItem.name.trim()) return;

    const status = formItem.currentStock <= (formItem.minBuffer * 0.5) 
      ? 'Critical' 
      : formItem.currentStock <= formItem.minBuffer 
      ? 'Low Stock' 
      : 'In Stock';

    const newItem: CateringStockItem = {
      id: `STK-${Date.now()}`,
      name: formItem.name,
      category: formItem.category,
      currentStock: Number(formItem.currentStock),
      unit: formItem.unit,
      minBuffer: Number(formItem.minBuffer),
      unitCost: Number(formItem.unitCost),
      storageAisle: formItem.storageAisle || 'Godown Main Rack',
      supplier: formItem.supplier || 'Mandi Supplier',
      status,
    };

    setStockItems(prev => [newItem, ...prev]);
    setShowAddModal(false);
    setFormItem({
      name: '',
      category: 'Grains & Rice',
      currentStock: 10,
      unit: 'Kg',
      minBuffer: 5,
      unitCost: 100,
      storageAisle: 'Godown Main Bay',
      supplier: '',
    });
    onNotify?.(`"${newItem.name}" added to godown inventory!`);
  };

  const handleUpdateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const status = editingItem.currentStock <= (editingItem.minBuffer * 0.5) 
      ? 'Critical' 
      : editingItem.currentStock <= editingItem.minBuffer 
      ? 'Low Stock' 
      : 'In Stock';

    setStockItems(prev => prev.map(item => item.id === editingItem.id ? { ...editingItem, status } : item));
    onNotify?.(`"${editingItem.name}" updated successfully!`);
    setEditingItem(null);
  };

  const handleDeleteItem = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove "${name}" from inventory?`)) {
      setStockItems(prev => prev.filter(i => i.id !== id));
      onNotify?.(`"${name}" removed from inventory.`);
    }
  };

  const adjustStock = (id: string, delta: number) => {
    setStockItems(prev => prev.map(item => {
      if (item.id === id) {
        const newStock = Math.max(0, item.currentStock + delta);
        const status = newStock <= (item.minBuffer * 0.5) 
          ? 'Critical' 
          : newStock <= item.minBuffer 
          ? 'Low Stock' 
          : 'In Stock';
        return { ...item, currentStock: newStock, status };
      }
      return item;
    }));
  };

  const filteredItems = stockItems.filter(i => {
    const matchCat = filterCategory === 'All' || i.category === filterCategory;
    const matchSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        i.storageAisle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        i.supplier.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <StockMovementModal
        open={showMovementModal}
        onClose={() => setShowMovementModal(false)}
        items={stockItems.map((i) => ({
          id: i.id,
          name: i.name,
          currentStock: i.currentStock,
          unit: i.unit,
          folder: i.category,
        }))}
        onStockUpdated={(itemId, newStock) => {
          setStockItems((prev) =>
            prev.map((item) => {
              if (item.id !== itemId) return item;
              const status =
                newStock <= item.minBuffer * 0.5
                  ? 'Critical'
                  : newStock <= item.minBuffer
                  ? 'Low Stock'
                  : 'In Stock';
              return { ...item, currentStock: newStock, status };
            })
          );
        }}
        onNotify={onNotify}
      />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Package className="w-3.5 h-3.5 text-amber-400" />
            Central Warehouse & Godown Management
          </div>
          <h1 className="text-2xl font-black">Catering Stock Inventory</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Track grains, oils, dry fruits, LPG cylinders, and bio-plates with minimum buffer reorder alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMovementModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/20 cursor-pointer"
          >
            <ArrowDownUp className="w-3.5 h-3.5" />
            <span>Stock In / Issue / Waste</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Stock Item
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Godown Valuation</span>
          <p className="text-2xl font-black text-gray-900 mt-1">₹{(totalStockValuation / 100000).toFixed(2)}L</p>
          <span className="text-[10px] text-purple-600 font-semibold">{stockItems.length} SKUs Monitored</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Low Stock Alerts</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{lowStockCount} Items</p>
          <span className="text-[10px] text-gray-500 font-medium">Below safety threshold</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">In-Stock Healthy</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">{stockItems.length - lowStockCount} Items</p>
          <span className="text-[10px] text-gray-500 font-medium">Ready for upcoming events</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">Commercial Cylinders</span>
          <p className="text-2xl font-black text-blue-700 mt-1">8 Units</p>
          <span className="text-[10px] text-gray-500 font-medium">Gas shed reserve</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {['All', 'Grains & Rice', 'Ghee & Oils', 'Spices & Masalas', 'Dairy & Paneer', 'Dry Fruits', 'Commercial Gas', 'Bio Plates'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                filterCategory === cat
                  ? 'bg-purple-900 text-white shadow-2xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search item, location, or supplier..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
          />
        </div>
      </div>

      {/* Stock Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Item & Location</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5 text-center">Available Stock</th>
                <th className="p-3.5 text-center">Min Buffer</th>
                <th className="p-3.5 text-right">Unit Rate</th>
                <th className="p-3.5 text-right">Total Value</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-purple-50/40 transition">
                  <td className="p-3.5">
                    <span className="font-extrabold text-gray-900 text-sm block">{item.name}</span>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      <span>{item.storageAisle}</span>
                      <span className="text-gray-400"> • {item.supplier}</span>
                    </div>
                  </td>

                  <td className="p-3.5">
                    <span className="px-2 py-0.5 bg-gray-100 rounded-md text-[10px] font-bold text-gray-600">
                      {item.category}
                    </span>
                  </td>

                  <td className="p-3.5 text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5 font-black text-purple-950 text-sm">
                      <button
                        type="button"
                        onClick={() => adjustStock(item.id, -1)}
                        className="w-5 h-5 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-xs"
                      >
                        -
                      </button>
                      <span>{item.currentStock} {item.unit}</span>
                      <button
                        type="button"
                        onClick={() => adjustStock(item.id, 1)}
                        className="w-5 h-5 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-xs"
                      >
                        +
                      </button>
                    </div>
                  </td>

                  <td className="p-3.5 text-center font-bold text-gray-500">
                    {item.minBuffer} {item.unit}
                  </td>

                  <td className="p-3.5 text-right font-bold text-gray-900">
                    ₹{item.unitCost.toLocaleString('en-IN')}
                  </td>

                  <td className="p-3.5 text-right font-black text-purple-900">
                    ₹{(item.currentStock * item.unitCost).toLocaleString('en-IN')}
                  </td>

                  <td className="p-3.5 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      item.status === 'In Stock' ? 'bg-emerald-100 text-emerald-800' :
                      item.status === 'Low Stock' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {item.status}
                    </span>
                  </td>

                  <td className="p-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => setEditingItem({ ...item })}
                        className="p-1.5 text-purple-700 hover:bg-purple-100 rounded-lg transition"
                        title="Edit Item"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {/* Remove/Delete Button */}
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.name)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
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

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAddItem} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Add Item to Godown Stock</h3>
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
                <label className="font-bold text-gray-700 block mb-1">Item Name & Packaging</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pure Desi Cow Ghee (15L Tin)"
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
                    onChange={e => setFormItem({ ...formItem, category: e.target.value as CateringStockItem['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Grains & Rice">Grains & Rice</option>
                    <option value="Ghee & Oils">Ghee & Oils</option>
                    <option value="Spices & Masalas">Spices & Masalas</option>
                    <option value="Dairy & Paneer">Dairy & Paneer</option>
                    <option value="Dry Fruits">Dry Fruits</option>
                    <option value="Commercial Gas">Commercial Gas</option>
                    <option value="Bio Plates">Bio Plates</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Unit</label>
                  <input
                    type="text"
                    placeholder="Bags / Tins / Kg / Plates"
                    value={formItem.unit}
                    onChange={e => setFormItem({ ...formItem, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Stock Qty</label>
                  <input
                    type="number"
                    value={formItem.currentStock}
                    onChange={e => setFormItem({ ...formItem, currentStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Min Buffer</label>
                  <input
                    type="number"
                    value={formItem.minBuffer}
                    onChange={e => setFormItem({ ...formItem, minBuffer: Number(e.target.value) })}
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
                <label className="font-bold text-gray-700 block mb-1">Storage Location / Rack</label>
                <input
                  type="text"
                  placeholder="e.g. Godown Bay 1, Cold Chiller"
                  value={formItem.storageAisle}
                  onChange={e => setFormItem({ ...formItem, storageAisle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Supplier Name</label>
                <input
                  type="text"
                  placeholder="e.g. Bowenpally Mandi Traders"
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
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Add Item
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Item Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdateItem} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Edit Stock Item</h3>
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
                <label className="font-bold text-gray-700 block mb-1">Item Name</label>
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
                  <label className="font-bold text-gray-700 block mb-1">Stock Qty</label>
                  <input
                    type="number"
                    value={editingItem.currentStock}
                    onChange={e => setEditingItem({ ...editingItem, currentStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Min Buffer</label>
                  <input
                    type="number"
                    value={editingItem.minBuffer}
                    onChange={e => setEditingItem({ ...editingItem, minBuffer: Number(e.target.value) })}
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
                <label className="font-bold text-gray-700 block mb-1">Storage Location</label>
                <input
                  type="text"
                  value={editingItem.storageAisle}
                  onChange={e => setEditingItem({ ...editingItem, storageAisle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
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
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
