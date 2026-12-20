import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { Receipt, Plus, Edit3, Trash2, X } from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface TiffinTokenBill {
  id: string;
  tokenNo: string;
  orderType: 'Dine-In' | 'Parcel';
  items: string;
  amount: number;
  paymentMode: 'UPI' | 'Cash' | 'Card';
  status: 'Served' | 'Preparing' | 'Cancelled';
}

export const TiffinCounterPos: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [bills, setBills] = useSyncedCrmState<TiffinTokenBill>('lunch-box-crm', 'counter-pos', [
    { id: 'TKN-101', tokenNo: '#401', orderType: 'Dine-In', items: '2x Ghee Idli, 1x Mysore Bonda', amount: 165, paymentMode: 'UPI', status: 'Served' },
    { id: 'TKN-102', tokenNo: '#402', orderType: 'Parcel', items: '2x Masala Dosa, 1x Pesarattu', amount: 240, paymentMode: 'Cash', status: 'Preparing' },
    { id: 'TKN-103', tokenNo: '#403', orderType: 'Dine-In', items: '1x Mini Tiffin Combo, 2x Filter Coffee', amount: 190, paymentMode: 'UPI', status: 'Served' },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<TiffinTokenBill | null>(null);
  const [form, setForm] = useState<Omit<TiffinTokenBill, 'id'>>({
    tokenNo: '#404',
    orderType: 'Dine-In',
    items: '',
    amount: 120,
    paymentMode: 'UPI',
    status: 'Preparing',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.items.trim()) return;
    if (editing) {
      setBills(bills.map((b) => (b.id === editing.id ? { ...editing, ...form } : b)));
      onNotify?.(`Updated token ${form.tokenNo}`);
    } else {
      const next: TiffinTokenBill = { id: `TKN-${Math.floor(105 + Math.random() * 890)}`, ...form };
      setBills([next, ...bills]);
      onNotify?.(`Issued counter token ${next.tokenNo}`);
    }
    setShowModal(false);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EDE9FE] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">
            Tiffin CRM — Walk-In & Parcel POS
          </span>
          <h2 className="text-xl font-black text-[#1E1B4B]">Tiffin Counter & Token Billing</h2>
          <p className="text-xs text-[#64748B]">
            Fast token billing for dine-in plates, parcel tiffins, UPI/Cash collections, and kitchen token status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setForm({
              tokenNo: `#${404 + bills.length}`,
              orderType: 'Dine-In',
              items: '',
              amount: 120,
              paymentMode: 'UPI',
              status: 'Preparing',
            });
            setShowModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Token</span>
        </button>
      </div>

      <div className="rounded-2xl border border-[#EDE9FE] bg-white overflow-hidden shadow-xs">
        <PaginatedTable className="w-full text-left text-xs">
          <thead className="bg-[#FAF8FF] border-b border-[#EDE9FE] text-[10px] font-bold uppercase text-gray-600">
            <tr>
              <th className="p-3.5">Token</th>
              <th className="p-3.5">Type</th>
              <th className="p-3.5">Tiffin Items</th>
              <th className="p-3.5">Payment</th>
              <th className="p-3.5 text-right">Amount</th>
              <th className="p-3.5 text-center">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE9FE]">
            {bills.map((b) => (
              <tr key={b.id} className="hover:bg-[#FAF8FF]/60">
                <td className="p-3.5 font-mono font-black text-[#5B21B6]">
                  <Receipt className="w-3.5 h-3.5 inline mr-1" />
                  {b.tokenNo}
                </td>
                <td className="p-3.5 font-semibold">{b.orderType}</td>
                <td className="p-3.5 font-bold text-[#1E1B4B]">{b.items}</td>
                <td className="p-3.5">{b.paymentMode}</td>
                <td className="p-3.5 text-right font-black text-[#1E1B4B]">₹{b.amount}</td>
                <td className="p-3.5 text-center">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      b.status === 'Served'
                        ? 'bg-emerald-100 text-emerald-800'
                        : b.status === 'Preparing'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {b.status}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(b);
                      setForm(b);
                      setShowModal(true);
                    }}
                    className="p-1.5 text-gray-400 hover:text-purple-600 rounded-lg"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBills(bills.filter((x) => x.id !== b.id));
                      onNotify?.(`Removed token ${b.tokenNo}`);
                    }}
                    className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </PaginatedTable>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-[#1E1B4B]">
                {editing ? 'Edit Counter Token' : 'Issue Counter Token'}
              </h3>
              <button onClick={() => setShowModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Token No</label>
                  <input
                    type="text"
                    required
                    value={form.tokenNo}
                    onChange={(e) => setForm({ ...form, tokenNo: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Order Type</label>
                  <select
                    value={form.orderType}
                    onChange={(e) => setForm({ ...form, orderType: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Dine-In">Dine-In</option>
                    <option value="Parcel">Parcel</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Tiffin Items *</label>
                <input
                  type="text"
                  required
                  value={form.items}
                  onChange={(e) => setForm({ ...form, items: e.target.value })}
                  placeholder="e.g. 2x Idli, 1x Masala Dosa"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-gray-700">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Payment</label>
                  <select
                    value={form.paymentMode}
                    onChange={(e) => setForm({ ...form, paymentMode: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Preparing">Preparing</option>
                    <option value="Served">Served</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-xl font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold">Save Token</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
