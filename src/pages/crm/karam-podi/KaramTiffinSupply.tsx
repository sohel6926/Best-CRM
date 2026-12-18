import React, { useState } from 'react';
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
  const [contracts, setContracts] = useState<TiffinContract[]>([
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

      {/* Contracts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {contracts.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#5B21B6] bg-purple-50 px-2 py-0.5 rounded-md">
                  {c.id} • {c.deliveryDays}
                </span>
                <h3 className="font-extrabold text-base text-[#1E1B4B] mt-1">{c.hotelName}</h3>
                <p className="text-xs text-gray-500 font-medium">{c.location}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditingContract(c)}
                  className="p-1 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                  title="Edit Contract"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteContractId(c.id)}
                  className="p-1 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Delete Contract"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Contact:</span>
                <span className="font-bold text-gray-800">{c.contactPerson} ({c.phone})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Podi Blend:</span>
                <span className="font-bold text-purple-700">{c.weeklyPodiType}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Weekly Volume:</span>
                <span className="font-bold text-gray-900">{c.weeklyQuantityKg} kg / week</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Rate / Kg:</span>
                <span className="font-bold text-emerald-700">₹{c.ratePerKg}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 text-xs">
              <div>
                <span className="text-gray-400 block text-[10px]">Monthly Billing</span>
                <span className="font-black text-emerald-700 text-sm">₹{c.monthlyBilling.toLocaleString('en-IN')}</span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-[#5B21B6] font-bold text-[11px]">
                {c.paymentCycle}
              </span>
            </div>
          </div>
        ))}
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
