import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  FileText, Download, Printer, CheckCircle, Clock, 
  Send, QrCode, AlertCircle, Percent, DollarSign, Share2,
  Plus, Edit3, Trash2, X, Save
} from 'lucide-react';

interface MilestoneInvoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  eventTitle: string;
  eventDate: string;
  totalDealAmount: number;
  stage: 'Stage 1: Advance Booking (20%)' | 'Stage 2: Pre-Event Grocery Prep (50%)' | 'Stage 3: Event Day Balance (30%)';
  dueAmount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  gstApplicable: boolean;
  gstRate: number; // 5% without ITC or 18% with ITC
  dueDate: string;
}

export const CateringInvoices: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [invoices, setInvoices] = useSyncedCrmState<MilestoneInvoice>('catering-crm', 'invoices', [
    {
      id: 'inv-1',
      invoiceNumber: 'INV-CAT-2026-081',
      clientName: 'Sunil Verma',
      eventTitle: 'Verma Royal Wedding Reception (600 guests)',
      eventDate: 'Dec 12, 2026',
      totalDealAmount: 510000,
      stage: 'Stage 1: Advance Booking (20%)',
      dueAmount: 102000,
      status: 'Paid',
      gstApplicable: true,
      gstRate: 5,
      dueDate: 'Oct 15, 2026'
    },
    {
      id: 'inv-2',
      invoiceNumber: 'INV-CAT-2026-082',
      clientName: 'Sunil Verma',
      eventTitle: 'Verma Royal Wedding Reception (600 guests)',
      eventDate: 'Dec 12, 2026',
      totalDealAmount: 510000,
      stage: 'Stage 2: Pre-Event Grocery Prep (50%)',
      dueAmount: 255000,
      status: 'Paid',
      gstApplicable: true,
      gstRate: 5,
      dueDate: 'Dec 05, 2026'
    },
    {
      id: 'inv-3',
      invoiceNumber: 'INV-CAT-2026-083',
      clientName: 'Sunil Verma',
      eventTitle: 'Verma Royal Wedding Reception (600 guests)',
      eventDate: 'Dec 12, 2026',
      totalDealAmount: 510000,
      stage: 'Stage 3: Event Day Balance (30%)',
      dueAmount: 153000,
      status: 'Pending',
      gstApplicable: true,
      gstRate: 5,
      dueDate: 'Dec 12, 2026'
    },
    {
      id: 'inv-4',
      invoiceNumber: 'INV-CAT-2026-084',
      clientName: 'Anand Reddy',
      eventTitle: 'Reddy Sangeet & Live Counters (450 guests)',
      eventDate: 'Jan 08, 2027',
      totalDealAmount: 380000,
      stage: 'Stage 1: Advance Booking (20%)',
      dueAmount: 76000,
      status: 'Paid',
      gstApplicable: true,
      gstRate: 5,
      dueDate: 'Nov 01, 2026'
    }
  ]);

  const [selectedInvoice, setSelectedInvoice] = useState<MilestoneInvoice>(invoices[0]);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingInv, setEditingInv] = useState<MilestoneInvoice | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<MilestoneInvoice, 'id'>>({
    invoiceNumber: '',
    clientName: '',
    eventTitle: '',
    eventDate: '2026-12-20',
    totalDealAmount: 500000,
    stage: 'Stage 1: Advance Booking (20%)',
    dueAmount: 100000,
    status: 'Pending',
    gstApplicable: true,
    gstRate: 5,
    dueDate: '2026-12-15',
  });

  const openAddModal = () => {
    setEditingInv(null);
    setFormData({
      invoiceNumber: `INV-CAT-2026-0${invoices.length + 85}`,
      clientName: '',
      eventTitle: '',
      eventDate: '2026-12-20',
      totalDealAmount: 500000,
      stage: 'Stage 1: Advance Booking (20%)',
      dueAmount: 100000,
      status: 'Pending',
      gstApplicable: true,
      gstRate: 5,
      dueDate: '2026-12-15',
    });
    setModalMode('add');
  };

  const openEditModal = (inv: MilestoneInvoice) => {
    setEditingInv(inv);
    setFormData({
      invoiceNumber: inv.invoiceNumber,
      clientName: inv.clientName,
      eventTitle: inv.eventTitle,
      eventDate: inv.eventDate,
      totalDealAmount: inv.totalDealAmount,
      stage: inv.stage,
      dueAmount: inv.dueAmount,
      status: inv.status,
      gstApplicable: inv.gstApplicable,
      gstRate: inv.gstRate,
      dueDate: inv.dueDate,
    });
    setModalMode('edit');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientName.trim()) return;

    if (modalMode === 'add') {
      const newInv: MilestoneInvoice = {
        id: `inv-${Date.now()}`,
        ...formData,
      };
      setInvoices(prev => [newInv, ...prev]);
      setSelectedInvoice(newInv);
      onNotify?.(`Invoice ${newInv.invoiceNumber} created successfully!`);
    } else if (modalMode === 'edit' && editingInv) {
      setInvoices(prev => prev.map(i => i.id === editingInv.id ? { ...i, ...formData } : i));
      if (selectedInvoice.id === editingInv.id) {
        setSelectedInvoice({ ...editingInv, ...formData });
      }
      onNotify?.(`Invoice ${formData.invoiceNumber} updated successfully!`);
    }

    setModalMode(null);
    setEditingInv(null);
  };

  const handleDelete = (id: string) => {
    const inv = invoices.find(i => i.id === id);
    setInvoices(prev => prev.filter(i => i.id !== id));
    if (selectedInvoice.id === id) {
      const remaining = invoices.filter(i => i.id !== id);
      if (remaining.length > 0) setSelectedInvoice(remaining[0]);
    }
    setDeleteId(null);
    onNotify?.(`Invoice ${inv?.invoiceNumber || id} removed.`);
  };

  const markPaid = (id: string) => {
    setInvoices(prev => prev.map(inv => {
      if (inv.id === id) {
        onNotify?.(`Invoice ${inv.invoiceNumber} payment of ₹${inv.dueAmount.toLocaleString()} recorded!`);
        return { ...inv, status: 'Paid' as const };
      }
      return inv;
    }));
    if (selectedInvoice.id === id) {
      setSelectedInvoice(prev => ({ ...prev, status: 'Paid' }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Billing & GST Milestones</span>
          <h2 className="text-xl font-bold text-gray-900 mt-0.5">20/50/30 Milestone Billing</h2>
          <p className="text-sm text-gray-500">20% Booking Advance • 50% Mandi Preparation • 30% Event Day Settlement</p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Invoice
          </button>
          <button 
            type="button"
            onClick={() => onNotify?.("Exported GST Tax Invoices in CSV Format")}
            className="px-4 py-2 border border-purple-200 hover:bg-purple-50 text-[#5B21B6] rounded-xl text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Milestone Schedule Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
              Active Milestone Invoices ({invoices.length})
            </h3>

            <div className="overflow-x-auto rounded-xl border border-purple-100">
              <PaginatedTable
                defaultPageSize={5}
                filterOptions={['Paid', 'Pending', 'Overdue']}
                filterPlaceholder="Filter invoices..."
                className="w-full text-left border-collapse min-w-[680px]"
              >
                <thead>
                  <tr className="bg-purple-50/70 text-[10px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
                    <th className="py-2.5 px-3">Invoice</th>
                    <th className="py-2.5 px-3">Client &amp; Event</th>
                    <th className="py-2.5 px-3">Stage &amp; Due Date</th>
                    <th className="py-2.5 px-3">Due Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50 text-xs">
                  {invoices.map((inv) => (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedInvoice(inv)}
                      className={`cursor-pointer transition ${
                        selectedInvoice.id === inv.id ? 'bg-purple-50/70' : 'hover:bg-purple-50/30'
                      }`}
                    >
                      <td className="py-3 px-3 font-mono font-bold text-purple-900 whitespace-nowrap">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-gray-900">{inv.eventTitle}</p>
                        <p className="text-[11px] text-gray-500">{inv.clientName} • Event: {inv.eventDate}</p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-medium text-gray-800">{inv.stage}</p>
                        <p className="text-[11px] text-gray-500">Due: {inv.dueDate}</p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <p className="font-bold text-purple-950">₹{inv.dueAmount.toLocaleString()}</p>
                        <p className="text-[10px] text-gray-500">+ {inv.gstRate}% GST</p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                          inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' :
                          inv.status === 'Overdue' ? 'bg-red-100 text-red-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(inv);
                            }}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 transition cursor-pointer"
                            title="Edit Invoice"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteId(inv.id);
                            }}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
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
        </div>

        {/* Live Bill & UPI Preview */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-purple-100">
              <span className="text-xs font-bold uppercase text-purple-900">GST Tax Invoice Preview</span>
              <span className="text-xs font-mono text-gray-400">{selectedInvoice.invoiceNumber}</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Client:</span>
                <span className="font-bold text-gray-900">{selectedInvoice.clientName}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Total Contract:</span>
                <span className="font-semibold text-gray-900">₹{selectedInvoice.totalDealAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Milestone Due:</span>
                <span className="font-bold text-purple-900">₹{selectedInvoice.dueAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>CGST ({selectedInvoice.gstRate / 2}%):</span>
                <span>₹{Math.round((selectedInvoice.dueAmount * (selectedInvoice.gstRate / 2)) / 100).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>SGST ({selectedInvoice.gstRate / 2}%):</span>
                <span>₹{Math.round((selectedInvoice.dueAmount * (selectedInvoice.gstRate / 2)) / 100).toLocaleString()}</span>
              </div>
              <div className="pt-2 border-t border-purple-100 flex justify-between font-bold text-sm text-purple-950">
                <span>Gross Payable:</span>
                <span>₹{Math.round(selectedInvoice.dueAmount * (1 + selectedInvoice.gstRate / 100)).toLocaleString()}</span>
              </div>
            </div>

            {/* UPI QR Payment Block */}
            <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 text-center space-y-2">
              <div className="w-24 h-24 mx-auto bg-white p-2 rounded-lg border border-purple-200 flex items-center justify-center">
                <QrCode className="w-20 h-20 text-purple-900" />
              </div>
              <div className="text-[11px] text-gray-600">Scan via PhonePe / GPay / Paytm</div>
              <div className="text-xs font-bold text-purple-900 font-mono">bestcatering@icici</div>
            </div>

            <div className="space-y-2 pt-2">
              {selectedInvoice.status !== 'Paid' ? (
                <button 
                  onClick={() => markPaid(selectedInvoice.id)}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
                >
                  Mark Advance Received
                </button>
              ) : (
                <div className="py-2 bg-emerald-50 text-emerald-800 text-center text-xs font-bold rounded-xl border border-emerald-200">
                  ✓ Milestone Cleared
                </div>
              )}

              <button 
                onClick={() => onNotify?.(`WhatsApp invoice link sent to ${selectedInvoice.clientName}`)}
                className="w-full py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" /> Send WhatsApp Invoice & QR
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Invoice Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleFormSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {modalMode === 'add' ? 'Create Milestone Invoice' : `Edit Invoice: ${editingInv?.invoiceNumber}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunil Verma"
                  value={formData.clientName}
                  onChange={e => setFormData({ ...formData, clientName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Verma Royal Wedding Reception"
                  value={formData.eventTitle}
                  onChange={e => setFormData({ ...formData, eventTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Total Deal (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.totalDealAmount}
                    onChange={e => setFormData({ ...formData, totalDealAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Milestone Due (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.dueAmount}
                    onChange={e => setFormData({ ...formData, dueAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Stage</label>
                <select
                  value={formData.stage}
                  onChange={e => setFormData({ ...formData, stage: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                >
                  <option value="Stage 1: Advance Booking (20%)">Stage 1: Advance Booking (20%)</option>
                  <option value="Stage 2: Pre-Event Grocery Prep (50%)">Stage 2: Pre-Event Grocery Prep (50%)</option>
                  <option value="Stage 3: Event Day Balance (30%)">Stage 3: Event Day Balance (30%)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Due Date</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dec 12, 2026"
                    value={formData.dueDate}
                    onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Event Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Dec 12, 2026"
                    value={formData.eventDate}
                    onChange={e => setFormData({ ...formData, eventDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">GST Rate (%)</label>
                  <select
                    value={formData.gstRate}
                    onChange={e => setFormData({ ...formData, gstRate: Number(e.target.value), gstApplicable: Number(e.target.value) > 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  >
                    <option value={5}>5% GST (Standard)</option>
                    <option value={18}>18% GST (With ITC)</option>
                    <option value={0}>0% (No GST)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{modalMode === 'add' ? 'Save Invoice' : 'Update Invoice'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-extrabold text-base text-gray-900">Confirm Deletion</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this milestone invoice? This action cannot be reversed.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Delete Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
