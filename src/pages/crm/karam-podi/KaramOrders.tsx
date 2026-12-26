import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  ShoppingCart, Send, CheckCircle2, Clock, 
  Truck, Search, Filter, Share2, DollarSign, Package, Plus, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface D2COrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  channel: 'Website D2C' | 'Direct WhatsApp Store' | 'Amazon Marketplace' | 'Swiggy Minis';
  itemsSummary: string;
  totalAmount: number;
  paymentMode: 'Prepaid UPI' | 'Cash on Delivery (COD)' | 'Prepaid Card';
  fulfillmentStatus: 'New Order' | 'Packed & Weighed' | 'Dispatched via Courier' | 'Delivered';
  orderDate: string;
}

export const KaramOrders: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterChannel, setFilterChannel] = useState('All');

  const [orders, setOrders] = useSyncedCrmState<D2COrder>('karam-podi-crm', 'orders', [
    {
      id: 'ord-1',
      orderNumber: 'ORD-PODI-9921',
      customerName: 'Praveen Varma',
      phone: '+91 98480 11209',
      city: 'Hyderabad (Madhapur)',
      channel: 'Direct WhatsApp Store',
      itemsSummary: '2x 250g Kandi Podi, 1x 250g Vellulli Karam',
      totalAmount: 605,
      paymentMode: 'Prepaid UPI',
      fulfillmentStatus: 'Packed & Weighed',
      orderDate: 'Today, 10:15 AM'
    },
    {
      id: 'ord-2',
      orderNumber: 'ORD-PODI-9922',
      customerName: 'Deepa Narayanan',
      phone: '+91 97001 88921',
      city: 'Bengaluru (Koramangala)',
      channel: 'Website D2C',
      itemsSummary: '1x 500g Nalla Karam, 1x 250g Curry Leaf Podi',
      totalAmount: 580,
      paymentMode: 'Prepaid Card',
      fulfillmentStatus: 'Dispatched via Courier',
      orderDate: 'Today, 09:30 AM'
    },
    {
      id: 'ord-3',
      orderNumber: 'ORD-PODI-9923',
      customerName: 'K. Srimannarayana',
      phone: '+91 94402 33109',
      city: 'Vijayawada (Governorpet)',
      channel: 'Direct WhatsApp Store',
      itemsSummary: '4x 250g Assorted Karam Podi Gift Box',
      totalAmount: 890,
      paymentMode: 'Cash on Delivery (COD)',
      fulfillmentStatus: 'New Order',
      orderDate: 'Today, 11:45 AM'
    },
    {
      id: 'ord-4',
      orderNumber: 'ORD-PODI-9924',
      customerName: 'Anil K. Reddy',
      phone: '+91 98901 77210',
      city: 'Chennai (Anna Nagar)',
      channel: 'Amazon Marketplace',
      itemsSummary: '2x 500g Idli Chutney Podi',
      totalAmount: 680,
      paymentMode: 'Prepaid UPI',
      fulfillmentStatus: 'Delivered',
      orderDate: 'Yesterday'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState<D2COrder | null>(null);
  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<D2COrder>>({
    customerName: '',
    phone: '',
    city: 'Hyderabad',
    channel: 'Direct WhatsApp Store',
    itemsSummary: '2x 250g Podi',
    totalAmount: 500,
    paymentMode: 'Prepaid UPI',
    fulfillmentStatus: 'New Order',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName) return;
    const item: D2COrder = {
      id: `ord-${orders.length + 1}`,
      orderNumber: `ORD-PODI-${Math.floor(9925 + Math.random() * 500)}`,
      customerName: formData.customerName || '',
      phone: formData.phone || '+91 98000 00000',
      city: formData.city || 'Hyderabad',
      channel: formData.channel as any || 'Direct WhatsApp Store',
      itemsSummary: formData.itemsSummary || '',
      totalAmount: Number(formData.totalAmount) || 500,
      paymentMode: formData.paymentMode as any || 'Prepaid UPI',
      fulfillmentStatus: formData.fulfillmentStatus as any || 'New Order',
      orderDate: 'Just now',
    };
    setOrders([item, ...orders]);
    setShowAddModal(false);
    onNotify?.(`D2C Order ${item.orderNumber} created!`);
    setFormData({
      customerName: '',
      phone: '',
      city: 'Hyderabad',
      channel: 'Direct WhatsApp Store',
      itemsSummary: '2x 250g Podi',
      totalAmount: 500,
      paymentMode: 'Prepaid UPI',
      fulfillmentStatus: 'New Order',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setOrders(orders.map(o => o.id === editingOrder.id ? editingOrder : o));
    onNotify?.(`Order ${editingOrder.orderNumber} updated!`);
    setEditingOrder(null);
  };

  const handleDelete = () => {
    if (!deleteOrderId) return;
    setOrders(orders.filter(o => o.id !== deleteOrderId));
    onNotify?.(`Order deleted!`);
    setDeleteOrderId(null);
  };

  const filtered = orders.filter(o => {
    const matchesSearch = o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          o.city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesChannel = filterChannel === 'All' || o.channel === filterChannel;
    return matchesSearch && matchesChannel;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Multi-Channel Retail</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Online & WhatsApp Retail Orders</h2>
          <p className="text-xs text-[#64748B]">
            Process direct customer pouches, generate shipping thermal labels and send automated WhatsApp tracking links.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Retail Order</span>
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Order #</th>
                <th className="p-3 font-bold">Customer & City</th>
                <th className="p-3 font-bold">Channel</th>
                <th className="p-3 font-bold">Items</th>
                <th className="p-3 font-bold">Amount</th>
                <th className="p-3 font-bold text-center">Status</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-mono font-bold text-[#5B21B6]">{o.orderNumber}</td>
                  <td className="p-3">
                    <p className="font-bold text-[#1E1B4B]">{o.customerName}</p>
                    <p className="text-[11px] text-gray-500">{o.phone} • {o.city}</p>
                  </td>
                  <td className="p-3 font-semibold text-gray-700">{o.channel}</td>
                  <td className="p-3 text-gray-600 max-w-xs truncate">{o.itemsSummary}</td>
                  <td className="p-3 font-black text-emerald-600">₹{o.totalAmount}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      o.fulfillmentStatus === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                      o.fulfillmentStatus === 'Dispatched via Courier' ? 'bg-blue-100 text-blue-800' :
                      o.fulfillmentStatus === 'Packed & Weighed' ? 'bg-purple-100 text-purple-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {o.fulfillmentStatus}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingOrder(o)}
                        className="p-1.5 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                        title="Edit Order"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteOrderId(o.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Delete Order"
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Create Retail Order</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Ramesh"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="+91 98..."
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Sales Channel</label>
                  <select
                    value={formData.channel}
                    onChange={(e) => setFormData({ ...formData, channel: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Direct WhatsApp Store">Direct WhatsApp Store</option>
                    <option value="Website D2C">Website D2C</option>
                    <option value="Amazon Marketplace">Amazon Marketplace</option>
                    <option value="Swiggy Minis">Swiggy Minis</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Items Summary</label>
                <input
                  type="text"
                  required
                  value={formData.itemsSummary}
                  onChange={(e) => setFormData({ ...formData, itemsSummary: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. 2x 250g Kandi Podi"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Total Bill (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.totalAmount}
                    onChange={(e) => setFormData({ ...formData, totalAmount: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Payment Mode</label>
                  <select
                    value={formData.paymentMode}
                    onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Prepaid UPI">Prepaid UPI</option>
                    <option value="Cash on Delivery (COD)">Cash on Delivery (COD)</option>
                    <option value="Prepaid Card">Prepaid Card</option>
                  </select>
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
                  Save Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Order ({editingOrder.orderNumber})</h3>
              <button onClick={() => setEditingOrder(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Customer Name</label>
                <input
                  type="text"
                  required
                  value={editingOrder.customerName}
                  onChange={(e) => setEditingOrder({ ...editingOrder, customerName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={editingOrder.city}
                    onChange={(e) => setEditingOrder({ ...editingOrder, city: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingOrder.fulfillmentStatus}
                    onChange={(e) => setEditingOrder({ ...editingOrder, fulfillmentStatus: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="New Order">New Order</option>
                    <option value="Packed & Weighed">Packed & Weighed</option>
                    <option value="Dispatched via Courier">Dispatched via Courier</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Total Bill (₹)</label>
                <input
                  type="number"
                  required
                  value={editingOrder.totalAmount}
                  onChange={(e) => setEditingOrder({ ...editingOrder, totalAmount: Number(e.target.value) })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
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
      {deleteOrderId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Order</h3>
            <p className="text-xs text-gray-600">Remove order <span className="font-bold text-gray-900">{deleteOrderId}</span>?</p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteOrderId(null)}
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
