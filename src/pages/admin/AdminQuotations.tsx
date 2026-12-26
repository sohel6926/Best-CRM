import React, { useEffect, useState } from 'react';
import { 
  FileText, Plus, Search, Filter, Send, Download, 
  CheckCircle2, Clock, XCircle, ArrowRight, DollarSign, Calculator, Eye, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../components/PaginatedTable';
import { apiRequest } from '../../lib/api';

interface QuotationRecord {
  id: string;
  clientName: string;
  phone: string;
  businessOrEvent: string;
  dateCreated: string;
  validUntil: string;
  itemsOrScope: string;
  totalGuestsOrUnits: number;
  ratePerUnit: number;
  subtotal: number;
  gstAmount: number;
  totalQuoteAmount: number;
  estimatedMarginPercent: number;
  version?: number;
  acceptedMeta?: string;
  status: 'Draft' | 'Sent' | 'Viewed' | 'Accepted' | 'Declined' | 'Expired';
}

const DEMO_QUOTES: QuotationRecord[] = [
  { id: 'QT-2026-01', clientName: 'M. Varma Caterers', phone: '9849022334', businessOrEvent: 'Catering CRM + Mobile App Bundle', dateCreated: '2026-12-18', validUntil: '2026-12-31', itemsOrScope: 'Multi-kitchen Catering Suite (20 Users)', totalGuestsOrUnits: 12, ratePerUnit: 3500, subtotal: 42000, gstAmount: 7560, totalQuoteAmount: 49560, estimatedMarginPercent: 72, version: 1, status: 'Accepted' },
  { id: 'QT-2026-02', clientName: 'UrbanStay Hostels', phone: '9700144556', businessOrEvent: '350-Bed Hostel CRM Onboarding', dateCreated: '2026-12-20', validUntil: '2027-01-10', itemsOrScope: 'Hostel Rooms, Mess & Biometric Gate-Pass', totalGuestsOrUnits: 12, ratePerUnit: 2000, subtotal: 24000, gstAmount: 4320, totalQuoteAmount: 28320, estimatedMarginPercent: 68, version: 1, status: 'Sent' },
  { id: 'QT-2026-03', clientName: 'Godavari Pickles Co.', phone: '9988277665', businessOrEvent: 'Pickle & Export CRM Annual', dateCreated: '2026-12-21', validUntil: '2027-01-15', itemsOrScope: 'Jaadi Curing, Wholesale & NRI Export Desk', totalGuestsOrUnits: 12, ratePerUnit: 1500, subtotal: 18000, gstAmount: 3240, totalQuoteAmount: 21240, estimatedMarginPercent: 64, version: 1, status: 'Viewed' },
];

export const AdminQuotations: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingQuote, setEditingQuote] = useState<QuotationRecord | null>(null);
  const [deleteQuoteId, setDeleteQuoteId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [quotes, setQuotes] = useState<QuotationRecord[]>(DEMO_QUOTES);

  useEffect(() => {
    void apiRequest<{ quotations: Array<Record<string, unknown>> }>('/api/admin/quotations')
      .then((res) => {
        if (Array.isArray(res.quotations) && res.quotations.length > 0) {
          setQuotes(
            res.quotations.map((q) => ({
              id: String(q.code || q.id),
              clientName: String(q.clientName || ''),
              phone: String(q.phone || ''),
              businessOrEvent: String(q.businessOrEvent || ''),
              dateCreated: String(q.createdAt || '').slice(0, 10),
              validUntil: String(q.validUntil || '').slice(0, 10),
              itemsOrScope: String(q.itemsOrScope || ''),
              totalGuestsOrUnits: Number(q.totalGuestsOrUnits || 0),
              ratePerUnit: Number(q.ratePerUnit || 0),
              subtotal: Number(q.subtotal || 0),
              gstAmount: Number(q.gstAmount || 0),
              totalQuoteAmount: Number(q.totalQuoteAmount || 0),
              estimatedMarginPercent: Number(q.estimatedMarginPercent || 0),
              version: Number(q.version || 1),
              acceptedMeta: q.acceptedMeta ? String(q.acceptedMeta) : undefined,
              status: (q.status as QuotationRecord['status']) || 'Draft',
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const [formData, setFormData] = useState<Omit<QuotationRecord, 'id' | 'subtotal' | 'gstAmount' | 'totalQuoteAmount'>>({
    clientName: '',
    phone: '+91 ',
    businessOrEvent: '',
    dateCreated: new Date().toISOString().split('T')[0],
    validUntil: '2026-12-15',
    itemsOrScope: '',
    totalGuestsOrUnits: 500,
    ratePerUnit: 500,
    estimatedMarginPercent: 38,
    status: 'Draft'
  });

  const handleOpenAdd = () => {
    setFormData({
      clientName: '',
      phone: '+91 ',
      businessOrEvent: '',
      dateCreated: new Date().toISOString().split('T')[0],
      validUntil: '2026-12-15',
      itemsOrScope: 'Royal Buffet (16 Items + 2 Live Counters)',
      totalGuestsOrUnits: 500,
      ratePerUnit: 500,
      estimatedMarginPercent: 38,
      status: 'Draft'
    });
    setShowModal(true);
  };

  const handleOpenEdit = (q: QuotationRecord) => {
    setEditingQuote(q);
    setFormData({
      clientName: q.clientName,
      phone: q.phone,
      businessOrEvent: q.businessOrEvent,
      dateCreated: q.dateCreated,
      validUntil: q.validUntil,
      itemsOrScope: q.itemsOrScope,
      totalGuestsOrUnits: q.totalGuestsOrUnits,
      ratePerUnit: q.ratePerUnit,
      estimatedMarginPercent: q.estimatedMarginPercent,
      status: q.status
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientName.trim()) return;
    const subtotal = formData.totalGuestsOrUnits * formData.ratePerUnit;
    const gstAmount = Math.round(subtotal * 0.05);
    const tempId = `QT-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newQ: QuotationRecord = {
      id: tempId,
      ...formData,
      subtotal,
      gstAmount,
      totalQuoteAmount: subtotal + gstAmount
    };
    setQuotes([newQ, ...quotes]);
    void apiRequest<{ quotation: { id: string; code: string } }>('/api/admin/quotations', {
      method: 'POST',
      body: JSON.stringify({
        clientName: formData.clientName,
        phone: formData.phone,
        businessOrEvent: formData.businessOrEvent,
        itemsOrScope: formData.itemsOrScope,
        totalGuestsOrUnits: Number(formData.totalGuestsOrUnits),
        ratePerUnit: Number(formData.ratePerUnit),
        estimatedMarginPercent: Number(formData.estimatedMarginPercent),
      }),
    })
      .then((res) => {
        if (res.quotation?.code) {
          setQuotes((prev) =>
            prev.map((q) => (q.id === tempId ? { ...q, id: res.quotation.code } : q))
          );
        }
      })
      .catch(() => {});
    setShowModal(false);
    notify(`Quotation ${newQ.id} created for ${newQ.clientName}`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuote || !formData.clientName.trim()) return;
    const subtotal = formData.totalGuestsOrUnits * formData.ratePerUnit;
    const gstAmount = Math.round(subtotal * 0.05);
    setQuotes(quotes.map(q => q.id === editingQuote.id ? {
      ...q,
      ...formData,
      subtotal,
      gstAmount,
      totalQuoteAmount: subtotal + gstAmount
    } : q));
    setEditingQuote(null);
    notify(`Quotation ${editingQuote.id} updated successfully`);
  };

  const handleDelete = () => {
    if (!deleteQuoteId) return;
    const q = quotes.find(x => x.id === deleteQuoteId);
    setQuotes(quotes.filter(x => x.id !== deleteQuoteId));
    setDeleteQuoteId(null);
    notify(`Quotation ${q?.id || deleteQuoteId} removed.`);
  };

  const filtered = quotes.filter(q => {
    const matchesSearch = q.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          q.businessOrEvent.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          q.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl shadow-xs flex items-center justify-between animate-in fade-in">
          <span>{notification}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <FileText className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Quotation Management & Cost Estimator</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Build bespoke event proposals with dynamic margin simulation, 5% / 18% GST calculation, and instant PDF delivery.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Quote</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search quotation ID, client name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Accepted', 'Sent', 'Draft', 'Declined'].map(st => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                statusFilter === st 
                  ? 'bg-[#5B21B6] text-white shadow-xs' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Quotations Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Quote ID & Client</th>
                <th className="px-4 py-3">Event / Service Scope</th>
                <th className="px-4 py-3">Rate Breakdown</th>
                <th className="px-4 py-3">Total Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(q => (
                <tr key={q.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                        {q.id}
                      </span>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-700">
                        v{q.version || 1}
                      </span>
                    </div>
                    <div className="font-extrabold text-[#1E1B4B] mt-1">{q.clientName}</div>
                    <div className="text-[11px] text-gray-400">{q.phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-900">{q.businessOrEvent}</div>
                    <div className="text-[11px] text-gray-500 truncate max-w-xs">{q.itemsOrScope}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-900">{q.totalGuestsOrUnits} units @ ₹{q.ratePerUnit}</div>
                    <div className={`text-[11px] font-semibold ${q.estimatedMarginPercent < 20 ? 'text-rose-600' : 'text-purple-700'}`}>
                      {q.estimatedMarginPercent}% Margin {q.estimatedMarginPercent < 20 ? '• Needs Approval' : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-gray-900">₹{q.totalQuoteAmount.toLocaleString('en-IN')}</div>
                    <div className="text-[11px] text-gray-400">GST: ₹{q.gstAmount.toLocaleString('en-IN')}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      q.status === 'Accepted' ? 'bg-emerald-100 text-emerald-800' :
                      q.status === 'Sent' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {q.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    {q.status !== 'Accepted' && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuotes(quotes.map(x => x.id === q.id ? { ...x, status: 'Accepted', acceptedMeta: `Accepted online by ${q.clientName} (${new Date().toLocaleDateString('en-IN')})` } : x));
                          notify(`Quotation ${q.id} v${q.version || 1} accepted online & frozen!`);
                        }}
                        className="px-2 py-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
                        title="Simulate Customer Online Acceptance"
                      >
                        Accept Link
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const nextVer = (q.version || 1) + 1;
                        setQuotes([{ ...q, id: `${q.id.split('-v')[0]}-v${nextVer}`, version: nextVer, status: 'Draft' }, ...quotes]);
                        notify(`Created v${nextVer} of ${q.id} (old version preserved)`);
                      }}
                      className="px-2 py-1 text-[10px] font-bold text-[#5B21B6] bg-purple-50 hover:bg-purple-100 rounded-lg cursor-pointer"
                      title="Create New Version"
                    >
                      +v{(q.version || 1) + 1}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(q)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                      title="Edit Quote"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteQuoteId(q.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete Quote"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </PaginatedTable>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {(showModal || editingQuote) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingQuote ? 'Edit Quotation' : 'New Quotation'}</h3>
              <button onClick={() => { setShowModal(false); setEditingQuote(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingQuote ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Client / Event Name</label>
                <input
                  type="text"
                  required
                  value={formData.clientName}
                  onChange={e => setFormData({ ...formData, clientName: e.target.value })}
                  placeholder="e.g. Srikanth & Deepthi Wedding"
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
                  <label className="font-bold text-gray-700">Event / Context</label>
                  <input
                    type="text"
                    required
                    value={formData.businessOrEvent}
                    onChange={e => setFormData({ ...formData, businessOrEvent: e.target.value })}
                    placeholder="e.g. Grand Reception (N Convention)"
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Items / Scope Summary</label>
                <input
                  type="text"
                  required
                  value={formData.itemsOrScope}
                  onChange={e => setFormData({ ...formData, itemsOrScope: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Units / Pax</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.totalGuestsOrUnits}
                    onChange={e => setFormData({ ...formData, totalGuestsOrUnits: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Rate / Unit (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.ratePerUnit}
                    onChange={e => setFormData({ ...formData, ratePerUnit: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Margin (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.estimatedMarginPercent}
                    onChange={e => setFormData({ ...formData, estimatedMarginPercent: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Status</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="Draft">Draft</option>
                  <option value="Sent">Sent</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Declined">Declined</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingQuote(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Quote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteQuoteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Quotation</h3>
            <p className="text-gray-600">Remove quote <span className="font-bold text-gray-900">{quotes.find(q => q.id === deleteQuoteId)?.clientName}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteQuoteId(null)}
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
