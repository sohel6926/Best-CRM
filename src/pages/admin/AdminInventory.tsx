import React, { useState } from 'react';
import { 
  Package, Search, Plus, Filter, Download, 
  AlertTriangle, CheckCircle2, Building2, ShoppingCart, 
  ArrowRight, Edit3, Trash2, X, Save
} from 'lucide-react';
import { PaginatedTable } from '../../components/PaginatedTable';

interface GodownStockItem {
  id: string;
  name: string;
  category: 'Grains & Pulses' | 'Cold-Pressed Oils' | 'Chilli & Spices' | 'Packaging & Trays' | 'Jars & Bharanis' | 'Hotel Linens';
  godownLocation: string;
  currentStock: number;
  unit: string;
  minThreshold: number;
  unitCost: number;
  stockValue: number;
  supplier: string;
  status: 'In Stock' | 'Low Stock Alert' | 'Critical Reorder';
}

export const AdminInventory: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [selectedItemForPO, setSelectedItemForPO] = useState<GodownStockItem | null>(null);
  const [poQty, setPoQty] = useState(100);
  const [notification, setNotification] = useState<string | null>(null);

  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingItem, setEditingItem] = useState<GodownStockItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [inventory, setInventory] = useState<GodownStockItem[]>([
    {
      id: 'STK-01',
      name: 'Royal Sharbati Wheat Atta (Tandoor & Roti)',
      category: 'Grains & Pulses',
      godownLocation: 'Shamshabad Central Warehouse (Bay 1)',
      currentStock: 480,
      unit: 'kg',
      minThreshold: 200,
      unitCost: 42,
      stockValue: 20160,
      supplier: 'Begum Bazar Kirana Syndicate',
      status: 'In Stock'
    },
    {
      id: 'STK-02',
      name: 'Wood-Pressed Gingelly (Sesame) Oil Tins',
      category: 'Cold-Pressed Oils',
      godownLocation: 'Shamshabad Central Warehouse (Bay 2)',
      currentStock: 35,
      unit: '15L Tins',
      minThreshold: 50,
      unitCost: 3450,
      stockValue: 120750,
      supplier: 'Tenali Sesame Mills',
      status: 'Low Stock Alert'
    },
    {
      id: 'STK-03',
      name: 'Guntur Teja Stemless Red Chillies',
      category: 'Chilli & Spices',
      godownLocation: 'Shamshabad Central Warehouse (Bay 3)',
      currentStock: 280,
      unit: 'kg',
      minThreshold: 150,
      unitCost: 260,
      stockValue: 72800,
      supplier: 'Guntur Mirchi Yard Syndicate',
      status: 'In Stock'
    },
    {
      id: 'STK-04',
      name: 'Bagasse Eco 5-Compartment Meal Trays',
      category: 'Packaging & Trays',
      godownLocation: 'Madhapur Dispatch Annex',
      currentStock: 450,
      unit: 'trays',
      minThreshold: 1000,
      unitCost: 7,
      stockValue: 3150,
      supplier: 'Shree Balaji Eco Packaging',
      status: 'Critical Reorder'
    },
    {
      id: 'STK-05',
      name: 'Ceramic Bharani Jars (500g Capacity with Lids)',
      category: 'Jars & Bharanis',
      godownLocation: 'Shamshabad Central Warehouse (Bay 4)',
      currentStock: 320,
      unit: 'jars',
      minThreshold: 200,
      unitCost: 45,
      stockValue: 14400,
      supplier: 'Khurja Ceramic Works Depot',
      status: 'In Stock'
    },
    {
      id: 'STK-06',
      name: 'Egyptian Cotton White Towels (650 GSM)',
      category: 'Hotel Linens',
      godownLocation: 'Horizon Resort Linen Room',
      currentStock: 180,
      unit: 'pcs',
      minThreshold: 100,
      unitCost: 245,
      stockValue: 44100,
      supplier: 'Bombay Dyeing Commercial',
      status: 'In Stock'
    }
  ]);

  const [formData, setFormData] = useState<Omit<GodownStockItem, 'id' | 'stockValue' | 'status'>>({
    name: '',
    category: 'Grains & Pulses',
    godownLocation: 'Shamshabad Central Warehouse (Bay 1)',
    currentStock: 100,
    unit: 'kg',
    minThreshold: 50,
    unitCost: 50,
    supplier: '',
  });

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      category: 'Grains & Pulses',
      godownLocation: 'Shamshabad Central Warehouse (Bay 1)',
      currentStock: 100,
      unit: 'kg',
      minThreshold: 50,
      unitCost: 50,
      supplier: '',
    });
    setModalMode('add');
  };

  const openEditModal = (item: GodownStockItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      godownLocation: item.godownLocation,
      currentStock: item.currentStock,
      unit: item.unit,
      minThreshold: item.minThreshold,
      unitCost: item.unitCost,
      supplier: item.supplier,
    });
    setModalMode('edit');
  };

  const handleStockDelta = (id: string, delta: number) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(0, item.currentStock + delta);
          let newStatus: 'In Stock' | 'Low Stock Alert' | 'Critical Reorder' = 'In Stock';
          if (newQty === 0) newStatus = 'Critical Reorder';
          else if (newQty < item.minThreshold) newStatus = 'Low Stock Alert';
          return {
            ...item,
            currentStock: newQty,
            stockValue: newQty * item.unitCost,
            status: newStatus,
          };
        }
        return item;
      })
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    let status: 'In Stock' | 'Low Stock Alert' | 'Critical Reorder' = 'In Stock';
    if (formData.currentStock === 0) status = 'Critical Reorder';
    else if (formData.currentStock < formData.minThreshold) status = 'Low Stock Alert';

    const stockValue = formData.currentStock * formData.unitCost;

    if (modalMode === 'add') {
      const newItem: GodownStockItem = {
        id: `STK-${(inventory.length + 1).toString().padStart(2, '0')}`,
        ...formData,
        stockValue,
        status,
      };
      setInventory((prev) => [newItem, ...prev]);
      notify(`Added "${formData.name}" to central godown inventory!`);
    } else if (modalMode === 'edit' && editingItem) {
      setInventory((prev) =>
        prev.map((it) =>
          it.id === editingItem.id ? { ...it, ...formData, stockValue, status } : it
        )
      );
      notify(`Updated "${formData.name}" inventory details!`);
    }

    setModalMode(null);
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    const item = inventory.find((i) => i.id === id);
    setInventory((prev) => prev.filter((i) => i.id !== id));
    setDeleteId(null);
    notify(`Removed "${item?.name || 'Item'}" from godown stock.`);
  };

  const handleGeneratePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForPO) return;
    notify(`Purchase Order for ${poQty} ${selectedItemForPO.unit} dispatched to ${selectedItemForPO.supplier} via WhatsApp!`);
    setSelectedItemForPO(null);
  };

  const totalStockValuation = inventory.reduce((acc, i) => acc + i.stockValue, 0);

  const filtered = inventory.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.godownLocation.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCat === 'ALL' || i.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1E1B4B] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Central Multi-Brand Godown</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Godown Stock & Buffer Inventory</h2>
          <p className="text-xs text-gray-500">
            Real-time balance, mandi replenishment triggers, storage bays & supplier PO dispatcher across all 6 business lines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stock Item</span>
          </button>
          <button
            type="button"
            onClick={() => notify('Exported full warehouse stock valuation inventory sheet to CSV!')}
            className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-[#5B21B6] border border-purple-200 text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>CSV Export</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Total Godown Stock Valuation</span>
          <div className="text-xl font-extrabold text-[#1E1B4B] mt-1">
            ₹{totalStockValuation.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">Audited Inventory Float</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Critical Reorder Alerts</span>
          <div className="text-xl font-extrabold text-red-600 mt-1">
            {inventory.filter(i => i.status === 'Critical Reorder').length} SKU Alert
          </div>
          <span className="text-[11px] text-red-700 font-bold">Meal Trays below threshold</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Low Stock Warnings</span>
          <div className="text-xl font-extrabold text-amber-600 mt-1">
            {inventory.filter(i => i.status === 'Low Stock Alert').length} Item
          </div>
          <span className="text-[11px] text-amber-700 font-bold">15L Gingelly Oil</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Total Monitored SKUs</span>
          <div className="text-xl font-extrabold text-[#5B21B6] mt-1">{inventory.length} SKUs</div>
          <span className="text-[11px] text-gray-400">Zero Spoilage Standard</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search raw material, location or supplier..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Grains & Pulses', 'Cold-Pressed Oils', 'Chilli & Spices', 'Packaging & Trays', 'Jars & Bharanis', 'Hotel Linens'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                selectedCat === cat 
                  ? 'bg-[#5B21B6] text-white shadow-xs' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Item Specification</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Current Balance</th>
                <th className="px-4 py-3">Adjust (+ / -)</th>
                <th className="px-4 py-3">Min Threshold</th>
                <th className="px-4 py-3">Stock Valuation</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(i => (
                <tr key={i.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-[#1E1B4B]">{i.name}</div>
                    <div className="text-[11px] text-gray-400">{i.id} • {i.godownLocation}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-gray-800 bg-gray-100 px-2 py-0.5 rounded-md">
                      {i.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-extrabold text-gray-900">
                    {i.currentStock} {i.unit}
                  </td>
                  <td className="px-4 py-3">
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
                  <td className="px-4 py-3 text-gray-600">
                    {i.minThreshold} {i.unit}
                  </td>
                  <td className="px-4 py-3 font-extrabold text-gray-900">
                    ₹{i.stockValue.toLocaleString('en-IN')}
                    <div className="text-[10px] text-gray-400 font-normal">@ ₹{i.unitCost}/{i.unit}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      i.status === 'In Stock' ? 'bg-emerald-100 text-emerald-800' :
                      i.status === 'Low Stock Alert' ? 'bg-amber-100 text-amber-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {i.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedItemForPO(i);
                          setPoQty(i.minThreshold * 2);
                        }}
                        className="px-2 py-1 bg-purple-50 text-[#5B21B6] hover:bg-purple-100 font-bold rounded-lg text-[11px] transition cursor-pointer"
                        title="Generate Purchase Order"
                      >
                        Issue PO
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(i)}
                        className="p-1 rounded-lg text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 transition cursor-pointer"
                        title="Edit Item"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(i.id)}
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

      {/* Add / Edit Stock Item Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-[#1E1B4B]">
                {modalMode === 'add' ? 'Add Central Stock Item' : 'Edit Stock Item'}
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
                  placeholder="e.g. Royal Sharbati Wheat Atta"
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                    <option value="Grains & Pulses">Grains & Pulses</option>
                    <option value="Cold-Pressed Oils">Cold-Pressed Oils</option>
                    <option value="Chilli & Spices">Chilli & Spices</option>
                    <option value="Packaging & Trays">Packaging & Trays</option>
                    <option value="Jars & Bharanis">Jars & Bharanis</option>
                    <option value="Hotel Linens">Hotel Linens</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Unit</label>
                  <input 
                    type="text" 
                    required
                    placeholder="kg, jars, trays, pcs"
                    value={formData.unit} 
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Godown Bay / Location</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Shamshabad Central Warehouse (Bay 1)"
                  value={formData.godownLocation} 
                  onChange={(e) => setFormData({ ...formData, godownLocation: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Balance</label>
                  <input 
                    type="number" 
                    required
                    value={formData.currentStock} 
                    onChange={(e) => setFormData({ ...formData, currentStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Threshold</label>
                  <input 
                    type="number" 
                    required
                    value={formData.minThreshold} 
                    onChange={(e) => setFormData({ ...formData, minThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Unit Cost (₹)</label>
                  <input 
                    type="number" 
                    required
                    value={formData.unitCost} 
                    onChange={(e) => setFormData({ ...formData, unitCost: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Supplier Syndicate</label>
                <input 
                  type="text" 
                  placeholder="e.g. Begum Bazar Kirana Syndicate"
                  value={formData.supplier} 
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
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
                  <span>{modalMode === 'add' ? 'Save Stock' : 'Update Stock'}</span>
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
            <h3 className="font-extrabold text-base text-[#1E1B4B]">Confirm Stock Removal</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this item from the central godown inventory?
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

      {/* Modal: Issue PO */}
      {selectedItemForPO && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-[#5B21B6]" />
              Generate Mandi Purchase Order
            </h3>
            <p className="text-xs text-gray-500">Supplier: {selectedItemForPO.supplier}</p>

            <form onSubmit={handleGeneratePO} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Order Quantity ({selectedItemForPO.unit})</label>
                <input
                  type="number"
                  value={poQty}
                  onChange={(e) => setPoQty(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs font-extrabold text-[#5B21B6] focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="p-3 bg-purple-50 rounded-xl text-[11px] text-[#5B21B6] space-y-1">
                <div className="flex justify-between">
                  <span>Unit Rate:</span>
                  <span className="font-bold">₹{selectedItemForPO.unitCost} / {selectedItemForPO.unit}</span>
                </div>
                <div className="flex justify-between font-extrabold text-xs pt-1 border-t border-purple-200">
                  <span>Estimated Total:</span>
                  <span>₹{(poQty * selectedItemForPO.unitCost).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedItemForPO(null)}
                  className="flex-1 py-2 text-xs font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Confirm & Send PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
