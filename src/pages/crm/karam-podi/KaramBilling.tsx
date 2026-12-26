import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  FileText, CheckCircle2, Search, Plus, Download, 
  Printer, ArrowRight, ShieldCheck, AlertCircle, Building2, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface KaramInvoice {
  id: string;
  clientName: string;
  clientType: 'Supermarket Chain' | 'Hotel Tiffin Chain' | 'Retail Distributor';
  gstin: string;
  date: string;
  dueDate: string;
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  paymentStatus: 'Paid' | 'Credit 30 Days' | 'Overdue';
  ewayBillNumber?: string;
}

export const KaramBilling: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const [invoices, setInvoices] = useSyncedCrmState<KaramInvoice>('karam-podi-crm', 'billing', [
    {
      id: 'INV-KP-2026-041',
      clientName: 'Ratnadeep Supermarket (Madhapur Hub)',
      clientType: 'Supermarket Chain',
      gstin: '36AABCR1234F1Z8',
      date: '2026-11-25',
      dueDate: '2026-12-25',
      subtotal: 78500,
      gstAmount: 3925,
      totalAmount: 82425,
      paymentStatus: 'Credit 30 Days',
      ewayBillNumber: '241890123841',
    },
    {
      id: 'INV-KP-2026-042',
      clientName: 'Sri Balaji Babai Idli Hotel',
      clientType: 'Hotel Tiffin Chain',
      gstin: '36BBCDE5678G2Z1',
      date: '2026-11-26',
      dueDate: '2026-12-03',
      subtotal: 19000,
      gstAmount: 950,
      totalAmount: 19950,
      paymentStatus: 'Paid',
    },
    {
      id: 'INV-KP-2026-043',
      clientName: 'Vijetha Supermarkets (Kukatpally Depot)',
      clientType: 'Supermarket Chain',
      gstin: '36CCDEF9012H3Z4',
      date: '2026-11-20',
      dueDate: '2026-12-20',
      subtotal: 54000,
      gstAmount: 2700,
      totalAmount: 56700,
      paymentStatus: 'Credit 30 Days',
      ewayBillNumber: '241890129910',
    },
    {
      id: 'INV-KP-2026-044',
      clientName: 'Rayalaseema Ruchulu Restaurant',
      clientType: 'Hotel Tiffin Chain',
      gstin: '36DDEFG3456J4Z7',
      date: '2026-10-15',
      dueDate: '2026-11-15',
      subtotal: 32000,
      gstAmount: 1600,
      totalAmount: 33600,
      paymentStatus: 'Overdue',
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<KaramInvoice | null>(null);
  const [deleteInvoiceId, setDeleteInvoiceId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<KaramInvoice>>({
    clientName: '',
    clientType: 'Supermarket Chain',
    gstin: '36AABCR...',
    date: '2026-11-28',
    dueDate: '2026-12-28',
    subtotal: 25000,
    gstAmount: 1250,
    totalAmount: 26250,
    paymentStatus: 'Credit 30 Days',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientName) return;
    const sub = Number(formData.subtotal) || 20000;
    const gst = Math.round(sub * 0.05);
    const item: KaramInvoice = {
      id: `INV-KP-2026-0${invoices.length + 45}`,
      clientName: formData.clientName || '',
      clientType: formData.clientType as any || 'Supermarket Chain',
      gstin: formData.gstin || '36AABCR0000X1Z1',
      date: formData.date || '2026-11-28',
      dueDate: formData.dueDate || '2026-12-28',
      subtotal: sub,
      gstAmount: gst,
      totalAmount: sub + gst,
      paymentStatus: formData.paymentStatus as any || 'Credit 30 Days',
      ewayBillNumber: formData.ewayBillNumber,
    };
    setInvoices([item, ...invoices]);
    setShowAddModal(false);
    onNotify?.(`GST Tax Invoice ${item.id} created!`);
    setFormData({
      clientName: '',
      clientType: 'Supermarket Chain',
      gstin: '36AABCR...',
      date: '2026-11-28',
      dueDate: '2026-12-28',
      subtotal: 25000,
      gstAmount: 1250,
      totalAmount: 26250,
      paymentStatus: 'Credit 30 Days',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInvoice) return;
    setInvoices(invoices.map(inv => inv.id === editingInvoice.id ? editingInvoice : inv));
    onNotify?.(`Invoice ${editingInvoice.id} updated!`);
    setEditingInvoice(null);
  };

  const handleDelete = () => {
    if (!deleteInvoiceId) return;
    setInvoices(invoices.filter(inv => inv.id !== deleteInvoiceId));
    onNotify?.(`Invoice ${deleteInvoiceId} removed!`);
    setDeleteInvoiceId(null);
  };

  const filtered = invoices.filter(inv => 
    inv.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">B2B Compliance & E-Way Bills</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">GST Invoices & Tally Accounting</h2>
          <p className="text-xs text-[#64748B]">
            Automated 5% GST spice invoicing, e-Way bill dispatcher, 30-day credit ledgers and payment receipts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Generate Tax Invoice</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Invoiced Revenue</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            ₹{invoices.reduce((acc, i) => acc + i.totalAmount, 0).toLocaleString('en-IN')}
          </p>
          <span className="text-[11px] text-gray-500">Gross billing</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Collected (Paid)</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">
            ₹{invoices.filter(i => i.paymentStatus === 'Paid').reduce((acc, i) => acc + i.totalAmount, 0).toLocaleString('en-IN')}
          </p>
          <span className="text-[11px] text-emerald-600 font-semibold">100% Cleared</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">30-Day Credit Ledger</span>
          <p className="text-2xl font-black text-blue-600 mt-1">
            ₹{invoices.filter(i => i.paymentStatus === 'Credit 30 Days').reduce((acc, i) => acc + i.totalAmount, 0).toLocaleString('en-IN')}
          </p>
          <span className="text-[11px] text-blue-700 font-medium">Within credit window</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Overdue Collections</span>
          <p className="text-2xl font-black text-red-600 mt-1">
            ₹{invoices.filter(i => i.paymentStatus === 'Overdue').reduce((acc, i) => acc + i.totalAmount, 0).toLocaleString('en-IN')}
          </p>
          <span className="text-[11px] text-red-700 font-medium">Notice dispatched</span>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative w-full sm:w-80">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by client or invoice number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#5B21B6]"
        />
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Invoice ID</th>
                <th className="p-3 font-bold">Client & GSTIN</th>
                <th className="p-3 font-bold">Date / Due</th>
                <th className="p-3 font-bold">Subtotal</th>
                <th className="p-3 font-bold">GST (5%)</th>
                <th className="p-3 font-bold">Total Bill</th>
                <th className="p-3 font-bold text-center">Status</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-mono font-bold text-[#5B21B6]">{inv.id}</td>
                  <td className="p-3">
                    <p className="font-bold text-[#1E1B4B]">{inv.clientName}</p>
                    <p className="text-[11px] text-gray-500 font-mono">{inv.gstin}</p>
                  </td>
                  <td className="p-3 text-gray-600">
                    <div>{inv.date}</div>
                    <div className="text-[10px] text-gray-400">Due: {inv.dueDate}</div>
                  </td>
                  <td className="p-3 font-semibold text-gray-700">₹{inv.subtotal.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-gray-600">₹{inv.gstAmount.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-black text-emerald-600">₹{inv.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      inv.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' :
                      inv.paymentStatus === 'Credit 30 Days' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {inv.paymentStatus}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onNotify?.(`Tax invoice ${inv.id} PDF downloaded!`)}
                        className="p-1.5 text-gray-400 hover:text-emerald-700 rounded-lg hover:bg-emerald-50"
                        title="Download PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingInvoice(inv)}
                        className="p-1.5 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                        title="Edit Invoice"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteInvoiceId(inv.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Delete Invoice"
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
              <h3 className="font-black text-lg text-gray-900">Generate Tax Invoice</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  value={formData.clientName}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Ratnadeep Supermarket"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Client Type</label>
                  <select
                    value={formData.clientType}
                    onChange={(e) => setFormData({ ...formData, clientType: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Supermarket Chain">Supermarket Chain</option>
                    <option value="Hotel Tiffin Chain">Hotel Tiffin Chain</option>
                    <option value="Retail Distributor">Retail Distributor</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">GSTIN</label>
                  <input
                    type="text"
                    required
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Invoice Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Subtotal (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.subtotal}
                    onChange={(e) => setFormData({ ...formData, subtotal: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Payment Status</label>
                  <select
                    value={formData.paymentStatus}
                    onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Credit 30 Days">Credit 30 Days</option>
                    <option value="Overdue">Overdue</option>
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
                  Save Tax Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingInvoice && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Invoice ({editingInvoice.id})</h3>
              <button onClick={() => setEditingInvoice(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  value={editingInvoice.clientName}
                  onChange={(e) => setEditingInvoice({ ...editingInvoice, clientName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Subtotal (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingInvoice.subtotal}
                    onChange={(e) => {
                      const s = Number(e.target.value);
                      const g = Math.round(s * 0.05);
                      setEditingInvoice({ ...editingInvoice, subtotal: s, gstAmount: g, totalAmount: s + g });
                    }}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingInvoice.paymentStatus}
                    onChange={(e) => setEditingInvoice({ ...editingInvoice, paymentStatus: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Credit 30 Days">Credit 30 Days</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingInvoice(null)}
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
      {deleteInvoiceId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Invoice</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove tax invoice <span className="font-bold text-gray-900">{deleteInvoiceId}</span>?
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteInvoiceId(null)}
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
