import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  FileText, Plus, Search, Share2, Printer, 
  CheckCircle2, Clock, Calculator, ArrowRight, UserCheck, Calendar,
  Edit3, Trash2, X, Save
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface CateringQuote {
  id: string;
  quoteNumber: string;
  clientName: string;
  clientPhone: string;
  functionType: 'Wedding Muhurtham' | 'Reception' | 'Sangeet Party' | 'Corporate Gala' | 'Housewarming';
  eventDate: string;
  guestCount: number;
  packageType: 'Gold Royal Thali' | 'Platinum Nawabi Feast' | 'Silver Classic Buffet' | 'Telugu Brahmin Bhojanam';
  plateRate: number;
  liveCountersAddOn: number;
  subtotal: number;
  gstRate: number; // 5%
  totalAmount: number;
  status: 'Draft' | 'Sent' | 'Negotiating' | 'Accepted' | 'Declined';
  validUntil: string;
}

const INITIAL_QUOTES: CateringQuote[] = [
  {
    id: 'Q-901',
    quoteNumber: 'QUO-2026-081',
    clientName: 'Suresh Varma & Family',
    clientPhone: '+91 98490 22334',
    functionType: 'Wedding Muhurtham',
    eventDate: '2026-04-18',
    guestCount: 1500,
    packageType: 'Platinum Nawabi Feast',
    plateRate: 650,
    liveCountersAddOn: 45000,
    subtotal: 1020000,
    gstRate: 51000, // 5%
    totalAmount: 1071000,
    status: 'Sent',
    validUntil: '2026-03-10',
  },
  {
    id: 'Q-902',
    quoteNumber: 'QUO-2026-082',
    clientName: 'Dr. Ananya Reddy',
    clientPhone: '+91 97001 44552',
    functionType: 'Reception',
    eventDate: '2026-04-22',
    guestCount: 800,
    packageType: 'Gold Royal Thali',
    plateRate: 550,
    liveCountersAddOn: 30000,
    subtotal: 470000,
    gstRate: 23500,
    totalAmount: 493500,
    status: 'Accepted',
    validUntil: '2026-03-15',
  },
  {
    id: 'Q-903',
    quoteNumber: 'QUO-2026-083',
    clientName: 'Deloitte Alumni Hyderabad Chapter',
    clientPhone: '+91 99882 33412',
    functionType: 'Corporate Gala',
    eventDate: '2026-03-30',
    guestCount: 400,
    packageType: 'Silver Classic Buffet',
    plateRate: 420,
    liveCountersAddOn: 15000,
    subtotal: 183000,
    gstRate: 9150,
    totalAmount: 192150,
    status: 'Negotiating',
    validUntil: '2026-03-05',
  },
  {
    id: 'Q-904',
    quoteNumber: 'QUO-2026-084',
    clientName: 'Venkatesh Rao (Retired Chief Engineer)',
    clientPhone: '+91 94401 99221',
    functionType: 'Housewarming',
    eventDate: '2026-05-02',
    guestCount: 300,
    packageType: 'Telugu Brahmin Bhojanam',
    plateRate: 380,
    liveCountersAddOn: 10000,
    subtotal: 124000,
    gstRate: 6200,
    totalAmount: 130200,
    status: 'Draft',
    validUntil: '2026-03-25',
  },
];

