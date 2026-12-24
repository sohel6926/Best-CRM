import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  ShoppingCart, Plus, Search, Share2, Printer, 
  CheckCircle2, Clock, Building2, Package, Eye,
  Edit3, Trash2, X, Save
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { PurchaseWorkflowModal } from '../../../components/PurchaseWorkflowModal';
import { OutsideFoodModal } from '../../../components/OutsideFoodModal';

interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorName: string;
  vendorCategory: 'Vegetable Mandi' | 'Poultry & Meat' | 'Dairy & Ghee' | 'Kirana Spices' | 'Gas & Fuel';
  targetEvent: string;
  itemsSummary: string;
  totalAmount: number;
  expectedDelivery: string;
  status: 'Draft' | 'Sent' | 'Delivered' | 'Verified';
  paymentTerms: 'Credit (15 Days)' | 'Cash on Delivery' | 'Advance 50%';
}

const INITIAL_POS: PurchaseOrder[] = [
  {
    id: 'PO-301',
    poNumber: 'PO-2026-114',
    vendorName: 'Bowenpally Wholesale Sabzi Mandi (Gowtham Traders)',
    vendorCategory: 'Vegetable Mandi',
    targetEvent: 'Srikanth Wedding (1,600 Pax)',
    itemsSummary: 'Onions 120kg, Tomatoes 85kg, Ginger-Garlic 40kg, Green Chillies 25kg, Fresh Coriander 100 bunches',
    totalAmount: 38400,
    expectedDelivery: '2026-03-03 05:00 AM',
    status: 'Delivered',
    paymentTerms: 'Credit (15 Days)',
  },
  {
    id: 'PO-302',
    poNumber: 'PO-2026-115',
    vendorName: 'Hyderabad Potla Mutton & Fresh Broiler Hub',
    vendorCategory: 'Poultry & Meat',
    targetEvent: 'Srikanth Wedding (1,600 Pax)',
    itemsSummary: 'Tender Potla Goat Meat 320kg (Fresh early morning cut), Country Chicken 110kg',
    totalAmount: 288000,
    expectedDelivery: '2026-03-03 04:30 AM',
    status: 'Sent',
    paymentTerms: 'Credit (15 Days)',
  },
  {
    id: 'PO-303',
    poNumber: 'PO-2026-116',
    vendorName: 'Sangam Dairy & Heritage Wholesale Depot',
    vendorCategory: 'Dairy & Ghee',
    targetEvent: 'Dr. Rahul Sangeet & Weekend Orders',
    itemsSummary: 'Fresh Malai Paneer 80kg, Pure Desi Cow Ghee (Tins) 60kg, Full Cream Milk 150L',
    totalAmount: 64200,
    expectedDelivery: '2026-03-04 06:00 AM',
    status: 'Sent',
    paymentTerms: 'Credit (15 Days)',
  },
  {
    id: 'PO-304',
    poNumber: 'PO-2026-117',
    vendorName: 'Begum Bazar Kirana & Dry Fruits (Agarwal Bros)',
    vendorCategory: 'Kirana Spices',
    targetEvent: 'Central Kitchen Monthly Kirana',
    itemsSummary: 'Shahjeera 12kg, Green Cardamom 6kg, Cashews Whole 40kg, Saffron 100g, Daawat Basmati Rice 800kg',
    totalAmount: 142500,
    expectedDelivery: '2026-03-02 02:00 PM',
    status: 'Verified',
    paymentTerms: 'Advance 50%',
  },
  {
    id: 'PO-305',
    poNumber: 'PO-2026-118',
    vendorName: 'HPCL Commercial LPG Agency (Secunderabad)',
    vendorCategory: 'Gas & Fuel',
    targetEvent: 'Kitchen Bhatthi Fuel Standing Quota',
    itemsSummary: '19kg Commercial Red Cylinders (12 Units)',
    totalAmount: 23400,
    expectedDelivery: '2026-03-03 08:00 AM',
    status: 'Draft',
    paymentTerms: 'Cash on Delivery',
  },
];

