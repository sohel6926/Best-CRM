import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  ShoppingCart, Send, CheckCircle2, Clock, 
  Truck, Search, Filter, Share2, DollarSign, Package, Plus, Edit3, Trash2, X
} from 'lucide-react';

interface PickleOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  destinationCity: string;
  channel: 'Website D2C' | 'Direct WhatsApp Store' | 'Amazon India';
  itemsSummary: string;
  totalAmount: number;
  paymentMode: 'Prepaid UPI' | 'Cash on Delivery (COD)';
  cushionPackaging: 'Bubble Wrapped Double Corrugated Box' | 'Standard Corrugated Box';
  fulfillmentStatus: 'New Order' | 'Packed & Bubble Wrapped' | 'Dispatched' | 'Delivered';
  orderDate: string;
}

export const PickleOrders: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [channelFilter, setChannelFilter] = useState('All');

  const [orders, setOrders] = useSyncedCrmState<PickleOrder>('pickles-sales-crm', 'orders', [
    {
      id: 'ord-1',
      orderNumber: 'ORD-PICKLE-8812',
      customerName: 'Anil Kumar Varma',
      phone: '+91 98480 33412',
      destinationCity: 'Bengaluru, Karnataka',
      channel: 'Direct WhatsApp Store',
      itemsSummary: '2x 500g Mango Avakaya, 1x 500g Boneless Chicken Pickle',
      totalAmount: 1140,
      paymentMode: 'Prepaid UPI',
      cushionPackaging: 'Bubble Wrapped Double Corrugated Box',
      fulfillmentStatus: 'Packed & Bubble Wrapped',
      orderDate: 'Today, 09:30 AM'
    },
    {
      id: 'ord-2',
      orderNumber: 'ORD-PICKLE-8813',
      customerName: 'Pooja Iyer',
      phone: '+91 97112 00418',
      destinationCity: 'Mumbai, Maharashtra',
      channel: 'Website D2C',
      itemsSummary: '1x 500g Gongura Pachadi, 1x 500g Prawn Pickle',
      totalAmount: 960,
      paymentMode: 'Prepaid UPI',
      cushionPackaging: 'Bubble Wrapped Double Corrugated Box',
      fulfillmentStatus: 'Dispatched',
      orderDate: 'Today, 10:15 AM'
    },
    {
      id: 'ord-3',
      orderNumber: 'ORD-PICKLE-8814',
      customerName: 'Dr. Mohan Rao',
      phone: '+91 94401 22891',
      destinationCity: 'Chennai, Tamil Nadu',
      channel: 'Direct WhatsApp Store',
      itemsSummary: '4x 500g Cut Mango Bharani Pack',
      totalAmount: 1180,
      paymentMode: 'Cash on Delivery (COD)',
      cushionPackaging: 'Standard Corrugated Box',
      fulfillmentStatus: 'New Order',
      orderDate: 'Today, 11:00 AM'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState<PickleOrder | null>(null);
  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<PickleOrder, 'id'>>({
    orderNumber: '',
    customerName: '',
    phone: '',
    destinationCity: '',
    channel: 'Direct WhatsApp Store',
    itemsSummary: '',
    totalAmount: 950,
    paymentMode: 'Prepaid UPI',
    cushionPackaging: 'Bubble Wrapped Double Corrugated Box',
    fulfillmentStatus: 'New Order',
    orderDate: 'Just now'
  });

  const handleOpenAdd = () => {
    setFormData({
      orderNumber: `ORD-PICKLE-${Math.floor(8800 + Math.random() * 200)}`,
      customerName: '',
      phone: '+91 ',
      destinationCity: '',
      channel: 'Direct WhatsApp Store',
      itemsSummary: '1x 500g Mango Avakaya, 1x 500g Gongura',
      totalAmount: 850,
      paymentMode: 'Prepaid UPI',
      cushionPackaging: 'Bubble Wrapped Double Corrugated Box',
      fulfillmentStatus: 'New Order',
      orderDate: 'Just now'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (o: PickleOrder) => {
    setEditingOrder(o);
    setFormData({
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      phone: o.phone,
      destinationCity: o.destinationCity,
      channel: o.channel,
      itemsSummary: o.itemsSummary,
      totalAmount: o.totalAmount,
      paymentMode: o.paymentMode,
      cushionPackaging: o.cushionPackaging,
      fulfillmentStatus: o.fulfillmentStatus,
      orderDate: o.orderDate
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName.trim()) return;
    const newO: PickleOrder = {
      id: `ord-${Date.now()}`,
      ...formData
    };
    setOrders([newO, ...orders]);
    setShowAddModal(false);
    onNotify?.(`Order "${newO.orderNumber}" created for ${newO.customerName}!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder || !formData.customerName.trim()) return;
    setOrders(orders.map(o => o.id === editingOrder.id ? { ...o, ...formData } : o));
    setEditingOrder(null);
    onNotify?.(`Order "${formData.orderNumber}" updated successfully!`);
  };

  const handleDelete = () => {
    if (!deleteOrderId) return;
    const o = orders.find(x => x.id === deleteOrderId);
    setOrders(orders.filter(x => x.id !== deleteOrderId));
    setDeleteOrderId(null);
    onNotify?.(`Order "${o?.orderNumber || deleteOrderId}" removed.`);
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          o.destinationCity.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesChannel = channelFilter === 'All' || o.channel === channelFilter;
    return matchesSearch && matchesChannel;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Direct Customer & WhatsApp Store Orders</h2>
            <p className="text-sm text-gray-500">Zero glass breakage bubble pack, UPI verification, courier tracking and customer updates</p>
          </div>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Customer Order</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search order number, customer name, city..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-xl bg-white"
          />
        </div>
        <select
          value={channelFilter}
          onChange={e => setChannelFilter(e.target.value)}
          className="text-xs border border-gray-200 rounded-xl bg-white px-3 py-2"
        >
          <option value="All">All Channels</option>
          <option value="Direct WhatsApp Store">Direct WhatsApp Store</option>
          <option value="Website D2C">Website D2C</option>
          <option value="Amazon India">Amazon India</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
              <th className="py-3 px-4">Order &amp; Channel</th>
              <th className="py-3 px-4">Customer &amp; City</th>
              <th className="py-3 px-4">Items &amp; Packaging</th>
              <th className="py-3 px-4">Total &amp; Payment</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-50 text-xs">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  No orders match your search or channel.
                </td>
              </tr>
            ) : (
              filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-purple-50/20 transition align-top">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                      {ord.orderNumber}
                    </span>
                    <p className="text-[11px] text-gray-500 mt-1">{ord.channel}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-gray-900">{ord.customerName}</p>
                    <p className="text-[11px] text-gray-500">{ord.destinationCity} • {ord.phone}</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[260px]">
                    <p className="font-semibold text-gray-800">{ord.itemsSummary}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{ord.cushionPackaging}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-gray-900">₹{ord.totalAmount}</p>
                    <p className="text-[11px] text-gray-500">{ord.paymentMode}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      ord.fulfillmentStatus === 'Delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      ord.fulfillmentStatus === 'Dispatched' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                      ord.fulfillmentStatus === 'Packed & Bubble Wrapped' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                      'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {ord.fulfillmentStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(ord)}
                        className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteOrderId(ord.id)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </PaginatedTable>
      </div>

      {/* Add / Edit Modal */}
      {(showAddModal || editingOrder) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingOrder ? 'Edit Order' : 'New Customer Order'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingOrder(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingOrder ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Customer Name</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="e.g. Anil Kumar Varma"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Destination City</label>
                  <input
                    type="text"
                    required
                    value={formData.destinationCity}
                    onChange={e => setFormData({ ...formData, destinationCity: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Items Ordered</label>
                <input
                  type="text"
                  required
                  value={formData.itemsSummary}
                  onChange={e => setFormData({ ...formData, itemsSummary: e.target.value })}
                  placeholder="e.g. 2x 500g Avakaya, 1x 500g Chicken"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Total Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.totalAmount}
                    onChange={e => setFormData({ ...formData, totalAmount: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Payment Mode</label>
                  <select
                    value={formData.paymentMode}
                    onChange={e => setFormData({ ...formData, paymentMode: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Prepaid UPI">Prepaid UPI</option>
                    <option value="Cash on Delivery (COD)">Cash on Delivery (COD)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Fulfillment Status</label>
                  <select
                    value={formData.fulfillmentStatus}
                    onChange={e => setFormData({ ...formData, fulfillmentStatus: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="New Order">New Order</option>
                    <option value="Packed & Bubble Wrapped">Packed & Bubble Wrapped</option>
                    <option value="Dispatched">Dispatched</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Channel</label>
                  <select
                    value={formData.channel}
                    onChange={e => setFormData({ ...formData, channel: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Direct WhatsApp Store">Direct WhatsApp Store</option>
                    <option value="Website D2C">Website D2C</option>
                    <option value="Amazon India">Amazon India</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingOrder(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Order</h3>
            <p className="text-gray-600">Remove order <span className="font-bold text-gray-900">{orders.find(o => o.id === deleteOrderId)?.orderNumber}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteOrderId(null)}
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
