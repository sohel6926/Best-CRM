import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  CreditCard, QrCode, Search, Plus, Download, 
  ArrowUpRight, ArrowDownRight, CheckCircle2, AlertTriangle, RefreshCw, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface WalletAccount {
  id: string;
  subscriberName: string;
  phone: string;
  officeHub: string;
  walletBalance: number;
  ratePerMeal: number;
  mealsRemaining: number;
  status: 'Healthy Balance' | 'Low Balance Warning' | 'Exhausted';
  lastRecharged: string;
}

export const LunchWallet: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<WalletAccount | null>(null);
  const [rechargeAmount, setRechargeAmount] = useState(1500);

  const [wallets, setWallets] = useSyncedCrmState<WalletAccount>('lunch-box-crm', 'wallet', [
    {
      id: 'WAL-101',
      subscriberName: 'Arjun Menon',
      phone: '+91 98480 33441',
      officeHub: 'Mindspace Madhapur (Building 12)',
      walletBalance: 1650,
      ratePerMeal: 110,
      mealsRemaining: 15,
      status: 'Healthy Balance',
      lastRecharged: '2026-11-20'
    },
    {
      id: 'WAL-102',
      subscriberName: 'Priya Sundaram',
      phone: '+91 97001 22334',
      officeHub: 'DLF Cybercity Gachibowli',
      walletBalance: 220,
      ratePerMeal: 110,
      mealsRemaining: 2,
      status: 'Low Balance Warning',
      lastRecharged: '2026-11-04'
    },
    {
      id: 'WAL-103',
      subscriberName: 'Vikramaditya Varma',
      phone: '+91 98850 99882',
      officeHub: 'Knowledge City Raidurg (Block 3)',
      walletBalance: 0,
      ratePerMeal: 120,
      mealsRemaining: 0,
      status: 'Exhausted',
      lastRecharged: '2026-10-18'
    },
    {
      id: 'WAL-104',
      subscriberName: 'Neha Deshmukh',
      phone: '+91 99491 55442',
      officeHub: 'Amazon HYD11 Nanakramguda',
      walletBalance: 3300,
      ratePerMeal: 110,
      mealsRemaining: 30,
      status: 'Healthy Balance',
      lastRecharged: '2026-11-25'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingWallet, setEditingWallet] = useState<WalletAccount | null>(null);
  const [deleteWalletId, setDeleteWalletId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<WalletAccount>>({
    subscriberName: '',
    phone: '',
    officeHub: '',
    walletBalance: 1500,
    ratePerMeal: 110,
    mealsRemaining: 13,
    status: 'Healthy Balance',
    lastRecharged: '2026-11-28',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subscriberName) return;
    const balance = Number(formData.walletBalance) || 1500;
    const rate = Number(formData.ratePerMeal) || 110;
    const item: WalletAccount = {
      id: `WAL-${Math.floor(105 + Math.random() * 500)}`,
      subscriberName: formData.subscriberName || '',
      phone: formData.phone || '+91 98000 00000',
      officeHub: formData.officeHub || '',
      walletBalance: balance,
      ratePerMeal: rate,
      mealsRemaining: Math.floor(balance / rate),
      status: balance > 500 ? 'Healthy Balance' : balance > 0 ? 'Low Balance Warning' : 'Exhausted',
      lastRecharged: formData.lastRecharged || '2026-11-28',
    };
    setWallets([...wallets, item]);
    setShowAddModal(false);
    onNotify?.(`Wallet for ${item.subscriberName} created!`);
    setFormData({
      subscriberName: '',
      phone: '',
      officeHub: '',
      walletBalance: 1500,
      ratePerMeal: 110,
      mealsRemaining: 13,
      status: 'Healthy Balance',
      lastRecharged: '2026-11-28',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWallet) return;
    setWallets(wallets.map(w => w.id === editingWallet.id ? editingWallet : w));
    onNotify?.(`Wallet for ${editingWallet.subscriberName} updated!`);
    setEditingWallet(null);
  };

  const handleDelete = () => {
    if (!deleteWalletId) return;
    setWallets(wallets.filter(w => w.id !== deleteWalletId));
    onNotify?.(`Wallet account removed!`);
    setDeleteWalletId(null);
  };

  const handleRecharge = () => {
    if (!selectedAccount) return;
    const updated = wallets.map(w => {
      if (w.id === selectedAccount.id) {
        const newBal = w.walletBalance + rechargeAmount;
        return {
          ...w,
          walletBalance: newBal,
          mealsRemaining: Math.floor(newBal / w.ratePerMeal),
          status: 'Healthy Balance' as const,
          lastRecharged: new Date().toISOString().split('T')[0]
        };
      }
      return w;
    });
    setWallets(updated);
    onNotify?.(`₹${rechargeAmount} topped up to ${selectedAccount.subscriberName}'s wallet!`);
    setSelectedAccount(null);
  };

  const filtered = wallets.filter(w => 
    w.subscriberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.phone.includes(searchTerm) ||
    w.officeHub.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Prepaid Dabba Balances</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Subscriber Wallets & Autopay Top-ups</h2>
          <p className="text-xs text-[#64748B]">
            Automated meal deductions (₹110/box), pause credit refunds and instant UPI top-ups.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Wallet Account</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Escrow Balance</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            ₹{wallets.reduce((acc, w) => acc + w.walletBalance, 0).toLocaleString('en-IN')}
          </p>
          <span className="text-[11px] text-gray-500">Prepaid customer credits</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Wallets</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">{wallets.length} Accounts</p>
          <span className="text-[11px] text-purple-700 font-semibold">100% UPI Linked</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Prepaid Meals Reserve</span>
          <p className="text-2xl font-black text-gray-900 mt-1">
            {wallets.reduce((acc, w) => acc + w.mealsRemaining, 0)} Lunches
          </p>
          <span className="text-[11px] text-gray-500">Remaining to serve</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Recharge Due / Low</span>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {wallets.filter(w => w.status !== 'Healthy Balance').length} Accounts
          </p>
          <span className="text-[11px] text-amber-700 font-medium">WhatsApp nudges queued</span>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative w-full sm:w-80">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search subscriber name, phone or office hub..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#5B21B6]"
        />
      </div>

      {/* Wallets Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Wallet ID</th>
                <th className="p-3 font-bold">Subscriber & Phone</th>
                <th className="p-3 font-bold">Office Tech Park Hub</th>
                <th className="p-3 font-bold">Balance</th>
                <th className="p-3 font-bold text-center">Meals Remaining</th>
                <th className="p-3 font-bold text-center">Status</th>
                <th className="p-3 font-bold">Last Recharge</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-mono font-bold text-[#5B21B6]">{w.id}</td>
                  <td className="p-3">
                    <p className="font-bold text-[#1E1B4B]">{w.subscriberName}</p>
                    <p className="text-[11px] text-gray-500">{w.phone}</p>
                  </td>
                  <td className="p-3 font-medium text-gray-700">{w.officeHub}</td>
                  <td className="p-3 font-black text-emerald-600">₹{w.walletBalance}</td>
                  <td className="p-3 text-center font-bold text-[#1E1B4B]">{w.mealsRemaining} Meals</td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      w.status === 'Healthy Balance' ? 'bg-emerald-100 text-emerald-800' :
                      w.status === 'Low Balance Warning' ? 'bg-amber-100 text-amber-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {w.status}
                    </span>
                  </td>
                  <td className="p-3 text-gray-600">{w.lastRecharged}</td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedAccount(w)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-[11px]"
                      >
                        + Top-up
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingWallet(w)}
                        className="p-1.5 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                        title="Edit Wallet"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteWalletId(w.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Delete Wallet"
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

      {/* Top-up Modal */}
      {selectedAccount && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-sm text-gray-900">Top-Up Wallet</h3>
              <button onClick={() => setSelectedAccount(null)} className="text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-gray-600">Recharge balance for <b className="text-gray-900">{selectedAccount.subscriberName}</b></p>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Select Amount</label>
              <div className="grid grid-cols-3 gap-2">
                {[1100, 1500, 2200].map(amt => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setRechargeAmount(amt)}
                    className={`py-2 rounded-xl font-bold border ${
                      rechargeAmount === amt 
                        ? 'border-[#5B21B6] bg-purple-50 text-[#5B21B6]' 
                        : 'border-gray-200 text-gray-700'
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <button
                type="button"
                onClick={() => setSelectedAccount(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRecharge}
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
              >
                Confirm Recharge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Wallet Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">New Wallet Account</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Subscriber Name</label>
                <input
                  type="text"
                  required
                  value={formData.subscriberName}
                  onChange={(e) => setFormData({ ...formData, subscriberName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Ramesh"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="+91 98..."
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Office Hub</label>
                  <input
                    type="text"
                    required
                    value={formData.officeHub}
                    onChange={(e) => setFormData({ ...formData, officeHub: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="Mindspace, Madhapur"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Initial Balance (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.walletBalance}
                    onChange={(e) => setFormData({ ...formData, walletBalance: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rate per Meal (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.ratePerMeal}
                    onChange={(e) => setFormData({ ...formData, ratePerMeal: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl font-bold shadow-xs"
                >
                  Create Wallet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Wallet Modal */}
      {editingWallet && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Wallet ({editingWallet.id})</h3>
              <button onClick={() => setEditingWallet(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Subscriber Name</label>
                <input
                  type="text"
                  required
                  value={editingWallet.subscriberName}
                  onChange={(e) => setEditingWallet({ ...editingWallet, subscriberName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={editingWallet.phone}
                    onChange={(e) => setEditingWallet({ ...editingWallet, phone: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Office Hub</label>
                  <input
                    type="text"
                    required
                    value={editingWallet.officeHub}
                    onChange={(e) => setEditingWallet({ ...editingWallet, officeHub: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Balance (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingWallet.walletBalance}
                    onChange={(e) => {
                      const b = Number(e.target.value);
                      setEditingWallet({ 
                        ...editingWallet, 
                        walletBalance: b,
                        mealsRemaining: Math.floor(b / editingWallet.ratePerMeal)
                      });
                    }}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rate per Meal (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingWallet.ratePerMeal}
                    onChange={(e) => {
                      const r = Number(e.target.value);
                      setEditingWallet({ 
                        ...editingWallet, 
                        ratePerMeal: r,
                        mealsRemaining: Math.floor(editingWallet.walletBalance / r)
                      });
                    }}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingWallet(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl font-bold shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteWalletId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Wallet Account</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove wallet <span className="font-bold text-gray-900">{deleteWalletId}</span>?
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteWalletId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs"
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