export const CateringPurchases: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [purchaseOrders, setPurchaseOrders] = useSyncedCrmState<PurchaseOrder>('catering-crm', 'purchases', INITIAL_POS);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [showOutsideModal, setShowOutsideModal] = useState(false);
  const [editingPO, setEditingPO] = useState<PurchaseOrder | null>(null);
  const [deletePOId, setDeletePOId] = useState<string | null>(null);

  const [newPO, setNewPO] = useState({
    vendorName: '',
    vendorCategory: 'Vegetable Mandi' as PurchaseOrder['vendorCategory'],
    targetEvent: '',
    itemsSummary: '',
    totalAmount: 25000,
    expectedDelivery: '',
    paymentTerms: 'Credit (15 Days)' as PurchaseOrder['paymentTerms'],
  });

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPO.vendorName.trim()) return;

    const po: PurchaseOrder = {
      id: `PO-${Date.now()}`,
      poNumber: `PO-2026-${purchaseOrders.length + 119}`,
      vendorName: newPO.vendorName,
      vendorCategory: newPO.vendorCategory,
      targetEvent: newPO.targetEvent || 'General Kitchen Production',
      itemsSummary: newPO.itemsSummary || 'Standard mandi rations',
      totalAmount: Number(newPO.totalAmount),
      expectedDelivery: newPO.expectedDelivery || 'Tomorrow 06:00 AM',
      status: 'Sent',
      paymentTerms: newPO.paymentTerms,
    };

    setPurchaseOrders(prev => [po, ...prev]);
    setShowAddModal(false);
    onNotify?.(`Purchase Order ${po.poNumber} created and sent to supplier!`);
  };

  const handleUpdatePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPO) return;

    setPurchaseOrders(prev => prev.map(p => p.id === editingPO.id ? editingPO : p));
    setEditingPO(null);
    onNotify?.(`Purchase Order ${editingPO.poNumber} updated!`);
  };

  const handleDeletePO = (id: string) => {
    const po = purchaseOrders.find(p => p.id === id);
    setPurchaseOrders(prev => prev.filter(p => p.id !== id));
    setDeletePOId(null);
    onNotify?.(`Purchase Order ${po?.poNumber || id} removed.`);
  };

  const updatePOStatus = (id: string, status: PurchaseOrder['status']) => {
    setPurchaseOrders(prev => prev.map(p => {
      if (p.id === id) {
        onNotify?.(`PO ${p.poNumber} marked as ${status}!`);
        return { ...p, status };
      }
      return p;
    }));
  };

  const sendWhatsAppParchi = (po: PurchaseOrder) => {
    const text = `📋 *MANDI PURCHASE ORDER / SAAMAN PARCHI*\n\n*PO No:* ${po.poNumber}\n*Vendor:* ${po.vendorName}\n*Category:* ${po.vendorCategory}\n*Delivery By:* ${po.expectedDelivery}\n*Target Function:* ${po.targetEvent}\n\n*Items Ordered:*\n${po.itemsSummary}\n\n*Total PO Value:* ₹${po.totalAmount.toLocaleString('en-IN')}\n*Terms:* ${po.paymentTerms}\n\n_Please confirm delivery timing upon receipt._`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    onNotify?.(`Purchase Parchi for ${po.poNumber} opened in WhatsApp!`);
  };

  const filteredPOs = purchaseOrders.filter(p => {
    const matchCat = filterCategory === 'All' || p.vendorCategory === filterCategory;
    const matchSearch = p.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.itemsSummary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
            Supplier Indents & Mandi Khata
          </div>
          <h1 className="text-2xl font-black">Purchases & Purchase Orders</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Generate vegetable and meat mandi purchis, dairy standing orders, and commercial gas POs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowOutsideModal(true)}
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition"
          >
            <Package className="w-4 h-4" />
            Outside Food Orders
          </button>
          <button
            type="button"
            onClick={() => setShowWorkflowModal(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            3-Way Match (GRN / Bill / Pay)
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Draft Mandi PO
          </button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total PO Value</span>
          <p className="text-2xl font-black text-gray-900 mt-1">
            ₹{(purchaseOrders.reduce((acc, p) => acc + p.totalAmount, 0) / 100000).toFixed(2)}L
          </p>
          <span className="text-[10px] text-purple-600 font-semibold">{purchaseOrders.length} Indents</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Received & Verified</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {purchaseOrders.filter(p => p.status === 'Verified' || p.status === 'Delivered').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Checked into pantry</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Awaiting Morning Delivery</span>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {purchaseOrders.filter(p => p.status === 'Sent').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Early Mandi cutoff</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">Active Suppliers</span>
          <p className="text-2xl font-black text-blue-600 mt-1">5 Vendors</p>
          <span className="text-[10px] text-gray-500 font-medium">Wholesale credit ledger</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {['All', 'Vegetable Mandi', 'Poultry & Meat', 'Dairy & Ghee', 'Kirana Spices', 'Gas & Fuel'].map(cat => (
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
            placeholder="Search vendor or items..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">PO & Vendor</th>
                <th className="p-3.5">Target Event</th>
                <th className="p-3.5">Items Summary</th>
                <th className="p-3.5">Amount & Terms</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
              {filteredPOs.map(po => (
                <tr key={po.id} className="hover:bg-purple-50/40 transition">
                  <td className="p-3.5">
                    <span className="font-extrabold text-purple-900">{po.poNumber}</span>
                    <div className="font-bold text-gray-900 text-sm mt-0.5">{po.vendorName}</div>
                    <span className="inline-block mt-0.5 px-2 py-0.5 bg-gray-100 rounded-md text-[10px] font-bold text-gray-600">
                      {po.vendorCategory}
                    </span>
                  </td>

                  <td className="p-3.5">
                    <div className="font-bold text-gray-800">{po.targetEvent}</div>
                    <div className="text-[11px] text-gray-400 mt-0.5">ETA: {po.expectedDelivery}</div>
                  </td>

                  <td className="p-3.5 max-w-[260px]">
                    <div className="text-gray-800 line-clamp-2 text-xs" title={po.itemsSummary}>
                      {po.itemsSummary}
                    </div>
                  </td>

                  <td className="p-3.5 whitespace-nowrap">
                    <div className="font-black text-gray-900 text-sm">
                      ₹{po.totalAmount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-purple-700 font-semibold">{po.paymentTerms}</div>
                  </td>

                  <td className="p-3.5">
                    <select
                      value={po.status}
                      onChange={e => updatePOStatus(po.id, e.target.value as PurchaseOrder['status'])}
                      className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border cursor-pointer ${
                        po.status === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : po.status === 'Delivered'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : po.status === 'Sent'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Sent">Sent</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Verified">Verified</option>
                    </select>
                  </td>

                  <td className="p-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => sendWhatsAppParchi(po)}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-2xs"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>Parchi</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => { window.print(); onNotify?.(`Purchase Order ${po.poNumber} printed for store room!`); }}
                        className="p-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-600"
                        title="Print PO"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingPO(po)}
                        className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6]"
                        title="Edit PO"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletePOId(po.id)}
                        className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"
                        title="Delete PO"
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
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-black/40 p-4">
          <form onSubmit={handleCreatePO} className="my-auto bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">New Supplier Order (PO)</h3>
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
                <label className="font-bold text-gray-700 block mb-1">Supplier / Shop Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bowenpally Gowtham Traders"
                  value={newPO.vendorName}
                  onChange={e => setNewPO({ ...newPO, vendorName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={newPO.vendorCategory}
                    onChange={e => setNewPO({ ...newPO, vendorCategory: e.target.value as PurchaseOrder['vendorCategory'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Vegetable Mandi">Vegetable Mandi</option>
                    <option value="Poultry & Meat">Poultry & Meat</option>
                    <option value="Dairy & Ghee">Dairy & Ghee</option>
                    <option value="Kirana Spices">Kirana Spices</option>
                    <option value="Gas & Fuel">Gas & Fuel</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Total Amount (₹)</label>
                  <input
                    type="number"
                    value={newPO.totalAmount}
                    onChange={e => setNewPO({ ...newPO, totalAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Delivery Date / Time</label>
                  <input
                    type="text"
                    placeholder="e.g. Tomorrow 06:00 AM"
                    value={newPO.expectedDelivery}
                    onChange={e => setNewPO({ ...newPO, expectedDelivery: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Payment Type</label>
                  <select
                    value={newPO.paymentTerms}
                    onChange={e => setNewPO({ ...newPO, paymentTerms: e.target.value as PurchaseOrder['paymentTerms'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Credit (15 Days)">Credit (15 Days)</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                    <option value="Advance 50%">Advance 50%</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">For Event / Function</label>
                <input
                  type="text"
                  placeholder="e.g. Srikanth Wedding (1,600 Plates)"
                  value={newPO.targetEvent}
                  onChange={e => setNewPO({ ...newPO, targetEvent: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Items & Quantities</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Basmati Rice 200kg, Ghee 30kg, Paneer 40kg..."
                  value={newPO.itemsSummary}
                  onChange={e => setNewPO({ ...newPO, itemsSummary: e.target.value })}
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
                Save Order
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit PO Modal */}
      {editingPO && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdatePO} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Purchase Order ({editingPO.poNumber})</h3>
              <button
                type="button"
                onClick={() => setEditingPO(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Mandi Supplier / Vendor</label>
                <input
                  type="text"
                  required
                  value={editingPO.vendorName}
                  onChange={e => setEditingPO({ ...editingPO, vendorName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={editingPO.vendorCategory}
                    onChange={e => setEditingPO({ ...editingPO, vendorCategory: e.target.value as PurchaseOrder['vendorCategory'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Vegetable Mandi">Vegetable Mandi</option>
                    <option value="Poultry & Meat">Poultry & Meat</option>
                    <option value="Dairy & Ghee">Dairy & Ghee</option>
                    <option value="Kirana Spices">Kirana Spices</option>
                    <option value="Gas & Fuel">Gas & Fuel</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Total Amount (₹)</label>
                  <input
                    type="number"
                    value={editingPO.totalAmount}
                    onChange={e => setEditingPO({ ...editingPO, totalAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingPO.status}
                    onChange={e => setEditingPO({ ...editingPO, status: e.target.value as PurchaseOrder['status'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Issued">Issued</option>
                    <option value="Vehicle Dispatched">Vehicle Dispatched</option>
                    <option value="Received at Kitchen">Received at Kitchen</option>
                    <option value="Quality Verified">Quality Verified</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Event</label>
                  <input
                    type="text"
                    value={editingPO.targetEvent}
                    onChange={e => setEditingPO({ ...editingPO, targetEvent: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Items Summary</label>
                <textarea
                  rows={3}
                  required
                  value={editingPO.itemsSummary}
                  onChange={e => setEditingPO({ ...editingPO, itemsSummary: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPO(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletePOId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Delete Purchase Order?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to remove this purchase order? This action will permanently remove it from the vendor ledger.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletePOId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeletePO(deletePOId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
      <PurchaseWorkflowModal
        open={showWorkflowModal}
        onClose={() => setShowWorkflowModal(false)}
        onNotify={onNotify}
      />
      <OutsideFoodModal
        open={showOutsideModal}
        onClose={() => setShowOutsideModal(false)}
        onNotify={onNotify}
      />
    </div>
  );
};
