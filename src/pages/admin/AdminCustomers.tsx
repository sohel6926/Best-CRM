import React, { useState } from 'react';
import { 
  Users, Search, Plus, Filter, Phone, Mail, 
  Building2, Calendar, Star, DollarSign, Download, MessageSquare, ArrowUpRight
} from 'lucide-react';

interface CustomerProfile {
  id: string;
  name: string;
  businessOrFamily: string;
  phone: string;
  email: string;
  city: string;
  tier: 'VIP Client' | 'Corporate' | 'Frequent' | 'Standard';
  totalSpend: number;
  totalOrders: number;
  lastActive: string;
  gstin?: string;
  primaryService: 'Catering Weddings' | 'Hotel Corporate Stays' | 'Daily Lunch Boxes' | 'Podi / Pickles B2B';
}

export const AdminCustomers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTier, setSelectedTier] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [customers, setCustomers] = useState<CustomerProfile[]>([
    {
      id: 'CUST-1001',
      name: 'M. Varma & Family',
      businessOrFamily: 'Varma Jewellers & Real Estate',
      phone: '+91 98490 22334',
      email: 'mvarma@hyderabadholdings.com',
      city: 'Hyderabad (Jubilee Hills)',
      tier: 'VIP Client',
      totalSpend: 1450000,
      totalOrders: 4,
      lastActive: '2026-11-20',
      gstin: '36AAACV1234F1Z0',
      primaryService: 'Catering Weddings'
    },
    {
      id: 'CUST-1002',
      name: 'Infosys Facility Desk (Raju K.)',
      businessOrFamily: 'Infosys SEZ Pocharam',
      phone: '+91 98881 44556',
      email: 'facility.hyd@infosys.com',
      city: 'Hyderabad (Pocharam)',
      tier: 'Corporate',
      totalSpend: 620000,
      totalOrders: 18,
      lastActive: '2026-11-28',
      gstin: '36AABCI9988G1ZQ',
      primaryService: 'Daily Lunch Boxes'
    },
    {
      id: 'CUST-1003',
      name: 'Dr. Rahul & Sneha',
      businessOrFamily: 'Care Hospitals Cardiology',
      phone: '+91 97001 88992',
      email: 'dr.rahul.s@carehospitals.com',
      city: 'Hyderabad (Gachibowli)',
      tier: 'VIP Client',
      totalSpend: 480000,
      totalOrders: 2,
      lastActive: '2026-11-15',
      primaryService: 'Catering Weddings'
    },
    {
      id: 'CUST-1004',
      name: 'Ratnadeep Supermarkets (Pvt Ltd)',
      businessOrFamily: 'Ratnadeep Retail HQ',
      phone: '+91 94400 11223',
      email: 'procurement@ratnadeep.com',
      city: 'Hyderabad (Banjara Hills)',
      tier: 'Corporate',
      totalSpend: 840000,
      totalOrders: 12,
      lastActive: '2026-11-26',
      gstin: '36AABCR5566K1ZM',
      primaryService: 'Podi / Pickles B2B'
    },
    {
      id: 'CUST-1005',
      name: 'Sunita Reddy',
      businessOrFamily: 'Personal Household',
      phone: '+91 99123 77889',
      email: 'sunita.reddy@gmail.com',
      city: 'Bengaluru (Koramangala)',
      tier: 'Frequent',
      totalSpend: 42000,
      totalOrders: 7,
      lastActive: '2026-11-24',
      primaryService: 'Podi / Pickles B2B'
    }
  ]);

  // New Customer Form State
  const [newName, setNewName] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newTier, setNewTier] = useState<'VIP Client' | 'Corporate' | 'Frequent' | 'Standard'>('Standard');
  const [newService, setNewService] = useState<'Catering Weddings' | 'Hotel Corporate Stays' | 'Daily Lunch Boxes' | 'Podi / Pickles B2B'>('Catering Weddings');

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone) return;
    const newCust: CustomerProfile = {
      id: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newName,
      businessOrFamily: newOrg || 'Independent Account',
      phone: newPhone,
      email: newEmail || 'no-email@client.com',
      city: newCity || 'Hyderabad',
      tier: newTier,
      totalSpend: 0,
      totalOrders: 0,
      lastActive: 'Just Added',
      primaryService: newService
    };
    setCustomers([newCust, ...customers]);
    setShowModal(false);
    setNewName('');
    setNewOrg('');
    setNewPhone('');
    setNewEmail('');
    notify(`Customer ${newName} successfully onboarded to Admin Directory!`);
  };

  const filtered = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.businessOrFamily.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.phone.includes(searchTerm);
    const matchesTier = selectedTier === 'ALL' || c.tier === selectedTier;
    return matchesSearch && matchesTier;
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
              <Users className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Client & Customer Directory</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Unified master database of wedding families, corporate tech parks, hotel guests, and supermarket accounts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => notify('Exported full customer list to CSV spreadsheet!')}
            className="px-3.5 py-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-gray-500" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>New Customer</span>
          </button>
        </div>
      </div>

      {/* High-level KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Total Client Accounts</span>
          <div className="text-xl font-extrabold text-[#1E1B4B] mt-1">{customers.length} Accounts</div>
          <span className="text-[11px] text-emerald-700 font-bold">100% KYC Verified</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Combined Lifetime GMV</span>
          <div className="text-xl font-extrabold text-[#5B21B6] mt-1">
            ₹{customers.reduce((sum, c) => sum + c.totalSpend, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">High-Retention Value</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">VIP & Corporate Clients</span>
          <div className="text-xl font-extrabold text-amber-600 mt-1">
            {customers.filter(c => c.tier === 'VIP Client' || c.tier === 'Corporate').length} Key Accounts
          </div>
          <span className="text-[11px] text-gray-400">82% Revenue Share</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Average Spend / Account</span>
          <div className="text-xl font-extrabold text-gray-900 mt-1">
            ₹{Math.round(customers.reduce((sum, c) => sum + c.totalSpend, 0) / customers.length).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">+18% YoY Growth</span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, organization or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'VIP Client', 'Corporate', 'Frequent', 'Standard'].map(tier => (
            <button
              key={tier}
              type="button"
              onClick={() => setSelectedTier(tier)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                selectedTier === tier 
                  ? 'bg-[#5B21B6] text-white shadow-xs' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Directory Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Client Profile</th>
                <th className="px-4 py-3">Organization / Family</th>
                <th className="px-4 py-3">Primary Service</th>
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3">Total Spend</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3 text-right">Quick Connect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-[#1E1B4B]">{c.name}</div>
                    <div className="text-[11px] text-gray-400">{c.phone} • {c.city}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-800">{c.businessOrFamily}</div>
                    {c.gstin && <div className="text-[10px] font-mono text-purple-700 font-semibold">{c.gstin}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] font-bold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg">
                      {c.primaryService}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      c.tier === 'VIP Client' ? 'bg-purple-100 text-[#5B21B6]' :
                      c.tier === 'Corporate' ? 'bg-blue-100 text-blue-800' :
                      c.tier === 'Frequent' ? 'bg-emerald-100 text-emerald-800' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {c.tier}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-extrabold text-gray-900">
                    ₹{c.totalSpend.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 font-bold text-gray-600">
                    {c.totalOrders} Contracts
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => notify(`Opening WhatsApp chat with ${c.name} (${c.phone})`)}
                      className="text-xs font-bold text-[#25D366] hover:underline cursor-pointer"
                    >
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => notify(`Initiating direct call to ${c.phone}`)}
                      className="text-xs font-bold text-[#5B21B6] hover:underline cursor-pointer"
                    >
                      Call
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: New Customer */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-base text-gray-900">Onboard New Customer</h3>
            <form onSubmit={handleAddCustomer} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Customer / Family Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. S. K. Narayana & Family"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Business / Entity</label>
                  <input
                    type="text"
                    placeholder="e.g. Narayana Logistics / Private"
                    value={newOrg}
                    onChange={(e) => setNewOrg(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98480 00000"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="client@gmail.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">City / Region</label>
                  <input
                    type="text"
                    placeholder="Hyderabad"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Client Tier</label>
                  <select
                    value={newTier}
                    onChange={(e) => setNewTier(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  >
                    <option value="Standard">Standard Account</option>
                    <option value="VIP Client">VIP Client</option>
                    <option value="Corporate">Corporate Tech Park</option>
                    <option value="Frequent">Frequent Buyer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Primary Engaged Service</label>
                <select
                  value={newService}
                  onChange={(e) => setNewService(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                >
                  <option value="Catering Weddings">Catering Weddings & Muhurthams</option>
                  <option value="Hotel Corporate Stays">Hotel Corporate Stays & Banquets</option>
                  <option value="Daily Lunch Boxes">Daily Lunch Box Corporate Subscriptions</option>
                  <option value="Podi / Pickles B2B">Karam Podi & Pickle Wholesale Distributorship</option>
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
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
