import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Users, Search, Filter, Plus, Phone, MapPin, 
  CreditCard, Calendar, CheckCircle2, MessageSquare, ExternalLink, Edit3, Trash2, X
} from 'lucide-react';

interface Subscriber {
  id: string;
  name: string;
  phone: string;
  company: string;
  officeAddress: string;
  plan: string;
  pricePerMonth: number;
  diet: 'Pure Veg' | 'Non-Veg (Wed/Fri)' | 'High-Protein' | 'Jain';
  autoDebit: 'Active (UPI)' | 'Active (Card)' | 'Manual Khata';
  renewalDate: string;
  status: 'Active' | 'Paused' | 'Expiring Soon';
}

export const LunchSubscribers: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dietFilter, setDietFilter] = useState('ALL');

  const [subscribers, setSubscribers] = useSyncedCrmState<Subscriber>('lunch-box-crm', 'subscribers', [
    {
      id: 'SUB-401',
      name: 'Dr. Srinivas Rao',
      phone: '+91 98490 11223',
      company: 'AIG Hospitals',
      officeAddress: 'OPD Block B, 3rd Floor, Gachibowli',
      plan: 'Executive 26-Day Monthly Thali',
      pricePerMonth: 3900,
      diet: 'Pure Veg',
      autoDebit: 'Active (UPI)',
      renewalDate: '2026-03-24',
      status: 'Active',
    },
    {
      id: 'SUB-402',
      name: 'Aditi Deshmukh',
      phone: '+91 99890 33441',
      company: 'Qualcomm India',
      officeAddress: 'Building B, Mindspace IT Park, Hitec City',
      plan: 'Corporate Veg Delight (22 Working Days)',
      pricePerMonth: 3080,
      diet: 'Pure Veg',
      autoDebit: 'Active (Card)',
      renewalDate: '2026-03-18',
      status: 'Active',
    },
    {
      id: 'SUB-403',
      name: 'Raghavan Pillai',
      phone: '+91 97001 88992',
      company: 'Microsoft IDC',
      officeAddress: 'Campus 2, Building 3, Gachibowli',
      plan: 'Non-Veg Flexi Pack (22 Days, 2 Non-Veg/Wk)',
      pricePerMonth: 3740,
      diet: 'Non-Veg (Wed/Fri)',
      autoDebit: 'Active (UPI)',
      renewalDate: '2026-03-05',
      status: 'Expiring Soon',
    },
    {
      id: 'SUB-404',
      name: 'Nisha Sundaram',
      phone: '+91 98850 44556',
      company: 'Tech Mahindra',
      officeAddress: 'Tower 4, SEZ Cyber City, Madhapur',
      plan: 'Keto / High-Protein Fitness Plan',
      pricePerMonth: 4400,
      diet: 'High-Protein',
      autoDebit: 'Active (UPI)',
      renewalDate: '2026-03-29',
      status: 'Active',
    },
    {
      id: 'SUB-405',
      name: 'Harsh Vardhan Jain',
      phone: '+91 98480 66778',
      company: 'Deloitte USI',
      officeAddress: 'Block C, Knowledge City, Raidurg',
      plan: 'Pure Jain Sattvik Meal Plan',
      pricePerMonth: 3300,
      diet: 'Jain',
      autoDebit: 'Manual Khata',
      renewalDate: '2026-03-02',
      status: 'Paused',
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSubscriber, setEditingSubscriber] = useState<Subscriber | null>(null);
  const [deleteSubscriberId, setDeleteSubscriberId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Subscriber>>({
    name: '',
    phone: '',
    company: '',
    officeAddress: '',
    plan: 'Executive 26-Day Monthly Thali',
    pricePerMonth: 3900,
    diet: 'Pure Veg',
    autoDebit: 'Active (UPI)',
    renewalDate: '2026-04-01',
    status: 'Active',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.company) return;
    const newSub: Subscriber = {
      id: `SUB-${Math.floor(400 + Math.random() * 500)}`,
      name: formData.name || '',
      phone: formData.phone || '+91 98000 00000',
      company: formData.company || '',
      officeAddress: formData.officeAddress || '',
      plan: formData.plan || 'Executive 26-Day Monthly Thali',
      pricePerMonth: Number(formData.pricePerMonth) || 3500,
      diet: formData.diet as any || 'Pure Veg',
      autoDebit: formData.autoDebit as any || 'Active (UPI)',
      renewalDate: formData.renewalDate || '2026-04-01',
      status: formData.status as any || 'Active',
    };
    setSubscribers([newSub, ...subscribers]);
    setShowAddModal(false);
    onNotify?.(`Subscriber ${newSub.name} added successfully!`);
    setFormData({
      name: '',
      phone: '',
      company: '',
      officeAddress: '',
      plan: 'Executive 26-Day Monthly Thali',
      pricePerMonth: 3900,
      diet: 'Pure Veg',
      autoDebit: 'Active (UPI)',
      renewalDate: '2026-04-01',
      status: 'Active',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubscriber) return;
    setSubscribers(subscribers.map(s => s.id === editingSubscriber.id ? editingSubscriber : s));
    onNotify?.(`Subscriber ${editingSubscriber.name} updated!`);
    setEditingSubscriber(null);
  };

  const handleDelete = () => {
    if (!deleteSubscriberId) return;
    const target = subscribers.find(s => s.id === deleteSubscriberId);
    setSubscribers(subscribers.filter(s => s.id !== deleteSubscriberId));
    onNotify?.(`Subscriber ${target?.name || deleteSubscriberId} removed!`);
    setDeleteSubscriberId(null);
  };

  const filtered = subscribers.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.officeAddress.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDiet = dietFilter === 'ALL' || s.diet === dietFilter;
    return matchesSearch && matchesDiet;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Subscriber CRM & Mandates</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Active Subscribers & Corporate Plans</h2>
          <p className="text-xs text-[#64748B]">
            Automated recurring auto-debit plans, corporate addresses, delivery preferences & renewal desk.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Subscriber</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Active Subscriptions</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">{subscribers.filter(s => s.status === 'Active').length} Active</p>
          <span className="text-[11px] text-emerald-600 font-semibold">94% Monthly Renewal Rate</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Monthly Recurring Rev</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">₹{subscribers.reduce((acc, s) => acc + s.pricePerMonth, 0).toLocaleString('en-IN')}</p>
          <span className="text-[11px] text-gray-500">Auto-debit on 1st & 15th</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">UPI Autopay Enrolled</span>
          <p className="text-2xl font-black text-blue-600 mt-1">{subscribers.filter(s => s.autoDebit.includes('UPI')).length} Customers</p>
          <span className="text-[11px] text-gray-500">Zero collection follow-ups</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Renewals Pending</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{subscribers.filter(s => s.status === 'Expiring Soon').length} Accounts</p>
          <span className="text-[11px] text-amber-700 font-medium">WhatsApp reminders queued</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by subscriber, company or tech park..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#5B21B6]"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Pure Veg', 'Non-Veg (Wed/Fri)', 'High-Protein', 'Jain'].map((diet) => (
            <button
              key={diet}
              type="button"
              onClick={() => setDietFilter(diet)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                dietFilter === diet
                  ? 'bg-[#5B21B6] text-white shadow-xs'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {diet}
            </button>
          ))}
        </div>
      </div>

      {/* Subscribers Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-[#E2E8F0]">
              <th className="py-3 px-4">Subscriber &amp; Phone</th>
              <th className="py-3 px-4">Company &amp; Address</th>
              <th className="py-3 px-4">Plan &amp; Diet</th>
              <th className="py-3 px-4">Monthly &amp; Auto-Debit</th>
              <th className="py-3 px-4">Renewal &amp; Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  No subscribers match your search or filter.
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id} className="hover:bg-purple-50/20 transition align-top">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="text-[10px] font-mono font-bold text-[#5B21B6] bg-purple-50 px-2 py-0.5 rounded-md">
                      {s.id}
                    </span>
                    <p className="font-extrabold text-[#1E1B4B] mt-1">{s.name}</p>
                    <a href={`tel:${s.phone}`} className="text-[11px] text-[#5B21B6] font-mono hover:underline">
                      {s.phone}
                    </a>
                  </td>
                  <td className="py-3.5 px-4 max-w-[230px]">
                    <p className="font-bold text-gray-800">{s.company}</p>
                    <p className="text-[11px] text-gray-500 flex items-start gap-1 mt-0.5">
                      <MapPin className="h-3 w-3 text-gray-400 shrink-0 mt-0.5" />
                      <span>{s.officeAddress}</span>
                    </p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-[#1E1B4B]">{s.plan}</p>
                    <p className="text-[11px] font-bold text-purple-700 mt-0.5">{s.diet}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-black text-[#5B21B6]">₹{s.pricePerMonth} / mo</p>
                    <p className="text-[11px] font-bold text-emerald-700 mt-0.5">{s.autoDebit}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap space-y-1">
                    <div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        s.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                        s.status === 'Paused' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {s.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-600">Renewal: {s.renewalDate}</p>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onNotify?.(`WhatsApp invoice sent to ${s.name} (${s.phone})`)}
                        className="p-1.5 rounded-lg border border-gray-200 hover:bg-purple-50 text-[#5B21B6] transition cursor-pointer"
                        title="WhatsApp Invoice"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSubscriber(s)}
                        className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition cursor-pointer"
                        title="Edit Subscriber"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteSubscriberId(s.id)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        title="Delete Subscriber"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </PaginatedTable>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Add New Subscriber</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Subscriber Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="+91 98..."
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Company / Tech Park</label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Amazon HYD11"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Monthly Fee (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.pricePerMonth}
                    onChange={(e) => setFormData({ ...formData, pricePerMonth: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Office / Desk Address</label>
                <input
                  type="text"
                  required
                  value={formData.officeAddress}
                  onChange={(e) => setFormData({ ...formData, officeAddress: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Tower 3, Floor 6, Desk #44"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Diet Preference</label>
                  <select
                    value={formData.diet}
                    onChange={(e) => setFormData({ ...formData, diet: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Pure Veg">Pure Veg</option>
                    <option value="Non-Veg (Wed/Fri)">Non-Veg (Wed/Fri)</option>
                    <option value="High-Protein">High-Protein</option>
                    <option value="Jain">Jain</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Auto-Debit</label>
                  <select
                    value={formData.autoDebit}
                    onChange={(e) => setFormData({ ...formData, autoDebit: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Active (UPI)">Active (UPI)</option>
                    <option value="Active (Card)">Active (Card)</option>
                    <option value="Manual Khata">Manual Khata</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Paused">Paused</option>
                    <option value="Expiring Soon">Expiring Soon</option>
                  </select>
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
                  Save Subscriber
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingSubscriber && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Subscriber ({editingSubscriber.id})</h3>
              <button onClick={() => setEditingSubscriber(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Subscriber Name</label>
                  <input
                    type="text"
                    required
                    value={editingSubscriber.name}
                    onChange={(e) => setEditingSubscriber({ ...editingSubscriber, name: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={editingSubscriber.phone}
                    onChange={(e) => setEditingSubscriber({ ...editingSubscriber, phone: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Company</label>
                  <input
                    type="text"
                    required
                    value={editingSubscriber.company}
                    onChange={(e) => setEditingSubscriber({ ...editingSubscriber, company: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Monthly Fee (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingSubscriber.pricePerMonth}
                    onChange={(e) => setEditingSubscriber({ ...editingSubscriber, pricePerMonth: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Office / Desk Address</label>
                <input
                  type="text"
                  required
                  value={editingSubscriber.officeAddress}
                  onChange={(e) => setEditingSubscriber({ ...editingSubscriber, officeAddress: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Diet</label>
                  <select
                    value={editingSubscriber.diet}
                    onChange={(e) => setEditingSubscriber({ ...editingSubscriber, diet: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Pure Veg">Pure Veg</option>
                    <option value="Non-Veg (Wed/Fri)">Non-Veg (Wed/Fri)</option>
                    <option value="High-Protein">High-Protein</option>
                    <option value="Jain">Jain</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Auto-Debit</label>
                  <select
                    value={editingSubscriber.autoDebit}
                    onChange={(e) => setEditingSubscriber({ ...editingSubscriber, autoDebit: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Active (UPI)">Active (UPI)</option>
                    <option value="Active (Card)">Active (Card)</option>
                    <option value="Manual Khata">Manual Khata</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingSubscriber.status}
                    onChange={(e) => setEditingSubscriber({ ...editingSubscriber, status: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Paused">Paused</option>
                    <option value="Expiring Soon">Expiring Soon</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingSubscriber(null)}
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
      {deleteSubscriberId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Remove Subscriber</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove subscriber <span className="font-bold text-gray-900">{deleteSubscriberId}</span>? This will cancel future auto-debits.
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteSubscriberId(null)}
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
