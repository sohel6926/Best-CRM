import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Store, Building2, Phone, MapPin, DollarSign, 
  CheckCircle2, Plus, Search, Share2, ArrowRight, Edit3, Trash2, X
} from 'lucide-react';

interface SupermarketStore {
  id: string;
  chainName: string;
  storeLocation: string;
  contactManager: string;
  phone: string;
  creditCycle: '15 Days Credit' | '30 Days Credit';
  monthlySupplyJars: number;
  outstandingBalance: number;
  lastPaymentDate: string;
}

export const PickleWholesale: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [stores, setStores] = useSyncedCrmState<SupermarketStore>('pickles-sales-crm', 'wholesale', [
    {
      id: 'sm-1',
      chainName: 'Ratnadeep Supermarket (Madhapur & Jubilee Hills)',
      storeLocation: 'Hyderabad, Telangana (2 Outlets)',
      contactManager: 'T. R. K. Murthy',
      phone: '+91 98480 99812',
      creditCycle: '30 Days Credit',
      monthlySupplyJars: 550,
      outstandingBalance: 68500,
      lastPaymentDate: '12 Nov 2026'
    },
    {
      id: 'sm-2',
      chainName: 'Vijetha Supermarket (Kondapur)',
      storeLocation: 'Hyderabad, Telangana',
      contactManager: 'Naveen Kumar',
      phone: '+91 98210 44321',
      creditCycle: '30 Days Credit',
      monthlySupplyJars: 400,
      outstandingBalance: 46200,
      lastPaymentDate: '16 Nov 2026'
    },
    {
      id: 'sm-3',
      chainName: 'MK Retail Gourmet (Indiranagar)',
      storeLocation: 'Bengaluru, Karnataka',
      contactManager: 'Shankar Gowda',
      phone: '+91 97112 00418',
      creditCycle: '15 Days Credit',
      monthlySupplyJars: 320,
      outstandingBalance: 32400,
      lastPaymentDate: '18 Nov 2026'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStore, setEditingStore] = useState<SupermarketStore | null>(null);
  const [deleteStoreId, setDeleteStoreId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<SupermarketStore, 'id'>>({
    chainName: '',
    storeLocation: '',
    contactManager: '',
    phone: '+91 ',
    creditCycle: '30 Days Credit',
    monthlySupplyJars: 300,
    outstandingBalance: 0,
    lastPaymentDate: 'None'
  });

  const handleOpenAdd = () => {
    setFormData({
      chainName: '',
      storeLocation: 'Hyderabad, Telangana',
      contactManager: '',
      phone: '+91 ',
      creditCycle: '30 Days Credit',
      monthlySupplyJars: 300,
      outstandingBalance: 0,
      lastPaymentDate: 'Pending'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (s: SupermarketStore) => {
    setEditingStore(s);
    setFormData({
      chainName: s.chainName,
      storeLocation: s.storeLocation,
      contactManager: s.contactManager,
      phone: s.phone,
      creditCycle: s.creditCycle,
      monthlySupplyJars: s.monthlySupplyJars,
      outstandingBalance: s.outstandingBalance,
      lastPaymentDate: s.lastPaymentDate
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.chainName.trim()) return;
    const newS: SupermarketStore = {
      id: `sm-${Date.now()}`,
      ...formData
    };
    setStores([...stores, newS]);
    setShowAddModal(false);
    onNotify?.(`Supermarket account "${newS.chainName}" onboarded!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStore || !formData.chainName.trim()) return;
    setStores(stores.map(s => s.id === editingStore.id ? { ...s, ...formData } : s));
    setEditingStore(null);
    onNotify?.(`Account "${formData.chainName}" updated successfully!`);
  };

  const handleDelete = () => {
    if (!deleteStoreId) return;
    const s = stores.find(x => x.id === deleteStoreId);
    setStores(stores.filter(x => x.id !== deleteStoreId));
    setDeleteStoreId(null);
    onNotify?.(`Store account "${s?.chainName || deleteStoreId}" removed.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">B2B Supermarket & Gourmet Retail Shelf Supply</h2>
            <p className="text-sm text-gray-500">Ratnadeep, Vijetha & regional supermarket chain billing, credit terms & shelf restocking</p>
          </div>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Retail Partner</span>
        </button>
      </div>

      {/* Stores Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-xs overflow-x-auto">
        <PaginatedTable
          defaultPageSize={5}
          filterOptions={['15 Days Credit', '30 Days Credit']}
          filterPlaceholder="Filter stores, locations..."
          className="w-full text-left border-collapse min-w-[900px]"
        >
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
              <th className="py-3 px-4">Chain &amp; Location</th>
              <th className="py-3 px-4">Manager &amp; Phone</th>
              <th className="py-3 px-4">Credit Cycle</th>
              <th className="py-3 px-4">Monthly Supply</th>
              <th className="py-3 px-4">Outstanding</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-50 text-xs">
            {stores.map((store) => (
              <tr key={store.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4">
                  <p className="font-bold text-gray-900">{store.chainName}</p>
                  <p className="text-[11px] text-gray-500">{store.storeLocation}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-medium text-gray-800">{store.contactManager}</p>
                  <p className="font-mono text-[11px] text-gray-600">{store.phone}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                    {store.creditCycle}
                  </span>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-bold text-gray-900">
                  {store.monthlySupplyJars} Jars
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-bold text-red-600">
                  ₹{store.outstandingBalance.toLocaleString()}
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(store)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteStoreId(store.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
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

      {/* Add / Edit Modal */}
      {(showAddModal || editingStore) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingStore ? 'Edit Retail Partner' : 'New Supermarket Partner'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingStore(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingStore ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Chain / Store Name</label>
                <input
                  type="text"
                  required
                  value={formData.chainName}
                  onChange={e => setFormData({ ...formData, chainName: e.target.value })}
                  placeholder="e.g. Ratnadeep Supermarket (Gachibowli)"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Location</label>
                <input
                  type="text"
                  required
                  value={formData.storeLocation}
                  onChange={e => setFormData({ ...formData, storeLocation: e.target.value })}
                  placeholder="e.g. Hyderabad, Telangana"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Manager Name</label>
                  <input
                    type="text"
                    required
                    value={formData.contactManager}
                    onChange={e => setFormData({ ...formData, contactManager: e.target.value })}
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
                  <label className="font-bold text-gray-700">Credit Cycle</label>
                  <select
                    value={formData.creditCycle}
                    onChange={e => setFormData({ ...formData, creditCycle: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="15 Days Credit">15 Days Credit</option>
                    <option value="30 Days Credit">30 Days Credit</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Monthly Supply (Jars)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.monthlySupplyJars}
                    onChange={e => setFormData({ ...formData, monthlySupplyJars: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Outstanding Balance (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.outstandingBalance}
                  onChange={e => setFormData({ ...formData, outstandingBalance: Number(e.target.value) })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingStore(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteStoreId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Partner Account</h3>
            <p className="text-gray-600">Remove retail partner <span className="font-bold text-gray-900">{stores.find(s => s.id === deleteStoreId)?.chainName}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteStoreId(null)}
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
