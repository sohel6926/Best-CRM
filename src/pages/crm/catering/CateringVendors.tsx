import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Building2, Phone, MapPin, DollarSign, ArrowUpRight, 
  CheckCircle, Plus, Search, FileText, ShoppingCart,
  Edit3, Trash2, X, Save
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface MandiVendor {
  id: string;
  name: string;
  category: 'Vegetables & Mandi' | 'Dairy & Paneer' | 'Grains & Kirana' | 'Meat & Poultry' | 'LPG Fuel & Dry Ice';
  contactPerson: string;
  phone: string;
  mandiLocation: string;
  outstandingBalance: number;
  lastPaymentDate: string;
  paymentTerms: string;
}

export const CateringVendors: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [vendors, setVendors] = useSyncedCrmState<MandiVendor>('catering-crm', 'vendors', [
    {
      id: 'v-1',
      name: 'Vikas Mandi Trading Co.',
      category: 'Vegetables & Mandi',
      contactPerson: 'Vikas Patil',
      phone: '+91 98221 78901',
      mandiLocation: 'APMC Yard, Shed 14',
      outstandingBalance: 34500,
      lastPaymentDate: 'Nov 20, 2026',
      paymentTerms: 'Weekly Clearing (Every Monday)'
    },
    {
      id: 'v-2',
      name: 'Gokul Dairy & Chhena Center',
      category: 'Dairy & Paneer',
      contactPerson: 'Mukesh Sharma',
      phone: '+91 98902 44321',
      mandiLocation: 'Dairy Colony Road',
      outstandingBalance: 48000,
      lastPaymentDate: 'Nov 24, 2026',
      paymentTerms: 'Payment on Morning Delivery'
    },
    {
      id: 'v-3',
      name: 'Mahalaxmi Kirana Wholesalers',
      category: 'Grains & Kirana',
      contactPerson: 'Sunil Agrawal',
      phone: '+91 97650 99812',
      mandiLocation: 'Grain Market Gate 2',
      outstandingBalance: 82000,
      lastPaymentDate: 'Nov 18, 2026',
      paymentTerms: '15 Days Credit'
    },
    {
      id: 'v-4',
      name: 'Al-Madina Fresh Meat & Poultry',
      category: 'Meat & Poultry',
      contactPerson: 'Javed Qureshi',
      phone: '+91 98230 55431',
      mandiLocation: 'Central Slaughter House Road',
      outstandingBalance: 29000,
      lastPaymentDate: 'Nov 22, 2026',
      paymentTerms: 'Per Function Bill Settlement'
    },
    {
      id: 'v-5',
      name: 'Bharat Gas Commercial Agency',
      category: 'LPG Fuel & Dry Ice',
      contactPerson: 'Ramesh Kadam',
      phone: '+91 98112 66782',
      mandiLocation: 'Industrial Estate Depot',
      outstandingBalance: 12500,
      lastPaymentDate: 'Nov 25, 2026',
      paymentTerms: 'Immediate UPI on Cylinder Drop'
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingVendor, setEditingVendor] = useState<MandiVendor | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<MandiVendor, 'id'>>({
    name: '',
    category: 'Vegetables & Mandi',
    contactPerson: '',
    phone: '',
    mandiLocation: '',
    outstandingBalance: 0,
    lastPaymentDate: 'Today',
    paymentTerms: 'Weekly Clearing',
  });

  const openAddModal = () => {
    setEditingVendor(null);
    setFormData({
      name: '',
      category: 'Vegetables & Mandi',
      contactPerson: '',
      phone: '',
      mandiLocation: '',
      outstandingBalance: 0,
      lastPaymentDate: 'Today',
      paymentTerms: 'Weekly Clearing',
    });
    setModalMode('add');
  };

  const openEditModal = (v: MandiVendor) => {
    setEditingVendor(v);
    setFormData({
      name: v.name,
      category: v.category,
      contactPerson: v.contactPerson,
      phone: v.phone,
      mandiLocation: v.mandiLocation,
      outstandingBalance: v.outstandingBalance,
      lastPaymentDate: v.lastPaymentDate,
      paymentTerms: v.paymentTerms,
    });
    setModalMode('edit');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (modalMode === 'add') {
      const newV: MandiVendor = {
        id: `v-${Date.now()}`,
        ...formData,
      };
      setVendors(prev => [...prev, newV]);
      onNotify?.(`Added "${formData.name}" to vendor directory!`);
    } else if (modalMode === 'edit' && editingVendor) {
      setVendors(prev => prev.map(v => v.id === editingVendor.id ? { ...v, ...formData } : v));
      onNotify?.(`Updated vendor "${formData.name}" details!`);
    }

    setModalMode(null);
    setEditingVendor(null);
  };

  const handleDelete = (id: string) => {
    const v = vendors.find(item => item.id === id);
    setVendors(prev => prev.filter(item => item.id !== id));
    setDeleteId(null);
    onNotify?.(`Removed "${v?.name || 'Vendor'}" from suppliers directory.`);
  };

  const clearBalance = (id: string) => {
    setVendors(prev => prev.map(v => {
      if (v.id === id) {
        onNotify?.(`Settled outstanding ₹${v.outstandingBalance.toLocaleString()} to ${v.name}`);
        return { ...v, outstandingBalance: 0, lastPaymentDate: 'Just now' };
      }
      return v;
    }));
  };

  const totalOutstanding = vendors.reduce((sum, v) => sum + v.outstandingBalance, 0);

  const filtered = vendors.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.mandiLocation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Mandi Vendors & Supplier Khata</h2>
            <p className="text-sm text-gray-500">Track credit balances, vegetable mandis, dairy farms, and weekly settlements</p>
          </div>
        </div>

        <button 
          onClick={openAddModal}
          className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add New Mandi Vendor
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Total Mandi Khata Outstanding</div>
          <div className="text-2xl font-bold text-amber-700 mt-1">₹{totalOutstanding.toLocaleString()}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">Across {vendors.length} certified suppliers</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Procurement Credit Period</div>
          <div className="text-2xl font-bold text-purple-900 mt-1">7 - 15 Days</div>
          <div className="text-[11px] text-purple-600 mt-0.5 font-medium">Negotiated wholesale terms</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">GST Input Credit (ITC) Available</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">₹18,450</div>
          <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">Eligible commercial tax credit</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-3 border-b border-purple-50">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Supplier Directory & Khata</h3>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input 
              type="text" 
              placeholder="Search vendor or mandi..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs border border-purple-200 rounded-xl text-gray-900 focus:outline-none focus:ring-1 focus:ring-purple-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-purple-50/70 text-purple-900 font-semibold border-b border-purple-100">
              <tr>
                <th className="py-3 px-4">Supplier Firm Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Contact Person</th>
                <th className="py-3 px-4">Mandi Depot</th>
                <th className="py-3 px-4 text-right">Credit Balance</th>
                <th className="py-3 px-4 text-center">Payment Terms</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {filtered.map(v => (
                <tr key={v.id} className="hover:bg-purple-50/30 transition-all">
                  <td className="py-3.5 px-4 font-bold text-gray-900">{v.name}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-[11px] font-medium border border-purple-100">
                      {v.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-600">
                    <div>{v.contactPerson}</div>
                    <div className="text-[10px] text-gray-400 font-mono">{v.phone}</div>
                  </td>
                  <td className="py-3.5 px-4 text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-purple-600" /> {v.mandiLocation}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-purple-950">
                    ₹{v.outstandingBalance.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-center text-gray-500 text-[11px]">{v.paymentTerms}</td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {v.outstandingBalance > 0 ? (
                        <button 
                          onClick={() => clearBalance(v.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold shadow-sm cursor-pointer"
                        >
                          Settle
                        </button>
                      ) : (
                        <span className="text-emerald-600 font-semibold text-[11px]">✓ Settled</span>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(v)}
                        className="p-1 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50 cursor-pointer"
                        title="Edit Vendor"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(v.id)}
                        className="p-1 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete Vendor"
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

      {/* Add / Edit Vendor Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleFormSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {modalMode === 'add' ? 'Add Mandi Supplier' : `Edit: ${editingVendor?.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Firm Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikas Mandi Trading Co."
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="Vegetables & Mandi">Vegetables & Mandi</option>
                    <option value="Dairy & Paneer">Dairy & Paneer</option>
                    <option value="Grains & Kirana">Grains & Kirana</option>
                    <option value="Meat & Poultry">Meat & Poultry</option>
                    <option value="LPG Fuel & Dry Ice">LPG Fuel & Dry Ice</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Contact Person</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vikas Patil"
                    value={formData.contactPerson}
                    onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98221 00000"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Credit Balance (₹)</label>
                  <input
                    type="number"
                    value={formData.outstandingBalance}
                    onChange={e => setFormData({ ...formData, outstandingBalance: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Mandi Depot Location</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. APMC Yard, Shed 14"
                  value={formData.mandiLocation}
                  onChange={e => setFormData({ ...formData, mandiLocation: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Payment Terms</label>
                <input
                  type="text"
                  placeholder="e.g. Weekly Clearing (Every Monday)"
                  value={formData.paymentTerms}
                  onChange={e => setFormData({ ...formData, paymentTerms: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{modalMode === 'add' ? 'Save Vendor' : 'Update Vendor'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-extrabold text-base text-gray-900">Confirm Deletion</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this vendor from your suppliers directory?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Delete Vendor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
