import React, { useState } from 'react';
import { 
  FileText, Plus, Search, Filter, Send, Download, 
  CheckCircle2, Clock, XCircle, ArrowRight, DollarSign, Calculator, Eye
} from 'lucide-react';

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
  status: 'Draft' | 'Sent' | 'Accepted' | 'Declined' | 'Expired';
}

export const AdminQuotations: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [quotes, setQuotes] = useState<QuotationRecord[]>([
    {
      id: 'QT-2026-108',
      clientName: 'Srikanth & Deepthi Wedding',
      phone: '+91 98490 22334',
      businessOrEvent: 'Grand Reception (N Convention, Madhapur)',
      dateCreated: '2026-11-26',
      validUntil: '2026-12-05',
      itemsOrScope: 'Royal Telugu Buffet (18 Items + 4 Live Counters + Desserts)',
      totalGuestsOrUnits: 1600,
      ratePerUnit: 550,
      subtotal: 880000,
      gstAmount: 44000, // 5% catering GST
      totalQuoteAmount: 924000,
      estimatedMarginPercent: 38.5,
      status: 'Accepted'
    },
    {
      id: 'QT-2026-109',
      clientName: 'Wipro Technologies (Annual Corporate Gala)',
      phone: '+91 97011 88776',
      businessOrEvent: 'Corporate Dinner & Cocktail (300 Pax)',
      dateCreated: '2026-11-27',
      validUntil: '2026-12-07',
      itemsOrScope: 'Executive Pan-Asian & Hyderabadi Fusion (Live Chaat + Biryani)',
      totalGuestsOrUnits: 300,
      ratePerUnit: 750,
      subtotal: 225000,
      gstAmount: 11250,
      totalQuoteAmount: 236250,
      estimatedMarginPercent: 42.0,
      status: 'Sent'
    },
    {
      id: 'QT-2026-110',
      clientName: 'Vijetha Supermarkets Khata Supply',
      phone: '+91 99881 22334',
      businessOrEvent: 'Monthly Podi & Pickle Retail Jars (20 Outlets)',
      dateCreated: '2026-11-20',
      validUntil: '2026-11-30',
      itemsOrScope: 'Assorted 250g Glass Jars (Avakaya + Nalla Karam 1,500 units)',
      totalGuestsOrUnits: 1500,
      ratePerUnit: 140,
      subtotal: 210000,
      gstAmount: 25200, // 12% GST
      totalQuoteAmount: 235200,
      estimatedMarginPercent: 32.0,
      status: 'Accepted'
    },
    {
      id: 'QT-2026-111',
      clientName: 'Dr. Suresh Reddy (Housewarming)',
      phone: '+91 94411 33221',
      businessOrEvent: 'Griha Pravesham Traditional Lunch (Gandipet)',
      dateCreated: '2026-11-28',
      validUntil: '2026-12-03',
      itemsOrScope: 'Traditional Plantain Leaf Feast (Brahmin Style Pure Veg)',
      totalGuestsOrUnits: 250,
      ratePerUnit: 420,
      subtotal: 105000,
      gstAmount: 5250,
      totalQuoteAmount: 110250,
      estimatedMarginPercent: 36.0,
      status: 'Draft'
    }
  ]);

  // Modal Calculator Form State
  const [client, setClient] = useState('');
  const [phone, setPhone] = useState('');
  const [scope, setScope] = useState('');
  const [units, setUnits] = useState(500);
  const [unitRate, setUnitRate] = useState(480);
  const [gstPercent, setGstPercent] = useState(5);

  const subtotalCalc = units * unitRate;
  const gstCalc = Math.round((subtotalCalc * gstPercent) / 100);
  const totalCalc = subtotalCalc + gstCalc;

  const handleCreateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client || !phone) return;
    const newQ: QuotationRecord = {
      id: `QT-2026-${Math.floor(100 + Math.random() * 900)}`,
      clientName: client,
      phone,
      businessOrEvent: scope || 'Commercial Quote',
      dateCreated: new Date().toISOString().split('T')[0],
      validUntil: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
      itemsOrScope: 'Standard Industry Scope & Inclusions',
      totalGuestsOrUnits: units,
      ratePerUnit: unitRate,
      subtotal: subtotalCalc,
      gstAmount: gstCalc,
      totalQuoteAmount: totalCalc,
      estimatedMarginPercent: 37.5,
      status: 'Sent'
    };
    setQuotes([newQ, ...quotes]);
    setShowModal(false);
    setClient('');
    setPhone('');
    notify(`Quotation ${newQ.id} for ₹${totalCalc.toLocaleString('en-IN')} created and sent via WhatsApp!`);
  };

  const filtered = quotes.filter(q => {
    const matchesSearch = q.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          q.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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
              <FileText className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Quotation & Proposal Engine</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Create professional business quotations with automatic plate costing, GST tax breakdown, and instant WhatsApp PDF sharing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Quote</span>
        </button>
      </div>

      {/* Summary Scorecards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Pipeline Quote Value</span>
          <div className="text-xl font-extrabold text-[#1E1B4B] mt-1">
            ₹{quotes.reduce((sum, q) => sum + q.totalQuoteAmount, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">{quotes.length} Total Quotes</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Accepted & Booked</span>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">
            ₹{quotes.filter(q => q.status === 'Accepted').reduce((sum, q) => sum + q.totalQuoteAmount, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">High 67% Win Rate</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Awaiting Client Response</span>
          <div className="text-xl font-extrabold text-[#5B21B6] mt-1">
            {quotes.filter(q => q.status === 'Sent').length} Active Proposals
          </div>
          <span className="text-[11px] text-gray-400">Follow-up due</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Average Blended Margin</span>
          <div className="text-xl font-extrabold text-gray-900 mt-1">37.1%</div>
          <span className="text-[11px] text-emerald-700 font-bold">Above 35% target</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by client or Quote ID..."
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
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Quote #</th>
                <th className="px-4 py-3">Client & Event / Scope</th>
                <th className="px-4 py-3">Volume / Units</th>
                <th className="px-4 py-3">Quote Value (with GST)</th>
                <th className="px-4 py-3">Margin %</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(q => (
                <tr key={q.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-[#5B21B6]">{q.id}</div>
                    <div className="text-[10px] text-gray-400">Valid: {q.validUntil}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-gray-900">{q.clientName}</div>
                    <div className="text-[11px] text-gray-500 max-w-xs truncate">{q.businessOrEvent}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-800">{q.totalGuestsOrUnits.toLocaleString('en-IN')} units</div>
                    <div className="text-[10px] text-gray-400">@ ₹{q.ratePerUnit}/unit</div>
                  </td>
                  <td className="px-4 py-3 font-extrabold text-gray-900">
                    <div>₹{q.totalQuoteAmount.toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-gray-400">GST: ₹{q.gstAmount.toLocaleString('en-IN')}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {q.estimatedMarginPercent}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      q.status === 'Accepted' ? 'bg-emerald-100 text-emerald-800' :
                      q.status === 'Sent' ? 'bg-purple-100 text-[#5B21B6]' :
                      q.status === 'Draft' ? 'bg-amber-100 text-amber-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {q.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => notify(`PDF Proposal voucher sent via WhatsApp to ${q.clientName} (${q.phone})`)}
                      className="text-xs font-bold text-[#25D366] hover:underline cursor-pointer"
                    >
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => notify(`Downloaded quote PDF file for ${q.id}`)}
                      className="text-xs font-bold text-[#5B21B6] hover:underline cursor-pointer"
                    >
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: New Quote */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#5B21B6]" />
              Generate Commercial Quotation
            </h3>
            <form onSubmit={handleCreateQuote} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Client / Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hyderabad Pharma Conclave"
                    value={client}
                    onChange={(e) => setClient(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">WhatsApp Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98480 00000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Event / Contract Scope Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 500 Plates Wedding Dinner with Live Counters"
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Plates / Units</label>
                  <input
                    type="number"
                    value={units}
                    onChange={(e) => setUnits(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Rate / Unit (₹)</label>
                  <input
                    type="number"
                    value={unitRate}
                    onChange={(e) => setUnitRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">GST Tax Slab</label>
                  <select
                    value={gstPercent}
                    onChange={(e) => setGstPercent(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                  >
                    <option value={5}>5% (Catering / Food)</option>
                    <option value={12}>12% (Pickles / Hotel)</option>
                    <option value={18}>18% (Software / Event)</option>
                    <option value={0}>0% (Tax Exempt)</option>
                  </select>
                </div>
              </div>

              {/* Instant Auto-Calculation Card */}
              <div className="p-3 bg-purple-50 rounded-xl border border-purple-100 text-xs space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>Taxable Subtotal:</span>
                  <span className="font-bold text-gray-900">₹{subtotalCalc.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST Tax ({gstPercent}%):</span>
                  <span className="font-bold text-purple-800">+₹{gstCalc.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-[#1E1B4B] pt-1 border-t border-purple-200">
                  <span>Grand Total Quote:</span>
                  <span>₹{totalCalc.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white text-xs font-bold rounded-xl hover:bg-[#4C1D95] cursor-pointer"
                >
                  Create & Send WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
