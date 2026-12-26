import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Building2, Store, Phone, MapPin, DollarSign, 
  CheckCircle2, Plus, Search, Share2, ArrowRight, Edit3, Trash2, X
} from 'lucide-react';

interface RetailStore {
  id: string;
  storeName: string;
  contactPerson: string;
  phone: string;
  cityArea: string;
  storeType: 'Supermarket Chain' | 'Traditional Kirana' | 'Gourmet Food Store';
  creditTerms: '15 Days Credit' | '30 Days Credit' | 'Cash on Delivery';
  monthlySupplyPouches: number;
  outstandingBalance: number;
  lastPaymentDate: string;
}

export const KaramWholesale: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [stores, setStores] = useSyncedCrmState<RetailStore>('karam-podi-crm', 'wholesale', [
    {
      id: 'ret-1',
      storeName: 'Ratnadeep Supermarket (Banjara Hills)',
      contactPerson: 'Suresh Reddy (Store Manager)',
      phone: '+91 98490 22109',
      cityArea: 'Hyderabad (Road No 12)',
      storeType: 'Supermarket Chain',
      creditTerms: '30 Days Credit',
      monthlySupplyPouches: 600,
      outstandingBalance: 48500,
      lastPaymentDate: '10 Nov 2026'
    },
    {
      id: 'ret-2',
      storeName: 'Vijetha Supermarket (Kukatpally)',
      contactPerson: 'Anil Kumar',
      phone: '+91 97001 44521',
      cityArea: 'Hyderabad (KPHB Colony)',
      storeType: 'Supermarket Chain',
      creditTerms: '30 Days Credit',
      monthlySupplyPouches: 450,
      outstandingBalance: 36000,
      lastPaymentDate: '15 Nov 2026'
    },
    {
      id: 'ret-3',
      storeName: 'Heritage Fresh (Madhapur)',
      contactPerson: 'N. Sitaram',
      phone: '+91 98850 33109',
      cityArea: 'Hyderabad (Ayyappa Society)',
      storeType: 'Supermarket Chain',
      creditTerms: '15 Days Credit',
      monthlySupplyPouches: 300,
      outstandingBalance: 12500,
      lastPaymentDate: '22 Nov 2026'
    },
    {
      id: 'ret-4',
      storeName: 'Gourmet South Flavors (Indiranagar)',
      contactPerson: 'P. Mahesh',
      phone: '+91 98221 66509',
      cityArea: 'Bengaluru (100ft Road)',
      storeType: 'Gourmet Food Store',
      creditTerms: 'Cash on Delivery',
      monthlySupplyPouches: 250,
      outstandingBalance: 0,
      lastPaymentDate: '24 Nov 2026'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStore, setEditingStore] = useState<RetailStore | null>(null);
  const [deleteStoreId, setDeleteStoreId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<RetailStore>>({
    storeName: '',
    contactPerson: '',
    phone: '',
    cityArea: '',
    storeType: 'Supermarket Chain',
    creditTerms: '30 Days Credit',
    monthlySupplyPouches: 200,
    outstandingBalance: 0,
    lastPaymentDate: 'Today',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.storeName) return;
    const item: RetailStore = {
      id: `ret-${stores.length + 1}`,
      storeName: formData.storeName || '',
      contactPerson: formData.contactPerson || '',
      phone: formData.phone || '+91 98000 00000',
      cityArea: formData.cityArea || 'Hyderabad',
      storeType: formData.storeType as any || 'Supermarket Chain',
      creditTerms: formData.creditTerms as any || '30 Days Credit',
      monthlySupplyPouches: Number(formData.monthlySupplyPouches) || 200,
      outstandingBalance: Number(formData.outstandingBalance) || 0,
      lastPaymentDate: formData.lastPaymentDate || 'Today',
    };
    setStores([...stores, item]);
    setShowAddModal(false);
    onNotify?.(`Store "${item.storeName}" registered!`);
    setFormData({
      storeName: '',
      contactPerson: '',
      phone: '',
      cityArea: '',
      storeType: 'Supermarket Chain',
      creditTerms: '30 Days Credit',
      monthlySupplyPouches: 200,
      outstandingBalance: 0,
      lastPaymentDate: 'Today',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStore) return;
    setStores(stores.map(s => s.id === editingStore.id ? editingStore : s));
    onNotify?.(`Store ${editingStore.storeName} updated!`);
    setEditingStore(null);
  };

  const handleDelete = () => {
    if (!deleteStoreId) return;
    setStores(stores.filter(s => s.id !== deleteStoreId));
    onNotify?.(`Store deleted!`);
    setDeleteStoreId(null);
  };

  const filtered = stores.filter(s => 
    s.storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.cityArea.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Retail Distribution Network</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Supermarket & Kirana Wholesale Accounts</h2>
          <p className="text-xs text-[#64748B]">
            Manage retail store racks, monthly pouch consignments, outstanding credit balances and collection visits.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Onboard Retail Store</span>
          </button>
        </div>
      </div>

      {/* Stores Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-x-auto">
        <PaginatedTable
          defaultPageSize={5}
          filterOptions={['15 Days Credit', '30 Days Credit', 'Cash on Delivery']}
          filterPlaceholder="Filter retail stores..."
          className="w-full text-left border-collapse min-w-[900px]"
        >
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-[#E2E8F0]">
              <th className="py-3 px-4">Store &amp; Area</th>
              <th className="py-3 px-4">Contact &amp; Phone</th>
              <th className="py-3 px-4">Credit Terms</th>
              <th className="py-3 px-4">Monthly Pouches</th>
              <th className="py-3 px-4">Outstanding &amp; Last Paid</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4">
                  <span className="text-[10px] font-mono font-bold text-[#5B21B6] bg-purple-50 px-2 py-0.5 rounded-md">
                    {s.id} • {s.storeType}
                  </span>
                  <p className="font-extrabold text-[#1E1B4B] mt-1">{s.storeName}</p>
                  <p className="text-[11px] text-gray-500">{s.cityArea}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-800">{s.contactPerson}</p>
                  <p className="text-[11px] text-gray-600 font-mono">{s.phone}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-[#5B21B6]">
                  {s.creditTerms}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-bold text-[#5B21B6]">
                  {s.monthlySupplyPouches} units / mo
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className={`font-black ${s.outstandingBalance > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                    ₹{s.outstandingBalance.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-gray-500">Last: {s.lastPaymentDate}</p>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingStore(s)}
                      className="p-1.5 text-gray-500 hover:text-purple-700 rounded-lg hover:bg-purple-50 cursor-pointer"
                      title="Edit Store"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteStoreId(s.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                      title="Delete Store"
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

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Onboard Retail Store</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Store Name</label>
                <input
                  type="text"
                  required
                  value={formData.storeName}
                  onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Vijetha Supermarket"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Contact Person</label>
                  <input
                    type="text"
                    required
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">City / Branch Location</label>
                <input
                  type="text"
                  required
                  value={formData.cityArea}
                  onChange={(e) => setFormData({ ...formData, cityArea: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Hyderabad (Gachibowli)"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Monthly Pouches</label>
                  <input
                    type="number"
                    required
                    value={formData.monthlySupplyPouches}
                    onChange={(e) => setFormData({ ...formData, monthlySupplyPouches: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Credit Terms</label>
                  <select
                    value={formData.creditTerms}
                    onChange={(e) => setFormData({ ...formData, creditTerms: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="15 Days Credit">15 Days Credit</option>
                    <option value="30 Days Credit">30 Days Credit</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Store Type</label>
                  <select
                    value={formData.storeType}
                    onChange={(e) => setFormData({ ...formData, storeType: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Supermarket Chain">Supermarket Chain</option>
                    <option value="Traditional Kirana">Traditional Kirana</option>
                    <option value="Gourmet Food Store">Gourmet Food Store</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Last Payment Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Dec 15, 2026"
                    value={formData.lastPaymentDate}
                    onChange={(e) => setFormData({ ...formData, lastPaymentDate: e.target.value })}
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
                  Save Store
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingStore && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Store ({editingStore.storeName})</h3>
              <button onClick={() => setEditingStore(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Store Name</label>
                <input
                  type="text"
                  required
                  value={editingStore.storeName}
                  onChange={(e) => setEditingStore({ ...editingStore, storeName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Monthly Pouches</label>
                  <input
                    type="number"
                    required
                    value={editingStore.monthlySupplyPouches}
                    onChange={(e) => setEditingStore({ ...editingStore, monthlySupplyPouches: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Outstanding Balance (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingStore.outstandingBalance}
                    onChange={(e) => setEditingStore({ ...editingStore, outstandingBalance: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingStore(null)}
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
      {deleteStoreId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Store</h3>
            <p className="text-xs text-gray-600">Remove store account <span className="font-bold text-gray-900">{deleteStoreId}</span>?</p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteStoreId(null)}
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
