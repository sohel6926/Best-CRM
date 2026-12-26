import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Receipt, DollarSign, Plus, CheckCircle2, 
  Clock, AlertCircle, FileText, ShoppingBag, Truck,
  Edit3, Trash2, X, Save
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface ExpenseItem {
  id: string;
  category: 'Dairy & Ice Blocks' | 'Cooking Gas & Fuel' | 'Event Labor Bhatta' | 'Transportation' | 'Cleaning & Sundries';
  description: string;
  eventLinked: string;
  paidTo: string;
  amount: number;
  paymentMode: 'Cash Petty' | 'UPI' | 'Company Card';
  recordedBy: string;
  timestamp: string;
}

export const CateringExpenses: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [expenses, setExpenses] = useSyncedCrmState<ExpenseItem>('catering-crm', 'expenses', [
    {
      id: 'EXP-401',
      category: 'Dairy & Ice Blocks',
      description: '4 Commercial Ice Blocks (200kg) for Welcome drinks & mocktail chiller tubs',
      eventLinked: 'Srikanth & Deepthi Wedding (N Convention)',
      paidTo: 'Shankar Ice Depot, Madhapur',
      amount: 1800,
      paymentMode: 'UPI',
      recordedBy: 'Chef Venkatesh',
      timestamp: 'Today 06:15 AM',
    },
    {
      id: 'EXP-402',
      category: 'Cooking Gas & Fuel',
      description: '4 Commercial 19Kg LPG Cylinders refilled for main bhatti burners',
      eventLinked: 'Base Kitchen Daily Operations',
      paidTo: 'Bharat Gas Agency',
      amount: 7600,
      paymentMode: 'Company Card',
      recordedBy: 'Naresh (Kitchen Stores)',
      timestamp: 'Today 07:00 AM',
    },
    {
      id: 'EXP-403',
      category: 'Event Labor Bhatta',
      description: 'Daily cash bhatta paid to 12 food servers and plate clearing boys',
      eventLinked: 'Dr. Rahul & Sneha Sangeet Night',
      paidTo: 'Master Subbaiah (Waiter Captain)',
      amount: 4800,
      paymentMode: 'Cash Petty',
      recordedBy: 'Manager S. Reddy',
      timestamp: 'Yesterday 11:30 PM',
    },
    {
      id: 'EXP-404',
      category: 'Transportation',
      description: 'Diesel fuel slip for 2 Tata Ace vehicles transporting brass degs to venue',
      eventLinked: 'Tech Mahindra Leadership Summit',
      paidTo: 'HPCL Fuel Station, Hitec City',
      amount: 2400,
      paymentMode: 'UPI',
      recordedBy: 'Driver Raju',
      timestamp: 'Yesterday 04:00 PM',
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [deleteExpenseId, setDeleteExpenseId] = useState<string | null>(null);

  const [newExpense, setNewExpense] = useState({
    category: 'Dairy & Ice Blocks' as ExpenseItem['category'],
    description: '',
    eventLinked: '',
    paidTo: '',
    amount: 1000,
    paymentMode: 'Cash Petty' as ExpenseItem['paymentMode'],
    recordedBy: 'Supervisor',
    timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
  });

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpense.description.trim()) return;

    const created: ExpenseItem = {
      id: `EXP-${expenses.length + 401}`,
      category: newExpense.category,
      description: newExpense.description,
      eventLinked: newExpense.eventLinked || 'General Kitchen Operations',
      paidTo: newExpense.paidTo || 'Vendor Spot Payment',
      amount: Number(newExpense.amount) || 0,
      paymentMode: newExpense.paymentMode,
      recordedBy: newExpense.recordedBy || 'Manager',
      timestamp: newExpense.timestamp || 'Just now',
    };

    setExpenses(prev => [created, ...prev]);
    setShowAddModal(false);
    setNewExpense({
      category: 'Dairy & Ice Blocks',
      description: '',
      eventLinked: '',
      paidTo: '',
      amount: 1000,
      paymentMode: 'Cash Petty',
      recordedBy: 'Supervisor',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    });
    onNotify?.(`Petty cash voucher for ₹${created.amount} logged!`);
  };

  const handleUpdateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExpense) return;

    setExpenses(prev => prev.map(item => item.id === editingExpense.id ? editingExpense : item));
    setEditingExpense(null);
    onNotify?.(`Expense voucher ${editingExpense.id} updated!`);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(item => item.id !== id));
    setDeleteExpenseId(null);
    onNotify?.(`Expense voucher ${id} deleted.`);
  };

  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Cash Flow & Cost Control</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Kitchen Expenses & Daily Petty Cash Khata</h2>
          <p className="text-xs text-[#64748B]">
            Track daily spot purchases, ice blocks, LPG cylinders, waiter bhatta and transportation fuel.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>+ Add Daily Expense</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Today's Spot Outflow</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">₹{totalExpense.toLocaleString('en-IN')}</p>
          <span className="text-[11px] text-gray-500">4 Expense Vouchers</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Petty Cash In Hand</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">₹18,400</p>
          <span className="text-[11px] text-gray-500">Safe in kitchen office</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">LPG Cylinder Buffer</span>
          <p className="text-2xl font-black text-blue-600 mt-1">6 Cylinders Full</p>
          <span className="text-[11px] text-gray-500">Commercial 19Kg</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Avg Daily Kharch</span>
          <p className="text-2xl font-black text-gray-800 mt-1">₹14,200</p>
          <span className="text-[11px] text-emerald-600 font-semibold">Within budgeted buffer</span>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E8F0]">
          <h3 className="font-extrabold text-sm text-[#1E1B4B]">Recent Daily Expense Vouchers</h3>
        </div>
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Voucher ID</th>
                <th className="p-3 font-bold">Category & Description</th>
                <th className="p-3 font-bold">Linked Event / Purpose</th>
                <th className="p-3 font-bold">Paid To</th>
                <th className="p-3 font-bold text-right">Amount</th>
                <th className="p-3 font-bold text-center">Payment Mode</th>
                <th className="p-3 font-bold">Recorded By</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {expenses.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/60 transition">
                  <td className="p-3 font-mono font-bold text-[#5B21B6]">{e.id}</td>
                  <td className="p-3">
                    <span className="font-bold text-[#1E1B4B] block">{e.category}</span>
                    <span className="text-[11px] text-gray-500">{e.description}</span>
                  </td>
                  <td className="p-3 text-gray-700 font-medium">{e.eventLinked}</td>
                  <td className="p-3 text-gray-600">{e.paidTo}</td>
                  <td className="p-3 text-right font-black text-gray-900 tabular-nums">
                    ₹{e.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="p-3 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-[#5B21B6]">
                      {e.paymentMode}
                    </span>
                  </td>
                  <td className="p-3 text-gray-500 text-[11px]">{e.recordedBy}</td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingExpense(e)}
                        className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6]"
                        title="Edit Voucher"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteExpenseId(e.id)}
                        className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"
                        title="Delete Voucher"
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

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddExpense} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Log Petty Cash Expense</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Expense Category</label>
                <select
                  value={newExpense.category}
                  onChange={e => setNewExpense({ ...newExpense, category: e.target.value as ExpenseItem['category'] })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                >
                  <option value="Dairy & Ice Blocks">Dairy & Ice Blocks</option>
                  <option value="Cooking Gas & Fuel">Cooking Gas & Fuel</option>
                  <option value="Event Labor Bhatta">Event Labor Bhatta</option>
                  <option value="Transportation">Transportation</option>
                  <option value="Cleaning & Sundries">Cleaning & Sundries</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description / Item Details</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. 4 Commercial Ice Blocks (200kg) for mocktail counter"
                  value={newExpense.description}
                  onChange={e => setNewExpense({ ...newExpense, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={newExpense.amount}
                    onChange={e => setNewExpense({ ...newExpense, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Payment Mode</label>
                  <select
                    value={newExpense.paymentMode}
                    onChange={e => setNewExpense({ ...newExpense, paymentMode: e.target.value as ExpenseItem['paymentMode'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Cash Petty">Cash Petty</option>
                    <option value="UPI">UPI</option>
                    <option value="Company Card">Company Card</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Paid To (Vendor/Person)</label>
                  <input
                    type="text"
                    placeholder="e.g. Shankar Ice Depot"
                    value={newExpense.paidTo}
                    onChange={e => setNewExpense({ ...newExpense, paidTo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Linked Event / Function</label>
                  <input
                    type="text"
                    placeholder="e.g. Srikanth Wedding"
                    value={newExpense.eventLinked}
                    onChange={e => setNewExpense({ ...newExpense, eventLinked: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Recorded By</label>
                  <input
                    type="text"
                    placeholder="e.g. Accounts Staff"
                    value={newExpense.recordedBy}
                    onChange={e => setNewExpense({ ...newExpense, recordedBy: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Timestamp</label>
                  <input
                    type="text"
                    placeholder="e.g. Today 10:30 AM"
                    value={newExpense.timestamp}
                    onChange={e => setNewExpense({ ...newExpense, timestamp: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Log Expense
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Expense Modal */}
      {editingExpense && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdateExpense} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Expense Voucher ({editingExpense.id})</h3>
              <button
                type="button"
                onClick={() => setEditingExpense(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Category</label>
                <select
                  value={editingExpense.category}
                  onChange={e => setEditingExpense({ ...editingExpense, category: e.target.value as ExpenseItem['category'] })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                >
                  <option value="Dairy & Ice Blocks">Dairy & Ice Blocks</option>
                  <option value="Cooking Gas & Fuel">Cooking Gas & Fuel</option>
                  <option value="Event Labor Bhatta">Event Labor Bhatta</option>
                  <option value="Transportation">Transportation</option>
                  <option value="Cleaning & Sundries">Cleaning & Sundries</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  required
                  value={editingExpense.description}
                  onChange={e => setEditingExpense({ ...editingExpense, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingExpense.amount}
                    onChange={e => setEditingExpense({ ...editingExpense, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Payment Mode</label>
                  <select
                    value={editingExpense.paymentMode}
                    onChange={e => setEditingExpense({ ...editingExpense, paymentMode: e.target.value as ExpenseItem['paymentMode'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Cash Petty">Cash Petty</option>
                    <option value="UPI">UPI</option>
                    <option value="Company Card">Company Card</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Paid To</label>
                  <input
                    type="text"
                    value={editingExpense.paidTo}
                    onChange={e => setEditingExpense({ ...editingExpense, paidTo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Linked Event</label>
                  <input
                    type="text"
                    value={editingExpense.eventLinked}
                    onChange={e => setEditingExpense({ ...editingExpense, eventLinked: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingExpense(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Voucher
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteExpenseId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Delete Expense Voucher?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this expense record? This will adjust your daily cash out totals.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteExpenseId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteExpense(deleteExpenseId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
