import React, { useState } from 'react';
import { 
  Users, Search, Plus, Filter, Phone, Mail, 
  Building2, Calendar, Star, DollarSign, Download, MessageSquare, ArrowUpRight, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../components/PaginatedTable';

interface CustomerProfile {
  id: string;
  name: string;
  businessOrFamily: string;
  phone: string;
  secondaryPhone?: string;
  email: string;
  city: string;
  tier: 'VIP Client' | 'Corporate' | 'Frequent' | 'Standard';
  totalSpend: number;
  totalOrders: number;
  lastActive: string;
  gstin?: string;
  creditLimit?: number;
  creditDays?: number;
  blacklisted?: boolean;
  marketingConsent?: boolean;
  referredBy?: string;
  primaryService: 'Catering Weddings' | 'Hotel Corporate Stays' | 'Daily Lunch Boxes' | 'Podi / Pickles B2B';
}

export const AdminCustomers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTier, setSelectedTier] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerProfile | null>(null);
  const [view360Customer, setView360Customer] = useState<CustomerProfile | null>(null);
  const [deleteCustomerId, setDeleteCustomerId] = useState<string | null>(null);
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
      businessOrFamily: 'AIG Hospitals Cardiology',
      phone: '+91 97001 22889',
      email: 'rahul.sneha@aig.org',
      city: 'Hyderabad (Gachibowli)',
      tier: 'Frequent',
      totalSpend: 185000,
      totalOrders: 2,
      lastActive: '2026-11-15',
      primaryService: 'Hotel Corporate Stays'
    },
    {
      id: 'CUST-1004',
      name: 'Ratnadeep Supermarkets (Regional Hub)',
      businessOrFamily: 'Ratnadeep Retail Pvt Ltd',
      phone: '+91 98480 99812',
      email: 'procurement.fmcg@ratnadeep.in',
      city: 'Hyderabad (Madhapur)',
      tier: 'VIP Client',
      totalSpend: 980000,
      totalOrders: 12,
      lastActive: '2026-11-25',
      gstin: '36AAACR5566K1ZU',
      primaryService: 'Podi / Pickles B2B'
    }
  ]);

  const [formData, setFormData] = useState({
    name: '',
    businessOrFamily: '',
    phone: '',
    email: '',
    city: 'Hyderabad',
    tier: 'Standard' as CustomerProfile['tier'],
    primaryService: 'Catering Weddings' as CustomerProfile['primaryService'],
    gstin: '',
    totalSpend: 0,
    totalOrders: 1
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      businessOrFamily: '',
      phone: '+91 ',
      email: '',
      city: 'Hyderabad',
      tier: 'Standard',
      primaryService: 'Catering Weddings',
      gstin: '',
      totalSpend: 0,
      totalOrders: 1
    });
    setShowModal(true);
  };

  const handleOpenEdit = (c: CustomerProfile) => {
    setEditingCustomer(c);
    setFormData({
      name: c.name,
      businessOrFamily: c.businessOrFamily,
      phone: c.phone,
      email: c.email,
      city: c.city,
      tier: c.tier,
      primaryService: c.primaryService,
      gstin: c.gstin || '',
      totalSpend: c.totalSpend,
      totalOrders: c.totalOrders
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    const newC: CustomerProfile = {
      id: `CUST-${Date.now().toString().slice(-4)}`,
      name: formData.name,
      businessOrFamily: formData.businessOrFamily,
      phone: formData.phone,
      email: formData.email || `${formData.name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      city: formData.city,
      tier: formData.tier,
      totalSpend: Number(formData.totalSpend),
      totalOrders: Number(formData.totalOrders),
      lastActive: new Date().toISOString().split('T')[0],
      gstin: formData.gstin || undefined,
      primaryService: formData.primaryService
    };
    setCustomers([newC, ...customers]);
    setShowModal(false);
    notify(`New customer profile added for ${newC.name}`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer || !formData.name.trim()) return;
    setCustomers(customers.map(c => c.id === editingCustomer.id ? {
      ...c,
      name: formData.name,
      businessOrFamily: formData.businessOrFamily,
      phone: formData.phone,
      email: formData.email,
      city: formData.city,
      tier: formData.tier,
      primaryService: formData.primaryService,
      gstin: formData.gstin || undefined,
      totalSpend: Number(formData.totalSpend),
      totalOrders: Number(formData.totalOrders)
    } : c));
    setEditingCustomer(null);
    notify(`Customer profile for ${formData.name} updated successfully`);
  };

  const handleDelete = () => {
    if (!deleteCustomerId) return;
    const target = customers.find(c => c.id === deleteCustomerId);
    setCustomers(customers.filter(c => c.id !== deleteCustomerId));
    setDeleteCustomerId(null);
    notify(`Customer ${target?.name || deleteCustomerId} removed from directory.`);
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
              <Users className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Master Customer Directory & CRM Profiles</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Consolidated directory of High-Net-Worth families, corporate accounts, and retail B2B supermarket partners.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>New Customer</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Total Active Clients</span>
          <div className="text-xl font-extrabold text-gray-900 mt-1">{customers.length} Profiles</div>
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
            ₹{Math.round(customers.reduce((sum, c) => sum + c.totalSpend, 0) / (customers.length || 1)).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">+18% YoY Growth</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Total Account Volume</span>
          <div className="text-xl font-extrabold text-[#5B21B6] mt-1">
            ₹{customers.reduce((sum, c) => sum + c.totalSpend, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-purple-700 font-bold">Lifetime Customer GMV</span>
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
          <button
            type="button"
            onClick={() => {
              const seen = new Map<string, CustomerProfile>();
              let merged = 0;
              customers.forEach((c) => {
                const key = c.phone.replace(/\D/g, '');
                if (seen.has(key)) {
                  merged++;
                  const prev = seen.get(key)!;
                  prev.totalSpend += c.totalSpend;
                  prev.totalOrders += c.totalOrders;
                } else {
                  seen.set(key, { ...c });
                }
              });
              setCustomers(Array.from(seen.values()));
              notify(merged > 0 ? `Merged ${merged} duplicate customer(s)` : 'No duplicate phones found — directory is clean!');
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap bg-purple-50 text-[#5B21B6] border border-purple-200 hover:bg-purple-100 cursor-pointer"
          >
            Merge Duplicates
          </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Client Profile</th>
                <th className="px-4 py-3">Organization / Family</th>
                <th className="px-4 py-3">Primary Service</th>
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3">Total Spend</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3 text-right">Actions</th>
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
                  <td className="px-4 py-3 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setView360Customer(c)}
                      className="px-2 py-1 text-[10px] font-extrabold text-[#5B21B6] bg-purple-50 hover:bg-purple-100 rounded-lg transition cursor-pointer"
                      title="Customer 360 View"
                    >
                      360°
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(c)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                      title="Edit Profile"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteCustomerId(c.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete Customer"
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
      {(showModal || editingCustomer) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingCustomer ? 'Edit Customer Profile' : 'New Customer Profile'}</h3>
              <button onClick={() => { setShowModal(false); setEditingCustomer(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingCustomer ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Client / Contact Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. M. Varma"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Organization / Family</label>
                  <input
                    type="text"
                    required
                    value={formData.businessOrFamily}
                    onChange={e => setFormData({ ...formData, businessOrFamily: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Tier</label>
                  <select
                    value={formData.tier}
                    onChange={e => setFormData({ ...formData, tier: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="VIP Client">VIP Client</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Frequent">Frequent</option>
                    <option value="Standard">Standard</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Primary Service</label>
                  <select
                    value={formData.primaryService}
                    onChange={e => setFormData({ ...formData, primaryService: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Catering Weddings">Catering Weddings</option>
                    <option value="Hotel Corporate Stays">Hotel Corporate Stays</option>
                    <option value="Daily Lunch Boxes">Daily Lunch Boxes</option>
                    <option value="Podi / Pickles B2B">Podi / Pickles B2B</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Total Spend (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.totalSpend}
                    onChange={e => setFormData({ ...formData, totalSpend: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Total Contracts</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.totalOrders}
                    onChange={e => setFormData({ ...formData, totalOrders: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingCustomer(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer 360° Modal */}
      {view360Customer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-[#5B21B6]">Customer 360° Profile</span>
                <h3 className="font-bold text-base text-gray-900">{view360Customer.name}</h3>
              </div>
              <button onClick={() => setView360Customer(null)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <div className="space-y-2.5 bg-[#FAF8FF] p-3.5 rounded-xl border border-[#EDE9FE]">
              <div className="flex justify-between"><span className="text-gray-500">Primary Phone:</span><span className="font-bold">{view360Customer.phone}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Secondary Phone:</span><span className="font-bold">{view360Customer.secondaryPhone || '+91 90000 11223'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">GSTIN:</span><span className="font-mono font-bold">{view360Customer.gstin || 'Unregistered'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Credit Limit / Days:</span><span className="font-bold">₹{(view360Customer.creditLimit ?? 100000).toLocaleString('en-IN')} / {view360Customer.creditDays ?? 15} days</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Referred By:</span><span className="font-bold">{view360Customer.referredBy || 'Direct Website'}</span></div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const next = !view360Customer.marketingConsent;
                  setCustomers(customers.map(x => x.id === view360Customer.id ? { ...x, marketingConsent: next } : x));
                  setView360Customer({ ...view360Customer, marketingConsent: next });
                  notify(`Marketing consent ${next ? 'Granted' : 'Opted Out'}`);
                }}
                className={`p-2.5 rounded-xl font-bold border cursor-pointer ${view360Customer.marketingConsent !== false ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-gray-50 border-gray-200 text-gray-600'}`}
              >
                Marketing: {view360Customer.marketingConsent !== false ? 'Opted In' : 'Opted Out'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !view360Customer.blacklisted;
                  setCustomers(customers.map(x => x.id === view360Customer.id ? { ...x, blacklisted: next } : x));
                  setView360Customer({ ...view360Customer, blacklisted: next });
                  notify(next ? 'Customer Blacklisted' : 'Removed from Blacklist');
                }}
                className={`p-2.5 rounded-xl font-bold border cursor-pointer ${view360Customer.blacklisted ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-gray-50 border-gray-200 text-gray-700'}`}
              >
                {view360Customer.blacklisted ? 'Blacklisted (Click to Clear)' : 'Status: Good Standing'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteCustomerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Customer</h3>
            <p className="text-gray-600">Remove customer profile <span className="font-bold text-gray-900">{customers.find(c => c.id === deleteCustomerId)?.name}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCustomerId(null)}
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
