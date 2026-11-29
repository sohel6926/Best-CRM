import React, { useState } from 'react';
import { 
  Receipt, Plus, Search, Filter, Download, DollarSign, 
  CheckCircle2, Clock, Calendar, FileText, ArrowDownRight, Tag
} from 'lucide-react';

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
      paidBy: 'Suresh (Fleet Lead)',
      paymentMethod: 'UPI Corporate',
      date: '2026-11-28',
      branch: 'Fleet Depot (Gachibowli)',
      receiptAttachment: 'Fuel_Voucher.jpg',
      approvalStatus: 'Approved'
    },
    {
      id: 'EXP-904',
      category: 'Packaging & Boxes',
      title: 'Bagasse Eco 5-Compartment Meal Trays (3,000 Pcs)',
      amount: 21000,
      paidBy: 'Sohel (Admin)',
      paymentMethod: 'Bank Transfer',
      date: '2026-11-25',
      branch: 'Central Godown (Shamshabad)',
      receiptAttachment: 'Packaging_Inv_88.pdf',
      approvalStatus: 'Approved'
    },
    {
      id: 'EXP-905',
      category: 'Petty Cash & Misc',
      title: 'Dry Ice, Tissue Napkins & Mineral Water Cans for Wedding Event',
      amount: 3450,
      paidBy: 'Ramesh (Operations)',
      paymentMethod: 'Cash / Petty Cash',
      date: '2026-11-28',
      branch: 'Events Unit (N Convention)',
      approvalStatus: 'Pending Review'
    }
  ]);

  // Modal State
  const [title, setTitle] = useState('');
  const [cat, setCat] = useState<'Raw Kirana & Mandi' | 'Fuel & Logistics' | 'Kitchen Utilities & Gas' | 'Packaging & Boxes' | 'Petty Cash & Misc'>('Raw Kirana & Mandi');
  const [amount, setAmount] = useState(2500);
  const [paidBy, setPaidBy] = useState('');
  const [method, setMethod] = useState<'Bank Transfer' | 'UPI Corporate' | 'Cash / Petty Cash'>('UPI Corporate');

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !paidBy) return;
    const newExp: ExpenseRecord = {
      id: `EXP-${Math.floor(100 + Math.random() * 900)}`,
      category: cat,
      title,
      amount,
      paidBy,
      paymentMethod: method,
      date: new Date().toISOString().split('T')[0],
      branch: 'Central Operations Hub',
      approvalStatus: 'Approved'
    };
    setExpenses([newExp, ...expenses]);
    setShowModal(false);
    setTitle('');
    setPaidBy('');
    notify(`Expense of ₹${amount.toLocaleString('en-IN')} logged and deducted from operating cash!`);
  };

  const filtered = expenses.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          e.paidBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCat === 'ALL' || e.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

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
              <Receipt className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Operating Expenses & Petty Cash</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Track daily kitchen outlays, mandi kirana receipts, diesel logistics, and cash disbursements with voucher receipts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => notify('Exported monthly expense audit sheet!')}
            className="px-3.5 py-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-gray-500" />
            <span>Expense Ledger</span>
          </button>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Record Expense</span>
          </button>
        </div>
      </div>

      {/* Scorecards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Monthly Operating Expenses</span>
          <div className="text-xl font-extrabold text-[#1E1B4B] mt-1">
            ₹{totalExpense.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">Within ₹1.2L Budget Pacing</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Raw Kirana & Mandi</span>
          <div className="text-xl font-extrabold text-amber-700 mt-1">
            ₹{expenses.filter(e => e.category === 'Raw Kirana & Mandi').reduce((sum, e) => sum + e.amount, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">Largest Cost Center (49%)</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Fuel & Logistics</span>
          <div className="text-xl font-extrabold text-[#5B21B6] mt-1">
            ₹{expenses.filter(e => e.category === 'Fuel & Logistics').reduce((sum, e) => sum + e.amount, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">Optimized Route Savings</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Pending Receipt Approvals</span>
          <div className="text-xl font-extrabold text-red-600 mt-1">
            {expenses.filter(e => e.approvalStatus === 'Pending Review').length} Vouchers
          </div>
          <span className="text-[11px] text-red-700 font-bold">Needs admin signature</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search expense description or payer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Raw Kirana & Mandi', 'Fuel & Logistics', 'Kitchen Utilities & Gas', 'Packaging & Boxes', 'Petty Cash & Misc'].map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedCat(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                selectedCat === c 
                  ? 'bg-[#5B21B6] text-white shadow-xs' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Expense Item & Purpose</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Paid By & Method</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Audit Status</th>
                <th className="px-4 py-3 text-right">Receipt Voucher</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(e => (
                <tr key={e.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-[#1E1B4B]">{e.title}</div>
                    <div className="text-[11px] text-gray-400">{e.id} • {e.branch}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-purple-900 bg-purple-50 px-2.5 py-0.5 rounded-md">
                      {e.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-800">{e.paidBy}</div>
                    <div className="text-[10px] text-gray-400">{e.paymentMethod}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{e.date}</td>
                  <td className="px-4 py-3 font-extrabold text-red-600 text-sm">
                    -₹{e.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      e.approvalStatus === 'Approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {e.approvalStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => notify(`Opening verified voucher bill for ${e.id}`)}
                      className="text-xs font-bold text-[#5B21B6] hover:underline cursor-pointer"
                    >
                      {e.receiptAttachment ? 'View Voucher' : 'Attach Bill'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Record Expense */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-base text-gray-900">Record Operating Expense</h3>
            <form onSubmit={handleAddExpense} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Expense Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mandi Vegetable Purchase (500kg Tomatoes/Onions)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Expense Category</label>
                <select
                  value={cat}
                  onChange={(e) => setCat(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                >
                  <option value="Raw Kirana & Mandi">Raw Kirana & Mandi</option>
                  <option value="Fuel & Logistics">Fuel & Logistics</option>
                  <option value="Kitchen Utilities & Gas">Kitchen Utilities & Gas</option>
                  <option value="Packaging & Boxes">Packaging & Boxes</option>
                  <option value="Petty Cash & Misc">Petty Cash & Misc</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Paid By (Staff Name)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh"
                    value={paidBy}
                    onChange={(e) => setPaidBy(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Payment Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                >
                  <option value="UPI Corporate">Corporate UPI (PhonePe / GPay)</option>
                  <option value="Bank Transfer">Direct Bank IMPS / NEFT</option>
                  <option value="Cash / Petty Cash">Cash / Petty Cash Float</option>
                </select>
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
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
