import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  FileText, CheckCircle2, Search, Plus, Download, 
  Printer, ArrowRight, ShieldCheck, AlertCircle, Building2, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface PickleInvoice {
  id: string;
  distributorName: string;
  region: string;
  gstin: string;
  date: string;
  dueDate: string;
  creditLimit: number;
  invoiceAmount: number;
  paidAmount: number;
  outstandingBalance: number;
  paymentStatus: 'Cleared' | 'Within 15 Days' | 'Overdue';
}

export const PickleBilling: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const [invoices, setInvoices] = useSyncedCrmState<PickleInvoice>('pickles-sales-crm', 'billing', [
    {
      id: 'INV-PKL-901',
      distributorName: 'Balaji Super Bazaar (Dilsukhnagar)',
      region: 'Hyderabad South',
      gstin: '36AAACB1122D1Z4',
      date: '2026-11-24',
      dueDate: '2026-12-09',
      creditLimit: 150000,
      invoiceAmount: 64200,
      paidAmount: 64200,
      outstandingBalance: 0,
      paymentStatus: 'Cleared'
    },
    {
      id: 'INV-PKL-902',
      distributorName: 'Kaveri Gourmet Store (Indiranagar)',
      region: 'Bengaluru East',
      gstin: '29BBBCK3344E1Z8',
      date: '2026-11-26',
      dueDate: '2026-12-11',
      creditLimit: 100000,
      invoiceAmount: 42800,
      paidAmount: 20000,
      outstandingBalance: 22800,
      paymentStatus: 'Within 15 Days'
    },
    {
      id: 'INV-PKL-903',
      distributorName: 'Godavari Foods Wholesale Hub',
      region: 'Vijayawada Central',
      gstin: '37CCCDE5566F1Z2',
      date: '2026-10-28',
      dueDate: '2026-11-12',
      creditLimit: 200000,
      invoiceAmount: 112500,
      paidAmount: 60000,
      outstandingBalance: 52500,
      paymentStatus: 'Overdue'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<PickleInvoice | null>(null);
  const [deleteInvoiceId, setDeleteInvoiceId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<PickleInvoice>>({
    distributorName: '',
    region: 'Hyderabad',
    gstin: '36AAACB...',
    date: '2026-11-28',
    dueDate: '2026-12-13',
    creditLimit: 100000,
    invoiceAmount: 35000,
    paidAmount: 0,
    outstandingBalance: 35000,
    paymentStatus: 'Within 15 Days',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.distributorName) return;
    const invAmt = Number(formData.invoiceAmount) || 30000;
    const paid = Number(formData.paidAmount) || 0;
    const item: PickleInvoice = {
      id: `INV-PKL-${Math.floor(904 + Math.random() * 500)}`,
      distributorName: formData.distributorName || '',
      region: formData.region || 'Hyderabad',
      gstin: formData.gstin || '36AAACB0000A1Z1',
      date: formData.date || '2026-11-28',
      dueDate: formData.dueDate || '2026-12-13',
      creditLimit: Number(formData.creditLimit) || 100000,
      invoiceAmount: invAmt,
      paidAmount: paid,
      outstandingBalance: invAmt - paid,
      paymentStatus: formData.paymentStatus as any || 'Within 15 Days',
    };
    setInvoices([item, ...invoices]);
    setShowAddModal(false);
    onNotify?.(`Pickle tax invoice ${item.id} generated!`);
    setFormData({
      distributorName: '',
      region: 'Hyderabad',
      gstin: '36AAACB...',
      date: '2026-11-28',
      dueDate: '2026-12-13',
      creditLimit: 100000,
      invoiceAmount: 35000,
      paidAmount: 0,
      outstandingBalance: 35000,
      paymentStatus: 'Within 15 Days',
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
    inv.distributorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">B2B Distributor Ledger</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Distributor Invoicing & 15-Day Credit</h2>
          <p className="text-xs text-[#64748B]">
            Automated GST consignment invoices, regional supermarket credit window tracking, and collection ledger.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Generate Distributor Bill</span>
          </button>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Invoice #</th>
                <th className="p-3 font-bold">Distributor & Region</th>
                <th className="p-3 font-bold">Bill Date / Due</th>
                <th className="p-3 font-bold">Bill Amount</th>
                <th className="p-3 font-bold">Outstanding</th>
                <th className="p-3 font-bold text-center">Status</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-mono font-bold text-[#5B21B6]">{inv.id}</td>
                  <td className="p-3">
                    <p className="font-bold text-[#1E1B4B]">{inv.distributorName}</p>
                    <p className="text-[11px] text-gray-500">{inv.region} • GSTIN: {inv.gstin}</p>
                  </td>
                  <td className="p-3 text-gray-600">
                    <div>{inv.date}</div>
                    <div className="text-[10px] text-gray-400">Due: {inv.dueDate}</div>
                  </td>
                  <td className="p-3 font-black text-gray-900">₹{inv.invoiceAmount.toLocaleString('en-IN')}</td>
                  <td className="p-3 font-bold text-amber-700">₹{inv.outstandingBalance.toLocaleString('en-IN')}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      inv.paymentStatus === 'Cleared' ? 'bg-emerald-100 text-emerald-800' :
                      inv.paymentStatus === 'Within 15 Days' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {inv.paymentStatus}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onNotify?.(`PDF invoice for ${inv.id} generated!`)}
                        className="p-1.5 text-gray-400 hover:text-emerald-700 rounded-lg hover:bg-emerald-50"
                        title="Download Invoice"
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
              <h3 className="font-black text-lg text-gray-900">Generate Distributor Bill</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Distributor Name</label>
                <input
                  type="text"
                  required
                  value={formData.distributorName}
                  onChange={(e) => setFormData({ ...formData, distributorName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Balaji Super Bazaar"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Region</label>
                  <input
                    type="text"
                    required
                    value={formData.region}
                    onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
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
                  <label className="font-bold text-gray-700 block mb-1">Invoice Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.invoiceAmount}
                    onChange={(e) => setFormData({ ...formData, invoiceAmount: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Paid Amount (₹)</label>
                  <input
                    type="number"
                    value={formData.paidAmount}
                    onChange={(e) => setFormData({ ...formData, paidAmount: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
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
                  Save Bill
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
                <label className="font-bold text-gray-700 block mb-1">Distributor Name</label>
                <input
                  type="text"
                  required
                  value={editingInvoice.distributorName}
                  onChange={(e) => setEditingInvoice({ ...editingInvoice, distributorName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Invoice Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingInvoice.invoiceAmount}
                    onChange={(e) => {
                      const a = Number(e.target.value);
                      setEditingInvoice({ ...editingInvoice, invoiceAmount: a, outstandingBalance: a - editingInvoice.paidAmount });
                    }}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Paid Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingInvoice.paidAmount}
                    onChange={(e) => {
                      const p = Number(e.target.value);
                      setEditingInvoice({ ...editingInvoice, paidAmount: p, outstandingBalance: editingInvoice.invoiceAmount - p });
                    }}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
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
            <p className="text-xs text-gray-600">Remove invoice <span className="font-bold text-gray-900">{deleteInvoiceId}</span>?</p>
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
