import React, { useState } from 'react';
import { 
  Package, Search, Plus, Filter, Download, 
  AlertTriangle, CheckCircle2, Building2, ShoppingCart, ArrowRight
} from 'lucide-react';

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

  const handleGeneratePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForPO) return;
    notify(`Purchase Order for ${poQty} ${selectedItemForPO.unit} dispatched to ${selectedItemForPO.supplier} via WhatsApp!`);
    setSelectedItemForPO(null);
  };

  const filtered = inventory.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          i.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCat === 'ALL' || i.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  const totalStockValuation = inventory.reduce((sum, i) => sum + i.stockValue, 0);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl shadow-xs flex items-center justify-between animate-in fade-in">
          <span>{notification}</span>
        </div>
      )}

      {/* Module Title Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Package className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Central Warehouse & Godown Inventory</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Real-time stock valuation across raw food grains, cold-pressed oils, spice batches, packaging, and hotel linens.
          </p>
        </div>

        <button
          type="button"
          onClick={() => notify('Exported full warehouse stock valuation inventory sheet to CSV!')}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Download className="w-4 h-4" />
          <span>Stock Valuation CSV</span>
        </button>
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
          <span className="text-[11px] text-red-700 font-bold">Meal Trays below 1,000 threshold</span>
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
            placeholder="Search raw material or supplier..."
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
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Item Specification</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Current Balance</th>
                <th className="px-4 py-3">Min Threshold</th>
                <th className="px-4 py-3">Stock Valuation</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Quick Purchase PO</th>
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
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedItemForPO(i);
                        setPoQty(i.minThreshold * 2);
                      }}
                      className="px-2.5 py-1 bg-purple-50 text-[#5B21B6] hover:bg-purple-100 font-bold rounded-lg text-xs transition cursor-pointer"
                    >
                      Issue PO
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Reorder Quantity ({selectedItemForPO.unit})
                </label>
                <input
                  type="number"
                  required
                  value={poQty}
                  onChange={(e) => setPoQty(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="p-3 bg-purple-50 rounded-xl border border-purple-100 text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Unit Rate:</span>
                  <span className="font-bold text-gray-900">₹{selectedItemForPO.unitCost} / {selectedItemForPO.unit}</span>
                </div>
                <div className="flex justify-between font-extrabold text-[#1E1B4B] pt-1 border-t border-purple-200">
                  <span>Estimated PO Value:</span>
                  <span>₹{(poQty * selectedItemForPO.unitCost).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedItemForPO(null)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white text-xs font-bold rounded-xl hover:bg-[#4C1D95] cursor-pointer"
                >
                  Send PO on WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
