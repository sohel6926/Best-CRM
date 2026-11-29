import React, { useState } from 'react';
import { 
  Building2, Search, Plus, Filter, Download, 
  Phone, DollarSign, CheckCircle2, Clock, AlertTriangle, ArrowRight
} from 'lucide-react';

interface VendorAccount {
  id: string;
  name: string;
  category: 'Grains & Pulses Mandi' | 'Oils & Ghee Mills' | 'Spices & Red Chillies' | 'Dairy & Paneer' | 'Packaging & Containers';
  location: string;
  phone: string;
  gstin: string;
  totalBilled: number;
  totalPaid: number;
  outstandingBalance: number;
  paymentTerms: '7 Days Credit' | '15 Days Credit' | 'Immediate UPI' | '30 Days Net';
  status: 'All Cleared' | 'Payment Due' | 'Overdue';
}

export const AdminVendors: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [selectedVendor, setSelectedVendor] = useState<VendorAccount | null>(null);
  const [payAmount, setPayAmount] = useState(25000);
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [vendors, setVendors] = useState<VendorAccount[]>([
    {
      id: 'VND-01',
      name: 'Begum Bazar Kirana Syndicate',
      category: 'Grains & Pulses Mandi',
      location: 'Begum Bazar, Hyderabad',
      phone: '+91 98480 33441',
      gstin: '36AAACB1122D1Z4',
      totalBilled: 385000,
      totalPaid: 342500,
      outstandingBalance: 42500,
      paymentTerms: '15 Days Credit',
      status: 'Payment Due'
    },
    {
      id: 'VND-02',
      name: 'Tenali Cold-Pressed Gingelly & Sesame Mills',
      category: 'Oils & Ghee Mills',
      location: 'Tenali, Guntur AP',
      phone: '+91 98881 22334',
      gstin: '37AAACT4455E1ZX',
      totalBilled: 240000,
      totalPaid: 240000,
      outstandingBalance: 0,
      paymentTerms: 'Immediate UPI',
      status: 'All Cleared'
    },
    {
      id: 'VND-03',
      name: 'Guntur Mirchi Yard Syndicate (Babu Rao)',
      category: 'Spices & Red Chillies',
      location: 'Guntur Chilli Yard, AP',
      phone: '+91 97001 55667',
      gstin: '37AABCG9988G1ZQ',
      totalBilled: 195000,
      totalPaid: 160000,
      outstandingBalance: 35000,
      paymentTerms: '15 Days Credit',
      status: 'Overdue'
    },
    {
      id: 'VND-04',
      name: 'Vijaya Dairy & Fresh Malai Paneer Depot',
      category: 'Dairy & Paneer',
      location: 'Lalapet, Secunderabad',
      phone: '+91 94400 66778',
      gstin: '36AAACV3344H1ZM',
      totalBilled: 125000,
      totalPaid: 112000,
      outstandingBalance: 13000,
      paymentTerms: '7 Days Credit',
      status: 'Payment Due'
    },
    {
      id: 'VND-05',
      name: 'Shree Balaji Eco Packaging Solutions',
      category: 'Packaging & Containers',
      location: 'Cherlapally Industrial Area',
      phone: '+91 99123 44556',
      gstin: '36AABCS7788K1ZQ',
      totalBilled: 160000,
      totalPaid: 160000,
      outstandingBalance: 0,
      paymentTerms: '30 Days Net',
      status: 'All Cleared'
    }
  ]);

  const handleSettlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVendor) return;
    setVendors(vendors.map(v => {
      if (v.id === selectedVendor.id) {
        const remaining = Math.max(0, v.outstandingBalance - payAmount);
        return {
          ...v,
          totalPaid: v.totalPaid + payAmount,
          outstandingBalance: remaining,
          status: remaining === 0 ? 'All Cleared' : 'Payment Due'
        };
      }
      return v;
    }));
    notify(`₹${payAmount.toLocaleString('en-IN')} payment settled to ${selectedVendor.name}! Voucher shared on WhatsApp.`);
    setSelectedVendor(null);
  };

  const filtered = vendors.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          v.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCat === 'ALL' || v.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  const totalDues = vendors.reduce((sum, v) => sum + v.outstandingBalance, 0);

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
              <Building2 className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Mandi Suppliers & Vendor Dues Khata</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Accounts payable ledger for grains mandis, cold-pressed oil mills, chilli yards, and eco-packaging depots.
          </p>
        </div>

        <button
          type="button"
          onClick={() => notify('Exported full supplier accounts payable ledger to Excel!')}
          className="px-3.5 py-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-xs"
        >
          <Download className="w-3.5 h-3.5 text-gray-500" />
          <span>Vendor Khata PDF</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Total Outstanding Vendor Dues</span>
          <div className="text-xl font-extrabold text-amber-700 mt-1">
            ₹{totalDues.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">Under Credit Limits</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Cumulative Procured Volume</span>
          <div className="text-xl font-extrabold text-[#1E1B4B] mt-1">
            ₹{vendors.reduce((sum, v) => sum + v.totalBilled, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">100% Tax Invoiced</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Overdue Mandi Khata</span>
          <div className="text-xl font-extrabold text-red-600 mt-1">₹35,000</div>
          <span className="text-[11px] text-red-700 font-bold">Guntur Mirchi Yard (&gt; 15 Days)</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Active Mandi Partners</span>
          <div className="text-xl font-extrabold text-[#5B21B6] mt-1">{vendors.length} Cooperatives</div>
          <span className="text-[11px] text-emerald-700 font-bold">Farmgate direct rates</span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search vendor name or mandi hub..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Grains & Pulses Mandi', 'Oils & Ghee Mills', 'Spices & Red Chillies', 'Dairy & Paneer', 'Packaging & Containers'].map(cat => (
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

      {/* Vendor Khata Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Vendor / Mandi Hub</th>
                <th className="px-4 py-3">Raw Category</th>
                <th className="px-4 py-3">Payment Terms</th>
                <th className="px-4 py-3">Total Procured</th>
                <th className="px-4 py-3">Balance Due</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Settlement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(v => (
                <tr key={v.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-[#1E1B4B]">{v.name}</div>
                    <div className="text-[11px] text-gray-400">{v.location} • {v.phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-gray-800 bg-gray-100 px-2.5 py-0.5 rounded-md">
                      {v.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 font-semibold">{v.paymentTerms}</td>
                  <td className="px-4 py-3 font-extrabold text-gray-900">
                    ₹{v.totalBilled.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <div className={`font-extrabold ${v.outstandingBalance > 0 ? 'text-amber-700' : 'text-gray-400'}`}>
                      ₹{v.outstandingBalance.toLocaleString('en-IN')}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      v.status === 'All Cleared' ? 'bg-emerald-100 text-emerald-800' :
                      v.status === 'Payment Due' ? 'bg-amber-100 text-amber-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {v.outstandingBalance > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVendor(v);
                          setPayAmount(v.outstandingBalance);
                        }}
                        className="px-3 py-1 bg-purple-50 text-[#5B21B6] hover:bg-purple-100 font-bold rounded-lg text-xs transition cursor-pointer"
                      >
                        Settle Khata
                      </button>
                    ) : (
                      <span className="text-[11px] text-gray-400 italic">No Dues</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Settle Payment */}
      {selectedVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-base text-gray-900">Settle Vendor Payment</h3>
            <p className="text-xs text-gray-500">Payee: {selectedVendor.name}</p>

            <form onSubmit={handleSettlePayment} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Payment Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="p-3 bg-purple-50 rounded-xl border border-purple-100 text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Current Outstanding:</span>
                  <span className="font-bold text-gray-900">₹{selectedVendor.outstandingBalance.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Settlement Payment:</span>
                  <span className="font-bold text-emerald-700">-₹{payAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-purple-200 font-extrabold">
                  <span>Remaining Due:</span>
                  <span className="text-[#5B21B6]">₹{Math.max(0, selectedVendor.outstandingBalance - payAmount).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedVendor(null)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white text-xs font-bold rounded-xl hover:bg-[#4C1D95] cursor-pointer"
                >
                  Execute Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