export const CateringQuotes: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [quotes, setQuotes] = useSyncedCrmState<CateringQuote>('catering-crm', 'quotes', INITIAL_QUOTES);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingQuote, setEditingQuote] = useState<CateringQuote | null>(null);
  const [deleteQuoteId, setDeleteQuoteId] = useState<string | null>(null);

  const [newQuote, setNewQuote] = useState({
    clientName: '',
    clientPhone: '',
    functionType: 'Wedding Muhurtham' as CateringQuote['functionType'],
    eventDate: '2026-04-15',
    guestCount: 500,
    packageType: 'Gold Royal Thali' as CateringQuote['packageType'],
    plateRate: 550,
    liveCountersAddOn: 25000,
  });

  const handleCreateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuote.clientName.trim()) return;

    const baseCost = Number(newQuote.guestCount) * Number(newQuote.plateRate);
    const sub = baseCost + Number(newQuote.liveCountersAddOn);
    const gst = Math.round(sub * 0.05);
    const total = sub + gst;

    const quote: CateringQuote = {
      id: `Q-${Date.now()}`,
      quoteNumber: `QUO-2026-0${quotes.length + 85}`,
      clientName: newQuote.clientName,
      clientPhone: newQuote.clientPhone || '+91 98480 00000',
      functionType: newQuote.functionType,
      eventDate: newQuote.eventDate,
      guestCount: Number(newQuote.guestCount),
      packageType: newQuote.packageType,
      plateRate: Number(newQuote.plateRate),
      liveCountersAddOn: Number(newQuote.liveCountersAddOn),
      subtotal: sub,
      gstRate: gst,
      totalAmount: total,
      status: 'Sent',
      validUntil: '2026-04-01',
    };

    setQuotes(prev => [quote, ...prev]);
    setShowCreateModal(false);
    onNotify?.(`Quotation ${quote.quoteNumber} created and ready to dispatch!`);
  };

  const handleUpdateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuote) return;

    const baseCost = Number(editingQuote.guestCount) * Number(editingQuote.plateRate);
    const sub = baseCost + Number(editingQuote.liveCountersAddOn);
    const gst = Math.round(sub * 0.05);
    const total = sub + gst;

    const updated = {
      ...editingQuote,
      subtotal: sub,
      gstRate: gst,
      totalAmount: total,
    };

    setQuotes(prev => prev.map(q => q.id === updated.id ? updated : q));
    setEditingQuote(null);
    onNotify?.(`Quotation ${updated.quoteNumber} updated successfully!`);
  };

  const handleDeleteQuote = (id: string) => {
    const q = quotes.find(item => item.id === id);
    setQuotes(prev => prev.filter(item => item.id !== id));
    setDeleteQuoteId(null);
    onNotify?.(`Quotation ${q?.quoteNumber || id} removed successfully!`);
  };

  const sendWhatsAppQuote = (q: CateringQuote) => {
    const text = `🍽️ *CATERING PROPOSAL & QUOTATION*\n\n*Quote No:* ${q.quoteNumber}\n*Client:* ${q.clientName}\n*Occasion:* ${q.functionType}\n*Date:* ${q.eventDate}\n*Pax:* ${q.guestCount} Guests\n*Menu Package:* ${q.packageType} (@ ₹${q.plateRate}/plate)\n*Live Counters:* ₹${q.liveCountersAddOn.toLocaleString('en-IN')}\n*Total (Incl. 5% GST):* ₹${q.totalAmount.toLocaleString('en-IN')}\n\n_Valid until: ${q.validUntil}_`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    onNotify?.(`Proposal ${q.quoteNumber} sent to ${q.clientName} via WhatsApp!`);
  };

  const filteredQuotes = quotes.filter(q => {
    const matchStatus = filterStatus === 'All' || q.status === filterStatus;
    const matchSearch = q.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        q.quoteNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        q.functionType.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            Commercial Proposals
          </div>
          <h1 className="text-2xl font-black">Quotations & Menu Proposals</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Build customized per-plate wedding proposals, calculate live food counters, and send instant WhatsApp quotes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Create New Quote
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Active Quotes</span>
          <p className="text-2xl font-black text-gray-900 mt-1">{quotes.length}</p>
          <span className="text-[10px] text-purple-600 font-semibold">Pipelines active</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Accepted / Booked</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {quotes.filter(q => q.status === 'Accepted').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Converted to contracts</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Awaiting Client Reply</span>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {quotes.filter(q => q.status === 'Sent' || q.status === 'Negotiating').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Follow-up due</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-purple-100 shadow-2xs">
          <span className="text-[11px] font-bold text-purple-900 uppercase">Pipeline Value</span>
          <p className="text-2xl font-black text-purple-900 mt-1">
            ₹{(quotes.reduce((acc, q) => acc + q.totalAmount, 0) / 100000).toFixed(1)}L
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Potential GMV</span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {['All', 'Draft', 'Sent', 'Negotiating', 'Accepted'].map(st => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                filterStatus === st
                  ? 'bg-purple-900 text-white shadow-2xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search client or quote #..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
          />
        </div>
      </div>

      {/* Quotes Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Quote Details</th>
                <th className="p-3.5">Function & Date</th>
                <th className="p-3.5">Guest Pax & Package</th>
                <th className="p-3.5">Total (Incl. GST)</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
              {filteredQuotes.map(q => (
                <tr key={q.id} className="hover:bg-purple-50/40 transition">
                  <td className="p-3.5">
                    <span className="font-extrabold text-purple-900">{q.quoteNumber}</span>
                    <div className="font-bold text-gray-900 text-sm mt-0.5">{q.clientName}</div>
                    <div className="text-[11px] text-gray-400">{q.clientPhone}</div>
                  </td>

                  <td className="p-3.5">
                    <div className="font-bold text-gray-800">{q.functionType}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-purple-600" />
                      {q.eventDate}
                    </div>
                  </td>

                  <td className="p-3.5">
                    <div className="font-bold text-gray-900">{q.packageType}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      {q.guestCount} Plates @ ₹{q.plateRate}/plate
                    </div>
                  </td>

                  <td className="p-3.5">
                    <div className="font-black text-gray-900 text-sm">
                      ₹{q.totalAmount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-gray-400">
                      Base ₹{q.subtotal.toLocaleString('en-IN')} + 5% GST
                    </div>
                  </td>

                  <td className="p-3.5">
                    <span className={`px-2.5 py-1 rounded-xl text-[10px] font-bold ${
                      q.status === 'Accepted'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : q.status === 'Sent'
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : q.status === 'Negotiating'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {q.status}
                    </span>
                  </td>

                  <td className="p-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => sendWhatsAppQuote(q)}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-2xs"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>Send</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => { window.print(); onNotify?.(`Quotation ${q.quoteNumber} printed!`); }}
                        className="p-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-600"
                        title="Print Quote"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingQuote(q)}
                        className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6]"
                        title="Edit Quote"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteQuoteId(q.id)}
                        className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"
                        title="Delete Quote"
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

      {/* Create Quote Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreateQuote} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Create New Proposal Quote</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Client Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Venkat Reddy"
                    value={newQuote.clientName}
                    onChange={e => setNewQuote({ ...newQuote, clientName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98480 12345"
                    value={newQuote.clientPhone}
                    onChange={e => setNewQuote({ ...newQuote, clientPhone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Function Occasion</label>
                  <select
                    value={newQuote.functionType}
                    onChange={e => setNewQuote({ ...newQuote, functionType: e.target.value as CateringQuote['functionType'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Wedding Muhurtham">Wedding Muhurtham</option>
                    <option value="Reception">Reception</option>
                    <option value="Sangeet Party">Sangeet Party</option>
                    <option value="Corporate Gala">Corporate Gala</option>
                    <option value="Housewarming">Housewarming</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Event Date</label>
                  <input
                    type="date"
                    value={newQuote.eventDate}
                    onChange={e => setNewQuote({ ...newQuote, eventDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Guest Plates</label>
                  <input
                    type="number"
                    min="50"
                    value={newQuote.guestCount}
                    onChange={e => setNewQuote({ ...newQuote, guestCount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Plate Rate (₹)</label>
                  <input
                    type="number"
                    min="200"
                    value={newQuote.plateRate}
                    onChange={e => setNewQuote({ ...newQuote, plateRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Live Stalls (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={newQuote.liveCountersAddOn}
                    onChange={e => setNewQuote({ ...newQuote, liveCountersAddOn: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="p-3 bg-purple-50 rounded-xl space-y-1">
                <div className="flex justify-between font-medium text-gray-600">
                  <span>Plates Subtotal:</span>
                  <span>₹{(newQuote.guestCount * newQuote.plateRate).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between font-black text-gray-900 text-sm">
                  <span>Grand Total (Est. 5% GST included):</span>
                  <span className="text-purple-900">
                    ₹{Math.round(((newQuote.guestCount * newQuote.plateRate) + Number(newQuote.liveCountersAddOn)) * 1.05).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Generate Quote
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Quote Modal */}
      {editingQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdateQuote} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Edit Quote: {editingQuote.quoteNumber}</h3>
              <button
                type="button"
                onClick={() => setEditingQuote(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Client Name</label>
                  <input
                    type="text"
                    required
                    value={editingQuote.clientName}
                    onChange={e => setEditingQuote({ ...editingQuote, clientName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={editingQuote.clientPhone}
                    onChange={e => setEditingQuote({ ...editingQuote, clientPhone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Function Occasion</label>
                  <select
                    value={editingQuote.functionType}
                    onChange={e => setEditingQuote({ ...editingQuote, functionType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Wedding Muhurtham">Wedding Muhurtham</option>
                    <option value="Reception">Reception</option>
                    <option value="Sangeet Party">Sangeet Party</option>
                    <option value="Corporate Gala">Corporate Gala</option>
                    <option value="Housewarming">Housewarming</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Event Date</label>
                  <input
                    type="date"
                    required
                    value={editingQuote.eventDate}
                    onChange={e => setEditingQuote({ ...editingQuote, eventDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Guests</label>
                  <input
                    type="number"
                    min="50"
                    required
                    value={editingQuote.guestCount}
                    onChange={e => setEditingQuote({ ...editingQuote, guestCount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Plate Rate (₹)</label>
                  <input
                    type="number"
                    min="150"
                    required
                    value={editingQuote.plateRate}
                    onChange={e => setEditingQuote({ ...editingQuote, plateRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Live Stalls (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingQuote.liveCountersAddOn}
                    onChange={e => setEditingQuote({ ...editingQuote, liveCountersAddOn: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Status</label>
                <select
                  value={editingQuote.status}
                  onChange={e => setEditingQuote({ ...editingQuote, status: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                >
                  <option value="Draft">Draft</option>
                  <option value="Sent">Sent</option>
                  <option value="Negotiating">Negotiating</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Declined">Declined</option>
                </select>
              </div>

              <div className="p-3 bg-purple-50 rounded-xl space-y-1">
                <div className="flex justify-between font-black text-gray-900 text-sm">
                  <span>Grand Total (Est. 5% GST included):</span>
                  <span className="text-purple-900">
                    ₹{Math.round(((editingQuote.guestCount * editingQuote.plateRate) + Number(editingQuote.liveCountersAddOn)) * 1.05).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingQuote(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteQuoteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-extrabold text-base text-gray-900">Confirm Deletion</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this quotation? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteQuoteId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteQuote(deleteQuoteId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Delete Quote
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
