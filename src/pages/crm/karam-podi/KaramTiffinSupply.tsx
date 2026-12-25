import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Coffee, Calendar, CheckCircle2, Clock, 
  Plus, Printer, DollarSign, ArrowRight, Share2, Edit3, Trash2, X
} from 'lucide-react';

interface TiffinContract {
  id: string;
  hotelName: string;
  contactPerson: string;
  phone: string;
  location: string;
  weeklyPodiType: string;
  weeklyQuantityKg: number;
  deliveryDays: string;
  ratePerKg: number;
  monthlyBilling: number;
  paymentCycle: 'Weekly Cheque' | 'Monthly Account Transfer';
}

export const KaramTiffinSupply: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [contracts, setContracts] = useSyncedCrmState<TiffinContract>('karam-podi-crm', 'tiffin-supply', [
    {
      id: 'tif-1',
      hotelName: 'Sri Balaji Babai Idli Hotel',
      contactPerson: 'K. Subrahmanyam',
      phone: '+91 98480 77412',
      location: 'Hyderabad (Kukatpally & Dilsukhnagar)',
      weeklyPodiType: 'Special Ghee Idli Gunpowder (Extra Sesame)',
      weeklyQuantityKg: 50,
      deliveryDays: 'Every Monday & Thursday',
      ratePerKg: 380,
      monthlyBilling: 76000,
      paymentCycle: 'Weekly Cheque'
    },
    {
      id: 'tif-2',
      hotelName: 'Minerva Coffee Shop (Somajiguda)',
      contactPerson: 'Venkata Ramana',
      phone: '+91 97002 11982',
      location: 'Hyderabad (Somajiguda)',
      weeklyPodiType: 'Pure Roasted Chana Podi with Hing',
      weeklyQuantityKg: 35,
      deliveryDays: 'Every Wednesday',
      ratePerKg: 410,
      monthlyBilling: 57400,
      paymentCycle: 'Monthly Account Transfer'
    },
    {
      id: 'tif-3',
      hotelName: 'Chutneys Restaurant Chain',
      contactPerson: 'Prabhakar Rao',
      phone: '+91 98491 55209',
      location: 'Banjara Hills, Jubilee Hills, Hitec City',
      weeklyPodiType: 'Babai Hotel Style White Butter Podi Mix',
      weeklyQuantityKg: 80,
      deliveryDays: 'Every Tuesday & Friday',
      ratePerKg: 395,
      monthlyBilling: 126400,
      paymentCycle: 'Monthly Account Transfer'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingContract, setEditingContract] = useState<TiffinContract | null>(null);
  const [deleteContractId, setDeleteContractId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<TiffinContract>>({
    hotelName: '',
    contactPerson: '',
    phone: '',
    location: '',
    weeklyPodiType: 'Idli Gunpowder',
    weeklyQuantityKg: 20,
    deliveryDays: 'Every Monday',
    ratePerKg: 390,
    monthlyBilling: 31200,
    paymentCycle: 'Weekly Cheque',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.hotelName) return;
    const qty = Number(formData.weeklyQuantityKg) || 20;
    const rate = Number(formData.ratePerKg) || 390;
    const item: TiffinContract = {
      id: `tif-${contracts.length + 1}`,
      hotelName: formData.hotelName || '',
      contactPerson: formData.contactPerson || '',
      phone: formData.phone || '+91 98000 00000',
      location: formData.location || '',
      weeklyPodiType: formData.weeklyPodiType || 'Idli Gunpowder',
      weeklyQuantityKg: qty,
      deliveryDays: formData.deliveryDays || 'Every Monday',
      ratePerKg: rate,
      monthlyBilling: qty * rate * 4,
      paymentCycle: formData.paymentCycle as any || 'Weekly Cheque',
    };
    setContracts([...contracts, item]);
    setShowAddModal(false);
    onNotify?.(`Tiffin supply contract for ${item.hotelName} created!`);
    setFormData({
      hotelName: '',
      contactPerson: '',
      phone: '',
      location: '',
      weeklyPodiType: 'Idli Gunpowder',
      weeklyQuantityKg: 20,
      deliveryDays: 'Every Monday',
      ratePerKg: 390,
      monthlyBilling: 31200,
      paymentCycle: 'Weekly Cheque',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContract) return;
    setContracts(contracts.map(c => c.id === editingContract.id ? editingContract : c));
    onNotify?.(`Contract for ${editingContract.hotelName} updated!`);
    setEditingContract(null);
  };

  const handleDelete = () => {
    if (!deleteContractId) return;
    setContracts(contracts.filter(c => c.id !== deleteContractId));
    onNotify?.(`Contract deleted!`);
    setDeleteContractId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">B2B Hotel Supplies</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Tiffin Center & Restaurant Bulk Podi Supply</h2>
          <p className="text-xs text-[#64748B]">
            Commercial 5kg/10kg bulk bags for iconic breakfast chains, weekly scheduled dispatch and tiffin billing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Hotel Contract</span>
          </button>
        </div>
      </div>

      {/* Contracts Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-[#E2E8F0]">
              <th className="py-3 px-4">Hotel &amp; Location</th>
              <th className="py-3 px-4">Contact &amp; Phone</th>
              <th className="py-3 px-4">Podi Blend &amp; Delivery</th>
              <th className="py-3 px-4">Volume &amp; Rate</th>
              <th className="py-3 px-4">Monthly Billing</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {contracts.map((c) => (
              <tr key={c.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4">
                  <span className="text-[10px] font-mono font-bold text-[#5B21B6] bg-purple-50 px-2 py-0.5 rounded-md">
                    {c.id}
                  </span>
                  <p className="font-extrabold text-[#1E1B4B] mt-1">{c.hotelName}</p>
                  <p className="text-[11px] text-gray-500">{c.location}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-800">{c.contactPerson}</p>
                  <p className="text-[11px] text-gray-600 font-mono">{c.phone}</p>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-bold text-purple-700">{c.weeklyPodiType}</p>
                  <p className="text-[11px] text-gray-500">{c.deliveryDays}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-900">{c.weeklyQuantityKg} kg / week</p>
                  <p className="text-[11px] font-bold text-emerald-700">₹{c.ratePerKg} / kg</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-black text-emerald-700">₹{c.monthlyBilling.toLocaleString('en-IN')}</p>
                  <span className="inline-block px-2 py-0.5 rounded bg-purple-50 text-[#5B21B6] font-bold text-[10px] mt-0.5">
                    {c.paymentCycle}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingContract(c)}
                      className="p-1.5 text-gray-500 hover:text-purple-700 rounded-lg hover:bg-purple-50 cursor-pointer"
                      title="Edit Contract"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteContractId(c.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                      title="Delete Contract"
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
              <h3 className="font-black text-lg text-gray-900">Add Hotel Contract</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Hotel / Restaurant Name</label>
                <input
                  type="text"
                  required
                  value={formData.hotelName}
                  onChange={(e) => setFormData({ ...formData, hotelName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Udipi Tiffin Corner"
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
                <label className="font-bold text-gray-700 block mb-1">Location / Branches</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Ameerpet & SR Nagar"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Podi Type</label>
                  <input
                    type="text"
                    required
                    value={formData.weeklyPodiType}
                    onChange={(e) => setFormData({ ...formData, weeklyPodiType: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Weekly Qty (Kg)</label>
                  <input
                    type="number"
                    required
                    value={formData.weeklyQuantityKg}
                    onChange={(e) => setFormData({ ...formData, weeklyQuantityKg: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rate / Kg (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.ratePerKg}
                    onChange={(e) => setFormData({ ...formData, ratePerKg: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Payment Cycle</label>
                  <select
                    value={formData.paymentCycle}
                    onChange={(e) => setFormData({ ...formData, paymentCycle: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Weekly Cheque">Weekly Cheque</option>
                    <option value="Monthly Account Transfer">Monthly Transfer</option>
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
                  Save Contract
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingContract && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Contract ({editingContract.hotelName})</h3>
              <button onClick={() => setEditingContract(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Hotel Name</label>
                <input
                  type="text"
                  required
                  value={editingContract.hotelName}
                  onChange={(e) => setEditingContract({ ...editingContract, hotelName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Weekly Qty (Kg)</label>
                  <input
                    type="number"
                    required
                    value={editingContract.weeklyQuantityKg}
                    onChange={(e) => {
                      const q = Number(e.target.value);
                      setEditingContract({ ...editingContract, weeklyQuantityKg: q, monthlyBilling: q * editingContract.ratePerKg * 4 });
                    }}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rate / Kg (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingContract.ratePerKg}
                    onChange={(e) => {
                      const r = Number(e.target.value);
                      setEditingContract({ ...editingContract, ratePerKg: r, monthlyBilling: editingContract.weeklyQuantityKg * r * 4 });
                    }}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingContract(null)}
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
      {deleteContractId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Contract</h3>
            <p className="text-xs text-gray-600">Remove contract <span className="font-bold text-gray-900">{deleteContractId}</span>?</p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteContractId(null)}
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
