import React, { useState } from 'react';
import { 
  Receipt, Plus, Search, Filter, Download, DollarSign, 
  CheckCircle2, Clock, Calendar, FileText, ArrowDownRight, Tag, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../components/PaginatedTable';

interface ExpenseRecord {
  id: string;
  category: 'Raw Kirana & Mandi' | 'Fuel & Logistics' | 'Kitchen Utilities & Gas' | 'Packaging & Boxes' | 'Petty Cash & Misc';
  title: string;
  amount: number;
  paidBy: string;
  paymentMethod: 'Bank Transfer' | 'UPI Corporate' | 'Cash / Petty Cash';
  date: string;
  branch: string;
  receiptAttachment?: string;
  approvalStatus: 'Approved' | 'Pending Review';
}

export const AdminExpenses: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(null);
  const [deleteExpenseId, setDeleteExpenseId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [expenses, setExpenses] = useState<ExpenseRecord[]>([
    {
      id: 'EXP-901',
      category: 'Raw Kirana & Mandi',
      title: 'Begum Bazar Daily Basmati Rice & Masala Spices',
      amount: 42500,
      paidBy: 'Mahesh (Procurement)',
      paymentMethod: 'Bank Transfer',
      date: '2026-11-28',
      branch: 'Central Godown (Shamshabad)',
      receiptAttachment: 'Mandi_Bill_441.pdf',
      approvalStatus: 'Approved'
    },
    {
      id: 'EXP-902',
      category: 'Kitchen Utilities & Gas',
      title: 'Commercial LPG Cylinder Refill (6 Cylinders 19kg)',
      amount: 11400,
      paidBy: 'Chef Srinivas',
      paymentMethod: 'UPI Corporate',
      date: '2026-11-27',
      branch: 'Main Kitchen (Madhapur)',
      receiptAttachment: 'HP_Gas_Receipt.pdf',
      approvalStatus: 'Approved'
    },
    {
      id: 'EXP-903',
      category: 'Fuel & Logistics',
      title: 'Delivery Van Diesel & ORR Toll Fastag Recharge',
      amount: 6800,
      paidBy: 'Raju (Fleet Driver)',
      paymentMethod: 'UPI Corporate',
      date: '2026-11-27',
      branch: 'Madhapur Mega Depot',
      receiptAttachment: 'Fuel_Slip_89.jpg',
      approvalStatus: 'Approved'
    },
    {
      id: 'EXP-904',
      category: 'Packaging & Boxes',
      title: '3-Compartment Biodegradable Meal Trays & Heat Seal Film',
      amount: 18200,
      paidBy: 'Imran (Depot Manager)',
      paymentMethod: 'Bank Transfer',
      date: '2026-11-26',
      branch: 'Financial District Hub',
      receiptAttachment: 'EcoPack_Invoice.pdf',
      approvalStatus: 'Approved'
    }
  ]);

  const [formData, setFormData] = useState<Omit<ExpenseRecord, 'id'>>({
    category: 'Raw Kirana & Mandi',
    title: '',
    amount: 5000,
    paidBy: '',
    paymentMethod: 'UPI Corporate',
    date: new Date().toISOString().split('T')[0],
    branch: 'Main Kitchen (Madhapur)',
    approvalStatus: 'Approved'
  });

  const handleOpenAdd = () => {
    setFormData({
      category: 'Raw Kirana & Mandi',
      title: '',
      amount: 5000,
      paidBy: '',
      paymentMethod: 'UPI Corporate',
      date: new Date().toISOString().split('T')[0],
      branch: 'Main Kitchen (Madhapur)',
      approvalStatus: 'Approved'
    });
    setShowModal(true);
  };

  const handleOpenEdit = (e: ExpenseRecord) => {
    setEditingExpense(e);
    setFormData({
      category: e.category,
      title: e.title,
      amount: e.amount,
      paidBy: e.paidBy,
      paymentMethod: e.paymentMethod,
      date: e.date,
      branch: e.branch,
      approvalStatus: e.approvalStatus
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    const newExp: ExpenseRecord = {
      id: `EXP-${Math.floor(900 + Math.random() * 100)}`,
      ...formData,
      amount: Number(formData.amount)
    };
    setExpenses([newExp, ...expenses]);
    setShowModal(false);
    notify(`Expense of ₹${newExp.amount.toLocaleString('en-IN')} logged successfully`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExpense || !formData.title.trim()) return;
    setExpenses(expenses.map(x => x.id === editingExpense.id ? {
      ...x,
      ...formData,
      amount: Number(formData.amount)
    } : x));
    setEditingExpense(null);
    notify(`Expense #${editingExpense.id} updated successfully`);
  };

  const handleDelete = () => {
    if (!deleteExpenseId) return;
    const item = expenses.find(x => x.id === deleteExpenseId);
    setExpenses(expenses.filter(x => x.id !== deleteExpenseId));
    setDeleteExpenseId(null);
    notify(`Expense ${item?.id || deleteExpenseId} removed.`);
  };

  const filtered = expenses.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          e.paidBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          e.branch.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCat === 'ALL' || e.category === selectedCat;
    return matchesSearch && matchesCat;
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
              <Receipt className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Corporate Expense Tracking & Petty Cash</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Real-time procurement vouchers, diesel fuel slips, chef petty cash and central godown purchases.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Expense</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search expense description, payee, branch..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Raw Kirana & Mandi', 'Fuel & Logistics', 'Kitchen Utilities & Gas', 'Packaging & Boxes'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                selectedCat === cat 
                  ? 'bg-[#5B21B6] text-white shadow-xs' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Expense Voucher</th>
                <th className="px-4 py-3">Category & Branch</th>
                <th className="px-4 py-3">Paid By / Method</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(x => (
                <tr key={x.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <span className="font-mono text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                      {x.id}
                    </span>
                    <div className="font-extrabold text-[#1E1B4B] mt-1">{x.title}</div>
                    <div className="text-[11px] text-gray-400">{x.date}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-800">{x.category}</div>
                    <div className="text-[11px] text-gray-500">{x.branch}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-900">{x.paidBy}</div>
                    <div className="text-[11px] text-gray-500">{x.paymentMethod}</div>
                  </td>
                  <td className="px-4 py-3 font-extrabold text-gray-900">
                    ₹{x.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      x.approvalStatus === 'Approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {x.approvalStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(x)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                      title="Edit Expense"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteExpenseId(x.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete Expense"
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
      {(showModal || editingExpense) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingExpense ? 'Edit Expense' : 'Log New Expense'}</h3>
              <button onClick={() => { setShowModal(false); setEditingExpense(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingExpense ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Expense Title / Description</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Mandi Basmati Rice 25 Bags"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Category</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Raw Kirana & Mandi">Raw Kirana & Mandi</option>
                    <option value="Fuel & Logistics">Fuel & Logistics</option>
                    <option value="Kitchen Utilities & Gas">Kitchen Utilities & Gas</option>
                    <option value="Packaging & Boxes">Packaging & Boxes</option>
                    <option value="Petty Cash & Misc">Petty Cash & Misc</option>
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
                  <label className="font-bold text-gray-700">Paid By / Claimant</label>
                  <input
                    type="text"
                    required
                    value={formData.paidBy}
                    onChange={e => setFormData({ ...formData, paidBy: e.target.value })}
                    placeholder="e.g. Mahesh (Procurement)"
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Payment Method</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={e => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="UPI Corporate">UPI Corporate</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash / Petty Cash">Cash / Petty Cash</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Branch</label>
                  <input
                    type="text"
                    value={formData.branch}
                    onChange={e => setFormData({ ...formData, branch: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={formData.approvalStatus}
                    onChange={e => setFormData({ ...formData, approvalStatus: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Approved">Approved</option>
                    <option value="Pending Review">Pending Review</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingExpense(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteExpenseId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Expense</h3>
            <p className="text-gray-600">Remove expense <span className="font-bold text-gray-900">{expenses.find(x => x.id === deleteExpenseId)?.title}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteExpenseId(null)}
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
