import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Plane, Globe, ShieldCheck, DollarSign, CheckCircle2, 
  FileText, Plus, Share2, PackageCheck, Printer, Edit3, Trash2, X
} from 'lucide-react';

interface NriOrder {
  id: string;
  exportInvoiceNo: string;
  nriClientName: string;
  destinationCountry: 'United States (USA)' | 'United Kingdom (UK)' | 'United Arab Emirates (UAE)' | 'Canada' | 'Australia';
  destinationCity: string;
  itemsOverview: string;
  totalKg: number;
  currency: 'USD ($)' | 'GBP (£)' | 'AED (AED)' | 'CAD ($)' | 'AUD ($)';
  invoiceValue: number;
  customsDutyPaidBy: 'DDP (Sender Paid)' | 'DDU (Recipient)';
  airwayBillNo: string;
  courier: 'DHL Express Worldwide' | 'FedEx International Priority' | 'Aramex Gulf Express';
  status: 'Documentation & Phytosanitary' | 'Customs Cleared at HYD Airport' | 'In Flight' | 'Delivered to Doorstep';
}

export const KaramExport: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [orders, setOrders] = useSyncedCrmState<NriOrder>('karam-podi-crm', 'export', [
    {
      id: 'EXP-101',
      exportInvoiceNo: 'EXP-US-2026-081',
      nriClientName: 'Madhava Rao (Dallas Telugu Association)',
      destinationCountry: 'United States (USA)',
      destinationCity: 'Frisco, TX 75034',
      itemsOverview: '15kg Kandi Podi + 10kg Garlic Karam + 5kg Curry Leaf Podi (Vacuum Packed 500g)',
      totalKg: 30,
      currency: 'USD ($)',
      invoiceValue: 480,
      customsDutyPaidBy: 'DDP (Sender Paid)',
      airwayBillNo: 'DHL-9418-2041-US',
      courier: 'DHL Express Worldwide',
      status: 'Customs Cleared at HYD Airport'
    },
    {
      id: 'EXP-102',
      exportInvoiceNo: 'EXP-UK-2026-014',
      nriClientName: 'Swathi Cherukuri',
      destinationCountry: 'United Kingdom (UK)',
      destinationCity: 'Hounslow, London TW3',
      itemsOverview: '5kg Nalla Karam + 5kg Idli Podi (Air Seal Pouches)',
      totalKg: 10,
      currency: 'GBP (£)',
      invoiceValue: 195,
      customsDutyPaidBy: 'DDP (Sender Paid)',
      airwayBillNo: 'FDX-7102-9912-GB',
      courier: 'FedEx International Priority',
      status: 'In Flight'
    },
    {
      id: 'EXP-103',
      exportInvoiceNo: 'EXP-UAE-2026-092',
      nriClientName: 'Kishore Varma (Al Quoz)',
      destinationCountry: 'United Arab Emirates (UAE)',
      destinationCity: 'Dubai, UAE',
      itemsOverview: '20kg Mixed Karam Assortment for Andhra Mess Dubai',
      totalKg: 20,
      currency: 'AED (AED)',
      invoiceValue: 1150,
      customsDutyPaidBy: 'DDP (Sender Paid)',
      airwayBillNo: 'ARX-4412-0091-AE',
      courier: 'Aramex Gulf Express',
      status: 'Delivered to Doorstep'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState<NriOrder | null>(null);
  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<NriOrder>>({
    nriClientName: '',
    destinationCountry: 'United States (USA)',
    destinationCity: 'California, USA',
    itemsOverview: '10kg Kandi Podi (Vacuum Pouches)',
    totalKg: 10,
    currency: 'USD ($)',
    invoiceValue: 220,
    customsDutyPaidBy: 'DDP (Sender Paid)',
    courier: 'DHL Express Worldwide',
    status: 'Documentation & Phytosanitary',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nriClientName) return;
    const item: NriOrder = {
      id: `EXP-${Math.floor(104 + Math.random() * 500)}`,
      exportInvoiceNo: `EXP-INT-2026-${Math.floor(100 + Math.random() * 900)}`,
      nriClientName: formData.nriClientName || '',
      destinationCountry: formData.destinationCountry as any || 'United States (USA)',
      destinationCity: formData.destinationCity || '',
      itemsOverview: formData.itemsOverview || '',
      totalKg: Number(formData.totalKg) || 10,
      currency: formData.currency as any || 'USD ($)',
      invoiceValue: Number(formData.invoiceValue) || 200,
      customsDutyPaidBy: formData.customsDutyPaidBy as any || 'DDP (Sender Paid)',
      airwayBillNo: `AWB-${Math.floor(100000 + Math.random() * 900000)}`,
      courier: formData.courier as any || 'DHL Express Worldwide',
      status: formData.status as any || 'Documentation & Phytosanitary',
    };
    setOrders([item, ...orders]);
    setShowAddModal(false);
    onNotify?.(`International shipment for ${item.nriClientName} booked!`);
    setFormData({
      nriClientName: '',
      destinationCountry: 'United States (USA)',
      destinationCity: 'California, USA',
      itemsOverview: '10kg Kandi Podi (Vacuum Pouches)',
      totalKg: 10,
      currency: 'USD ($)',
      invoiceValue: 220,
      customsDutyPaidBy: 'DDP (Sender Paid)',
      courier: 'DHL Express Worldwide',
      status: 'Documentation & Phytosanitary',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setOrders(orders.map(o => o.id === editingOrder.id ? editingOrder : o));
    onNotify?.(`Export consignment ${editingOrder.id} updated!`);
    setEditingOrder(null);
  };

  const handleDelete = () => {
    if (!deleteOrderId) return;
    setOrders(orders.filter(o => o.id !== deleteOrderId));
    onNotify?.(`Export consignment ${deleteOrderId} removed!`);
    setDeleteOrderId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">NRI Global Dispatch</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Global Exports & Customs Desk</h2>
          <p className="text-xs text-[#64748B]">
            US FDA & UK Food Standards compliant food declarations, multi-layer vacuum foil packing, and air courier tracking.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Book International Order</span>
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-x-auto">
        <PaginatedTable
          defaultPageSize={5}
          filterOptions={['Delivered to Doorstep', 'In Flight', 'Customs Cleared']}
          filterPlaceholder="Filter NRI orders..."
          className="w-full text-left border-collapse min-w-[950px]"
        >
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-[#E2E8F0]">
              <th className="py-3 px-4">Order &amp; Country</th>
              <th className="py-3 px-4">Client &amp; City</th>
              <th className="py-3 px-4">Manifest &amp; AWB</th>
              <th className="py-3 px-4">Value</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="text-[10px] font-mono font-bold text-[#5B21B6] bg-purple-50 px-2 py-0.5 rounded-md">
                    {o.id} • {o.destinationCountry}
                  </span>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-extrabold text-[#1E1B4B]">{o.nriClientName}</p>
                  <p className="text-[11px] text-gray-500">{o.destinationCity}</p>
                </td>
                <td className="py-3.5 px-4 max-w-[260px]">
                  <p className="text-gray-700">{o.itemsOverview}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    <b>{o.totalKg} kg</b> • <span className="font-mono text-purple-700 font-bold">{o.airwayBillNo}</span>
                  </p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-black text-emerald-700">
                  {o.currency} {o.invoiceValue}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    o.status === 'Delivered to Doorstep' ? 'bg-emerald-100 text-emerald-800' :
                    o.status === 'In Flight' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                  }`}>
                    {o.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onNotify?.(`Export declaration document generated for ${o.nriClientName}!`)}
                      className="px-2 py-1 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold text-[11px] cursor-pointer"
                    >
                      Customs Pack
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingOrder(o)}
                      className="p-1.5 text-gray-500 hover:text-purple-700 rounded-lg hover:bg-purple-50 cursor-pointer"
                      title="Edit Order"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteOrderId(o.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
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

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Book International Order</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">NRI Client Name</label>
                <input
                  type="text"
                  required
                  value={formData.nriClientName}
                  onChange={(e) => setFormData({ ...formData, nriClientName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Ramesh Varma"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Destination Country</label>
                  <select
                    value={formData.destinationCountry}
                    onChange={(e) => setFormData({ ...formData, destinationCountry: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="United States (USA)">United States (USA)</option>
                    <option value="United Kingdom (UK)">United Kingdom (UK)</option>
                    <option value="United Arab Emirates (UAE)">United Arab Emirates (UAE)</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Destination City</label>
                  <input
                    type="text"
                    required
                    value={formData.destinationCity}
                    onChange={(e) => setFormData({ ...formData, destinationCity: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Dallas, TX"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Items & Packing Specs</label>
                <input
                  type="text"
                  required
                  value={formData.itemsOverview}
                  onChange={(e) => setFormData({ ...formData, itemsOverview: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. 10kg Kandi Podi Vacuum Bags"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Weight (Kg)</label>
                  <input
                    type="number"
                    required
                    value={formData.totalKg}
                    onChange={(e) => setFormData({ ...formData, totalKg: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Value</label>
                  <input
                    type="number"
                    required
                    value={formData.invoiceValue}
                    onChange={(e) => setFormData({ ...formData, invoiceValue: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Courier</label>
                  <select
                    value={formData.courier}
                    onChange={(e) => setFormData({ ...formData, courier: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="DHL Express Worldwide">DHL Express</option>
                    <option value="FedEx International Priority">FedEx Int</option>
                    <option value="Aramex Gulf Express">Aramex</option>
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
                  Save Consignment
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
              <h3 className="font-black text-lg text-gray-900">Edit Consignment ({editingOrder.id})</h3>
              <button onClick={() => setEditingOrder(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">NRI Client Name</label>
                <input
                  type="text"
                  required
                  value={editingOrder.nriClientName}
                  onChange={(e) => setEditingOrder({ ...editingOrder, nriClientName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Destination City</label>
                  <input
                    type="text"
                    required
                    value={editingOrder.destinationCity}
                    onChange={(e) => setEditingOrder({ ...editingOrder, destinationCity: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingOrder.status}
                    onChange={(e) => setEditingOrder({ ...editingOrder, status: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Documentation & Phytosanitary">Documentation</option>
                    <option value="Customs Cleared at HYD Airport">Customs Cleared</option>
                    <option value="In Flight">In Flight</option>
                    <option value="Delivered to Doorstep">Delivered</option>
                  </select>
                </div>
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
            <h3 className="font-black text-lg text-gray-900">Delete Consignment</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove export consignment <span className="font-bold text-gray-900">{deleteOrderId}</span>?
            </p>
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
