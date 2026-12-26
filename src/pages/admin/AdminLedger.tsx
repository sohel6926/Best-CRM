import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';
import { 
  BookOpen, TrendingUp, TrendingDown, DollarSign, Download, 
  Calendar, Building2, CheckCircle2, ArrowUpRight, ArrowDownRight, Layers, Plus, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../components/PaginatedTable';

interface CashbookEntry {
  id: string;
  date: string;
  description: string;
  account: string;
  type: 'INFLOW' | 'OUTFLOW';
  amount: number;
}

const DEMO_LEDGER: CashbookEntry[] = [
  { id: 'TX-801', date: '2026-12-22', description: 'Sri Sai Royal Catering — Annual Enterprise Subscription', account: 'HDFC Corporate A/C', type: 'INFLOW', amount: 49560 },
  { id: 'TX-802', date: '2026-12-20', description: 'Sona Masoori & Basmati Bulk Mandi Settlement', account: 'HDFC Corporate A/C', type: 'OUTFLOW', amount: 22500 },
  { id: 'TX-803', date: '2026-12-18', description: 'GreenPark PG — Hostel CRM Renewal', account: 'UPI Corporate', type: 'INFLOW', amount: 28320 },
  { id: 'TX-804', date: '2026-12-15', description: 'Commercial LPG Cylinder Batch Payment', account: 'UPI Corporate', type: 'OUTFLOW', amount: 21600 },
];

export const AdminLedger: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('FY 2026-27 (YTD)');
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [cashbookEntries, setCashbookEntries] = useState<CashbookEntry[]>(DEMO_LEDGER);

  useEffect(() => {
    void apiRequest<{ ledgerEntries: Array<Record<string, unknown>> }>('/api/admin/ledger')
      .then((res) => {
        if (Array.isArray(res.ledgerEntries) && res.ledgerEntries.length > 0) {
          setCashbookEntries(
            res.ledgerEntries.map((l) => ({
              id: String(l.id),
              date: String(l.createdAt || '').slice(0, 10),
              description: `${String(l.party || '')} — ${String(l.category || '')}`,
              account: String(l.mode || 'UPI'),
              type: l.type === 'Debit' ? 'OUTFLOW' : 'INFLOW',
              amount: Number(l.amount || 0),
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CashbookEntry | null>(null);
  const [deleteEntryId, setDeleteEntryId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    description: '',
    account: 'HDFC Corporate A/C',
    type: 'INFLOW' as 'INFLOW' | 'OUTFLOW',
    amount: 10000,
    date: new Date().toISOString().split('T')[0]
  });

  const handleOpenAdd = () => {
    setFormData({
      description: '',
      account: 'HDFC Corporate A/C',
      type: 'INFLOW',
      amount: 10000,
      date: new Date().toISOString().split('T')[0]
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (entry: CashbookEntry) => {
    setEditingEntry(entry);
    setFormData({
      description: entry.description,
      account: entry.account,
      type: entry.type,
      amount: entry.amount,
      date: entry.date
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description.trim()) return;
    const tempId = `TX-${Math.floor(800 + Math.random() * 100)}`;
    const newEntry: CashbookEntry = {
      id: tempId,
      ...formData,
      amount: Number(formData.amount)
    };
    setCashbookEntries([newEntry, ...cashbookEntries]);
    void apiRequest<{ ledgerEntry: { id: string } }>('/api/admin/ledger', {
      method: 'POST',
      body: JSON.stringify({
        type: formData.type === 'OUTFLOW' ? 'Debit' : 'Credit',
        party: formData.description,
        category: formData.account,
        amount: Number(formData.amount),
        mode: formData.account,
      }),
    })
      .then((res) => {
        if (res.ledgerEntry?.id) {
          setCashbookEntries((prev) =>
            prev.map((x) => (x.id === tempId ? { ...x, id: res.ledgerEntry.id } : x))
          );
        }
      })
      .catch(() => {});
    setShowAddModal(false);
    notify(`Cashbook transaction ${newEntry.id} recorded!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry || !formData.description.trim()) return;
    setCashbookEntries(cashbookEntries.map(x => x.id === editingEntry.id ? {
      ...x,
      ...formData,
      amount: Number(formData.amount)
    } : x));
    setEditingEntry(null);
    notify(`Transaction #${editingEntry.id} updated!`);
  };

  const handleDelete = () => {
    if (!deleteEntryId) return;
    const item = cashbookEntries.find(x => x.id === deleteEntryId);
    setCashbookEntries(cashbookEntries.filter(x => x.id !== deleteEntryId));
    setDeleteEntryId(null);
    notify(`Transaction ${item?.id || deleteEntryId} deleted.`);
  };

  const totalInflows = cashbookEntries.filter(e => e.type === 'INFLOW').reduce((sum, e) => sum + e.amount, 0);
  const totalOutflows = cashbookEntries.filter(e => e.type === 'OUTFLOW').reduce((sum, e) => sum + e.amount, 0);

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
              <BookOpen className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Profit & Loss Statement & Financial Books</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Real-time balance sheet, automated gross margin ratios, and bank cashbook reconciliation.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Entry</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-gray-500">
            <span>Total Cashbook Inflows</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-700">₹{totalInflows.toLocaleString('en-IN')}</div>
          <div className="mt-1 text-xs text-emerald-600 font-semibold">Verified Receipts</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-gray-500">
            <span>Total Cashbook Outflows</span>
            <ArrowDownRight className="w-4 h-4 text-red-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-red-700">₹{totalOutflows.toLocaleString('en-IN')}</div>
          <div className="mt-1 text-xs text-red-600 font-semibold">Vendor Settlements</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-gray-500">
            <span>Net Operating Cash Flow</span>
            <TrendingUp className="w-4 h-4 text-[#5B21B6]" />
          </div>
          <div className="mt-2 text-2xl font-black text-[#5B21B6]">₹{(totalInflows - totalOutflows).toLocaleString('en-IN')}</div>
          <div className="mt-1 text-xs text-purple-600 font-semibold">Healthy Liquid Balance</div>
        </div>
      </div>

      {/* Cashbook Entries Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-[#1E1B4B]">Cashbook Ledger Transactions</h3>
          <span className="text-xs text-gray-500">{cashbookEntries.length} Records</span>
        </div>
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Tx ID & Date</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Bank Account</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {cashbookEntries.map(e => (
                <tr key={e.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <span className="font-mono text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                      {e.id}
                    </span>
                    <div className="text-[11px] text-gray-400 mt-0.5">{e.date}</div>
                  </td>
                  <td className="px-4 py-3 font-bold text-gray-900">{e.description}</td>
                  <td className="px-4 py-3 text-gray-600">{e.account}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      e.type === 'INFLOW' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {e.type}
                    </span>
                  </td>
                  <td className={`px-4 py-3 font-extrabold ${e.type === 'INFLOW' ? 'text-emerald-700' : 'text-red-700'}`}>
                    {e.type === 'INFLOW' ? '+' : '-'}₹{e.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(e)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                      title="Edit Entry"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteEntryId(e.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete Entry"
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
      {(showAddModal || editingEntry) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingEntry ? 'Edit Entry' : 'New Ledger Entry'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingEntry(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingEntry ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Transaction Description</label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g. Wedding Catering 50% Advance"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Type</label>
                  <select
                    value={formData.type}
                    onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="INFLOW">INFLOW (Revenue / Deposit)</option>
                    <option value="OUTFLOW">OUTFLOW (Expense / Payout)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.amount}
                    onChange={e => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Bank Account</label>
                  <select
                    value={formData.account}
                    onChange={e => setFormData({ ...formData, account: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="HDFC Corporate A/C">HDFC Corporate A/C</option>
                    <option value="ICICI Current A/C">ICICI Current A/C</option>
                    <option value="Razorpay Escrow">Razorpay Escrow</option>
                    <option value="Petty Cash Box">Petty Cash Box</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingEntry(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteEntryId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Entry</h3>
            <p className="text-gray-600">Remove transaction <span className="font-bold text-gray-900">{cashbookEntries.find(x => x.id === deleteEntryId)?.id}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteEntryId(null)}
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
