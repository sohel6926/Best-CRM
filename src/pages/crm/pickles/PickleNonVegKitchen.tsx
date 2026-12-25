import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  ShieldCheck, AlertTriangle, CheckCircle2, Clock, 
  Flame, Plus, Printer, Thermometer, Droplet, Edit3, Trash2, X
} from 'lucide-react';

interface NonVegBatch {
  id: string;
  batchCode: string;
  meatType: 'Boneless Tender Chicken' | 'Tender Boneless Mutton' | 'Jumbo Sea Tiger Prawns' | 'Boneless Vanjaram Fish';
  meatWeightKg: number;
  fryingOilTempC: number;
  moistureTestStatus: 'Zero Moisture (Deep Fried Crisp)' | 'Testing in Lab';
  gingerGarlicRoastScore: string;
  vinegarPreservativeRatio: string;
  packagedJars500g: number;
  chefMaster: string;
  status: 'Ready for Bottling' | 'Frying & Sterilization' | 'Spicing & Marination';
  mfgDate: string;
}

export const PickleNonVegKitchen: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [batches, setBatches] = useSyncedCrmState<NonVegBatch>('pickles-sales-crm', 'non-veg-kitchen', [
    {
      id: 'nv-1',
      batchCode: 'NV-CHK-2026-081',
      meatType: 'Boneless Tender Chicken',
      meatWeightKg: 80,
      fryingOilTempC: 170,
      moistureTestStatus: 'Zero Moisture (Deep Fried Crisp)',
      gingerGarlicRoastScore: 'Golden Brown Aromatic (100% Roasted)',
      vinegarPreservativeRatio: 'Apple Cider Vinegar + Lemon Salt 4.2%',
      packagedJars500g: 160,
      chefMaster: 'Ustaad Basha',
      status: 'Ready for Bottling',
      mfgDate: '26 Nov 2026'
    },
    {
      id: 'nv-2',
      batchCode: 'NV-PRW-2026-082',
      meatType: 'Jumbo Sea Tiger Prawns',
      meatWeightKg: 45,
      fryingOilTempC: 165,
      moistureTestStatus: 'Zero Moisture (Deep Fried Crisp)',
      gingerGarlicRoastScore: 'Handmade Garlic Paste Infused',
      vinegarPreservativeRatio: 'Pure Lemon Extract 5.0%',
      packagedJars500g: 90,
      chefMaster: 'Ustaad Basha',
      status: 'Ready for Bottling',
      mfgDate: '26 Nov 2026'
    },
    {
      id: 'nv-3',
      batchCode: 'NV-MUT-2026-083',
      meatType: 'Tender Boneless Mutton',
      meatWeightKg: 60,
      fryingOilTempC: 168,
      moistureTestStatus: 'Testing in Lab',
      gingerGarlicRoastScore: 'Fresh Mustard & Clove Blend',
      vinegarPreservativeRatio: 'Lemon Salt 4.5%',
      packagedJars500g: 120,
      chefMaster: 'Chef Srinivas',
      status: 'Frying & Sterilization',
      mfgDate: '28 Nov 2026'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<NonVegBatch | null>(null);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<NonVegBatch, 'id'>>({
    batchCode: '',
    meatType: 'Boneless Tender Chicken',
    meatWeightKg: 50,
    fryingOilTempC: 170,
    moistureTestStatus: 'Zero Moisture (Deep Fried Crisp)',
    gingerGarlicRoastScore: 'Golden Brown Roasted (100%)',
    vinegarPreservativeRatio: 'Apple Cider Vinegar 4.5%',
    packagedJars500g: 100,
    chefMaster: 'Ustaad Basha',
    status: 'Ready for Bottling',
    mfgDate: '28 Nov 2026'
  });

  const handleOpenAdd = () => {
    setFormData({
      batchCode: `NV-${Math.floor(100 + Math.random() * 900)}-${Date.now().toString().slice(-4)}`,
      meatType: 'Boneless Tender Chicken',
      meatWeightKg: 50,
      fryingOilTempC: 170,
      moistureTestStatus: 'Zero Moisture (Deep Fried Crisp)',
      gingerGarlicRoastScore: 'Golden Brown Roasted (100%)',
      vinegarPreservativeRatio: 'Apple Cider Vinegar 4.5%',
      packagedJars500g: 100,
      chefMaster: 'Ustaad Basha',
      status: 'Ready for Bottling',
      mfgDate: 'Today'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (b: NonVegBatch) => {
    setEditingItem(b);
    setFormData({
      batchCode: b.batchCode,
      meatType: b.meatType,
      meatWeightKg: b.meatWeightKg,
      fryingOilTempC: b.fryingOilTempC,
      moistureTestStatus: b.moistureTestStatus,
      gingerGarlicRoastScore: b.gingerGarlicRoastScore,
      vinegarPreservativeRatio: b.vinegarPreservativeRatio,
      packagedJars500g: b.packagedJars500g,
      chefMaster: b.chefMaster,
      status: b.status,
      mfgDate: b.mfgDate
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newB: NonVegBatch = {
      id: `nv-${Date.now()}`,
      ...formData
    };
    setBatches([newB, ...batches]);
    setShowAddModal(false);
    onNotify?.(`Non-veg batch "${newB.batchCode}" added successfully!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setBatches(batches.map(b => b.id === editingItem.id ? { ...b, ...formData } : b));
    setEditingItem(null);
    onNotify?.(`Batch "${formData.batchCode}" updated successfully!`);
  };

  const handleDelete = () => {
    if (!deleteItemId) return;
    const b = batches.find(x => x.id === deleteItemId);
    setBatches(batches.filter(x => x.id !== deleteItemId));
    setDeleteItemId(null);
    onNotify?.(`Batch "${b?.batchCode || deleteItemId}" removed.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-100 text-red-600 rounded-xl">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Non-Veg Specialty Kitchen & Zero-Moisture Frying</h2>
            <p className="text-sm text-gray-500">Chicken, Prawn & Mutton deep frying (170°C+), ginger-garlic moisture checks & 90-day shelf life</p>
          </div>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Kitchen Batch</span>
        </button>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
              <th className="py-3 px-4">Batch &amp; Date</th>
              <th className="py-3 px-4">Meat &amp; Output</th>
              <th className="py-3 px-4">Oil Temp &amp; Moisture</th>
              <th className="py-3 px-4">Master Chef</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-50 text-xs">
            {batches.map((batch) => (
              <tr key={batch.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                    {batch.batchCode}
                  </span>
                  <p className="text-[11px] text-gray-400 mt-1">{batch.mfgDate}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-900">{batch.meatType}</p>
                  <p className="text-[11px] text-gray-500">{batch.meatWeightKg} kg • {batch.packagedJars500g} Jars (500g)</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-red-600">{batch.fryingOilTempC}°C</p>
                  <p className="text-[11px] font-semibold text-emerald-700">{batch.moistureTestStatus}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-medium text-gray-800">{batch.chefMaster}</td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    batch.status === 'Ready for Bottling' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {batch.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(batch)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteItemId(batch.id)}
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
      {(showAddModal || editingItem) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingItem ? 'Edit Batch' : 'New Kitchen Batch'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingItem(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingItem ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Batch Code</label>
                <input
                  type="text"
                  required
                  value={formData.batchCode}
                  onChange={e => setFormData({ ...formData, batchCode: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Meat Type</label>
                  <select
                    value={formData.meatType}
                    onChange={e => setFormData({ ...formData, meatType: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Boneless Tender Chicken">Boneless Tender Chicken</option>
                    <option value="Tender Boneless Mutton">Tender Boneless Mutton</option>
                    <option value="Jumbo Sea Tiger Prawns">Jumbo Sea Tiger Prawns</option>
                    <option value="Boneless Vanjaram Fish">Boneless Vanjaram Fish</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Meat Weight (kg)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.meatWeightKg}
                    onChange={e => setFormData({ ...formData, meatWeightKg: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Frying Temp (°C)</label>
                  <input
                    type="number"
                    min="140"
                    max="200"
                    value={formData.fryingOilTempC}
                    onChange={e => setFormData({ ...formData, fryingOilTempC: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Expected 500g Jars</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.packagedJars500g}
                    onChange={e => setFormData({ ...formData, packagedJars500g: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Master Chef</label>
                  <input
                    type="text"
                    required
                    value={formData.chefMaster}
                    onChange={e => setFormData({ ...formData, chefMaster: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Ready for Bottling">Ready for Bottling</option>
                    <option value="Frying & Sterilization">Frying & Sterilization</option>
                    <option value="Spicing & Marination">Spicing & Marination</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingItem(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteItemId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Batch</h3>
            <p className="text-gray-600">Remove batch <span className="font-bold text-gray-900">{batches.find(b => b.id === deleteItemId)?.batchCode}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteItemId(null)}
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
