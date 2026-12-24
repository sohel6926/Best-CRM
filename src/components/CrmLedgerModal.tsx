import React, { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Plus,
  RefreshCw,
  ArrowLeft,
  ShieldAlert,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';

interface LedgerEntryRecord {
  id: string;
  type: 'Credit' | 'Debit' | string;
  party: string;
  category: string;
  amount: number;
  mode: string;
  reference?: string | null;
  createdAt?: string;
}

interface CrmLedgerModalProps {
  open: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

const PAYMENT_MODES = ['UPI', 'Cash', 'Bank Transfer', 'Card', 'Cheque'] as const;

export function CrmLedgerModal({
  open,
  onClose,
  onNotify,
}: CrmLedgerModalProps) {
  const [entries, setEntries] = useState<LedgerEntryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Credit' | 'Debit'>('All');

  // Create form
  const [showCreate, setShowCreate] = useState(false);
  const [type, setType] = useState<'Credit' | 'Debit'>('Credit');
  const [party, setParty] = useState('');
  const [category, setCategory] = useState('Sales');
  const [amount, setAmount] = useState('1000');
  const [mode, setMode] = useState<string>('UPI');
  const [reference, setReference] = useState('');

  const fetchEntries = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ ledgerEntries: LedgerEntryRecord[] }>(
        '/api/admin/ledger',
      );
      setEntries(res.ledgerEntries || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ledger entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void fetchEntries();
    }
  }, [open]);

  if (!open) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ ledgerEntry: LedgerEntryRecord }>(
        '/api/admin/ledger',
        {
          method: 'POST',
          body: JSON.stringify({
            type,
            party: party.trim(),
            category: category.trim(),
            amount: Number(amount),
            mode,
            reference: reference.trim() || undefined,
          }),
        },
      );
      setEntries((prev) => [res.ledgerEntry, ...prev]);
      onNotify?.(`Recorded ${res.ledgerEntry.type} ₹${res.ledgerEntry.amount.toLocaleString('en-IN')}`);
      setParty('');
      setCategory(type === 'Credit' ? 'Sales' : 'Purchase Payment');
      setAmount('1000');
      setReference('');
      setShowCreate(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record ledger entry');
    } finally {
      setSubmitting(false);
    }
  };

  const totalCredit = entries
    .filter((e) => e.type === 'Credit')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const totalDebit = entries
    .filter((e) => e.type === 'Debit')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const netBalance = totalCredit - totalDebit;

  const filtered = entries.filter((e) =>
    filterType === 'All' ? true : e.type === filterType,
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] overflow-y-auto">
      <div className="sticky top-0 z-10 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6 shadow-2xs">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-[#FAF8FF] px-3 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#EDE9FE] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showCreate ? 'Close Form' : 'New Entry'}</span>
            </button>
            <button
              type="button"
              onClick={() => void fetchEntries()}
              className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
        <div className="rounded-2xl bg-gradient-to-r from-[#1E1B4B] to-[#0F766E] text-white p-5 sm:p-6 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black">Cashbook &amp; Money Register</h2>
            <p className="text-xs text-teal-100 mt-0.5">
              All money received (Credit) and money paid out (Debit) in one place.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-2xs space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
              <span className="text-[11px] font-bold text-emerald-700 uppercase">Total Credit</span>
              <p className="text-lg font-black text-emerald-900 mt-0.5">
                ₹{totalCredit.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
              <span className="text-[11px] font-bold text-rose-700 uppercase">Total Debit</span>
              <p className="text-lg font-black text-rose-900 mt-0.5">
                ₹{totalDebit.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
              <span className="text-[11px] font-bold text-gray-600 uppercase">Net Balance</span>
              <p
                className={`text-lg font-black mt-0.5 ${
                  netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                ₹{netBalance.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Create Entry Form */}
          {showCreate && (
            <form
              onSubmit={handleCreate}
              className="rounded-xl border border-teal-200 bg-teal-50/40 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-teal-900 text-sm">Record Cashbook Entry</h4>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Type *</label>
                  <select
                    value={type}
                    onChange={(e) => {
                      const next = e.target.value as 'Credit' | 'Debit';
                      setType(next);
                      setCategory(next === 'Credit' ? 'Sales' : 'Purchase Payment');
                    }}
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  >
                    <option value="Credit">Credit (Money In)</option>
                    <option value="Debit">Debit (Money Out)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Party (Customer / Vendor) *</label>
                  <input
                    required
                    minLength={2}
                    value={party}
                    onChange={(e) => setParty(e.target.value)}
                    placeholder="e.g. Sharma Wedding / Mandi Vendor"
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Category *</label>
                  <input
                    required
                    minLength={2}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Sales, Expense, Advance"
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Amount (₹) *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Payment Mode</label>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Reference (Optional)</label>
                  <input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="e.g. INV-102 / UTR"
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Save Entry'}
                </button>
              </div>
            </form>
          )}

          {/* Filter Pills */}
          <div className="flex items-center gap-2">
            {(['All', 'Credit', 'Debit'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterType(tab)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  filterType === tab
                    ? 'bg-[#1E1B4B] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Table */}
          <div className="rounded-xl border border-gray-200 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase">
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Party</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">Reference</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading && filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500">
                      Loading ledger entries...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500">
                      No ledger entries yet. Click &ldquo;New Entry&rdquo; to record one.
                    </td>
                  </tr>
                ) : (
                  filtered.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50/70">
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            entry.type === 'Credit'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {entry.type === 'Credit' ? (
                            <ArrowDownLeft className="w-3 h-3" />
                          ) : (
                            <ArrowUpRight className="w-3 h-3" />
                          )}
                          {entry.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-gray-900">{entry.party}</td>
                      <td className="py-2.5 px-3 text-gray-700">{entry.category}</td>
                      <td className="py-2.5 px-3 text-gray-600">{entry.mode}</td>
                      <td className="py-2.5 px-3 text-gray-500">{entry.reference || '—'}</td>
                      <td
                        className={`py-2.5 px-3 text-right font-bold ${
                          entry.type === 'Credit' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {entry.type === 'Credit' ? '+' : '-'}₹
                        {Number(entry.amount || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
