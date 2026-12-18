import React, { useState } from 'react';
import { 
  Building2, Search, Plus, Filter, Download, 
  Phone, DollarSign, CheckCircle2, Clock, AlertTriangle, ArrowRight, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../components/PaginatedTable';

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
      name: 'Guntur Chilli Yard Commission Agent',
      category: 'Spices & Red Chillies',
      location: 'Guntur Mirchi Yard, AP',
      phone: '+91 97001 88992',
      gstin: '37AAACG9911C1ZO',
      totalBilled: 165000,
      totalPaid: 120000,
      outstandingBalance: 45000,
      paymentTerms: '7 Days Credit',
      status: 'Payment Due'
    },
    {
      id: 'VND-04',
      name: 'Vijaya Dairy & Fresh Malai Paneer Depot',
      category: 'Dairy & Paneer',
      location: 'Shamshabad, Hyderabad',
      phone: '+91 98499 55667',
      gstin: '36AAACV8899H1ZK',
      totalBilled: 94000,
      totalPaid: 94000,
      outstandingBalance: 0,
      paymentTerms: 'Immediate UPI',
      status: 'All Cleared'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorAccount | null>(null);
  const [deleteVendorId, setDeleteVendorId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<VendorAccount, 'id'>>({
    name: '',
    category: 'Grains & Pulses Mandi',
    location: '',
    phone: '+91 ',
    gstin: '',
    totalBilled: 100000,
    totalPaid: 100000,
    outstandingBalance: 0,
    paymentTerms: '15 Days Credit',
    status: 'All Cleared'
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      category: 'Grains & Pulses Mandi',
      location: 'Hyderabad',
      phone: '+91 ',
      gstin: '36AAACB1122D1Z4',
      totalBilled: 50000,
      totalPaid: 50000,
      outstandingBalance: 0,
      paymentTerms: '15 Days Credit',
      status: 'All Cleared'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (v: VendorAccount) => {
    setEditingVendor(v);
    setFormData({
      name: v.name,
      category: v.category,
      location: v.location,
      phone: v.phone,
      gstin: v.gstin,
      totalBilled: v.totalBilled,
      totalPaid: v.totalPaid,
      outstandingBalance: v.outstandingBalance,
      paymentTerms: v.paymentTerms,
      status: v.status
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    const billed = Number(formData.totalBilled);
    const paid = Number(formData.totalPaid);
    const outstanding = billed - paid;
    const newV: VendorAccount = {
      id: `VND-0${vendors.length + 1}`,
      ...formData,
      totalBilled: billed,
      totalPaid: paid,
      outstandingBalance: outstanding > 0 ? outstanding : 0,
      status: outstanding > 0 ? 'Payment Due' : 'All Cleared'
    };
    setVendors([newV, ...vendors]);
    setShowAddModal(false);
    notify(`Vendor account "${newV.name}" created!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVendor || !formData.name.trim()) return;
    const billed = Number(formData.totalBilled);
    const paid = Number(formData.totalPaid);
    const outstanding = billed - paid;
    setVendors(vendors.map(v => v.id === editingVendor.id ? {
      ...v,
      ...formData,
      totalBilled: billed,
      totalPaid: paid,
      outstandingBalance: outstanding > 0 ? outstanding : 0,
      status: outstanding > 0 ? 'Payment Due' : 'All Cleared'
    } : v));
    setEditingVendor(null);
    notify(`Vendor #${editingVendor.id} updated successfully!`);
  };

  const handleDelete = () => {
    if (!deleteVendorId) return;
    const v = vendors.find(x => x.id === deleteVendorId);
    setVendors(vendors.filter(x => x.id !== deleteVendorId));
    setDeleteVendorId(null);
    notify(`Vendor ${v?.name || deleteVendorId} removed.`);
  };

  const filtered = vendors.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          v.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCat === 'ALL' || v.category === selectedCat;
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
              <Building2 className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Vendor Management & Mandi Supplier Dues</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Begum Bazar pulses, Tenali cold-pressed oil, Guntur mirchi mandi, and dairy depots.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Vendor Account</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search vendor name, mandi location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Grains & Pulses Mandi', 'Oils & Ghee Mills', 'Spices & Red Chillies', 'Dairy & Paneer'].map(cat => (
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

      {/* Vendors Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Vendor / Mandi Depot</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Credit Terms</th>
                <th className="px-4 py-3">Billed / Paid</th>
                <th className="px-4 py-3">Outstanding</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(v => (
                <tr key={v.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <span className="font-mono text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                      {v.id}
                    </span>
                    <div className="font-extrabold text-[#1E1B4B] mt-0.5">{v.name}</div>
                    <div className="text-[11px] text-gray-400">{v.location} • {v.phone}</div>
                  </td>
                  <td className="px-4 py-3 font-bold text-gray-800">{v.category}</td>
                  <td className="px-4 py-3 text-gray-700">{v.paymentTerms}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-900">₹{v.totalBilled.toLocaleString('en-IN')}</div>
                    <div className="text-[11px] text-emerald-600">Paid: ₹{v.totalPaid.toLocaleString('en-IN')}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className={`font-black ${v.outstandingBalance > 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                      ₹{v.outstandingBalance.toLocaleString('en-IN')}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      v.status === 'All Cleared' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(v)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                      title="Edit Vendor"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteVendorId(v.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete Vendor"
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
      {(showAddModal || editingVendor) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingVendor ? 'Edit Vendor' : 'New Vendor Account'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingVendor(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingVendor ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Vendor / Business Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Begum Bazar Kirana Syndicate"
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
                    <option value="Grains & Pulses Mandi">Grains & Pulses Mandi</option>
                    <option value="Oils & Ghee Mills">Oils & Ghee Mills</option>
                    <option value="Spices & Red Chillies">Spices & Red Chillies</option>
                    <option value="Dairy & Paneer">Dairy & Paneer</option>
                    <option value="Packaging & Containers">Packaging & Containers</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Location</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Begum Bazar, Hyderabad"
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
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
                <div>
                  <label className="font-bold text-gray-700">GSTIN</label>
                  <input
                    type="text"
                    value={formData.gstin}
                    onChange={e => setFormData({ ...formData, gstin: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Total Billed (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.totalBilled}
                    onChange={e => setFormData({ ...formData, totalBilled: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Total Paid (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.totalPaid}
                    onChange={e => setFormData({ ...formData, totalPaid: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Credit Terms</label>
                <select
                  value={formData.paymentTerms}
                  onChange={e => setFormData({ ...formData, paymentTerms: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="Immediate UPI">Immediate UPI</option>
                  <option value="7 Days Credit">7 Days Credit</option>
                  <option value="15 Days Credit">15 Days Credit</option>
                  <option value="30 Days Net">30 Days Net</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingVendor(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteVendorId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Vendor</h3>
            <p className="text-gray-600">Remove vendor account <span className="font-bold text-gray-900">{vendors.find(x => x.id === deleteVendorId)?.name}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteVendorId(null)}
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
