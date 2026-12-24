import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Flame, Clock, CheckCircle2, AlertCircle, ChefHat, 
  Utensils, Printer, RefreshCw, Sparkles, Eye, Plus, Edit3, Trash2, X
} from 'lucide-react';

interface LunchBatch {
  id: string;
  item: string;
  category: 'Rice' | 'Dal & Sambar' | 'Curry' | 'Rotis' | 'Special';
  targetBoxes: number;
  batchYield: string;
  station: string;
  startTime: string;
  targetReadyTime: string;
  status: 'Ready' | 'Cooking' | 'Prep';
  leadCook: string;
  qualityTasted: boolean;
}

const INITIAL_BATCHES: LunchBatch[] = [
  {
    id: 'LB-01',
    item: 'Sona Masoori Steamed Rice (Batch 1 & 2)',
    category: 'Rice',
    targetBoxes: 264,
    batchYield: '65 kg Raw Rice in Commercial Steamers 1 & 2',
    station: 'Steam Boiler A',
    startTime: '06:30 AM',
    targetReadyTime: '08:30 AM',
    status: 'Ready',
    leadCook: 'Chef Venkatesh',
    qualityTasted: true,
  },
  {
    id: 'LB-02',
    item: 'Tomato Dal with Ghee Jeera Tadka',
    category: 'Dal & Sambar',
    targetBoxes: 264,
    batchYield: '14 kg Toor Dal in 100L Tilting Braising Pan',
    station: 'Tilting Vat 1',
    startTime: '07:00 AM',
    targetReadyTime: '09:00 AM',
    status: 'Ready',
    leadCook: 'Chef Srinivas',
    qualityTasted: true,
  },
  {
    id: 'LB-03',
    item: 'Paneer Butter Masala (Veg Deluxe)',
    category: 'Curry',
    targetBoxes: 165,
    batchYield: '32 kg Fresh Malai Paneer Cubes in Makhani Gravy',
    station: 'Wok Station 3',
    startTime: '07:30 AM',
    targetReadyTime: '09:15 AM',
    status: 'Cooking',
    leadCook: 'Chef Raju',
    qualityTasted: false,
  },
  {
    id: 'LB-04',
    item: 'Aloo Methi Sukhi Sabzi (Side Curry)',
    category: 'Curry',
    targetBoxes: 264,
    batchYield: '38 kg Diced Potato & Fresh Fenugreek Leaves',
    station: 'Wok Station 1',
    startTime: '07:15 AM',
    targetReadyTime: '08:45 AM',
    status: 'Ready',
    leadCook: 'Chef Venkatesh',
    qualityTasted: true,
  },
  {
    id: 'LB-05',
    item: 'Fresh Whole Wheat Phulkas (3 per Box)',
    category: 'Rotis',
    targetBoxes: 792,
    batchYield: '35 kg Sharbati Wheat Dough with Automatic Presser',
    station: 'Roti Line & Tawa',
    startTime: '08:15 AM',
    targetReadyTime: '09:45 AM',
    status: 'Cooking',
    leadCook: 'Roti Operator Ramu',
    qualityTasted: true,
  },
  {
    id: 'LB-06',
    item: 'Boiled Egg & High-Protein Sprouts Salad',
    category: 'Special',
    targetBoxes: 52,
    batchYield: '110 Eggs + 12 kg Moong-Chana Sprouts with Lemon',
    station: 'Cold Prep Island',
    startTime: '08:00 AM',
    targetReadyTime: '09:30 AM',
    status: 'Prep',
    leadCook: 'Prep Helper Kishore',
    qualityTasted: false,
  },
];

export const LunchCooking: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [batches, setBatches] = useSyncedCrmState<LunchBatch>('lunch-box-crm', 'cooking', INITIAL_BATCHES);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState<LunchBatch | null>(null);
  const [deleteBatchId, setDeleteBatchId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<LunchBatch>>({
    item: '',
    category: 'Curry',
    targetBoxes: 100,
    batchYield: '20 kg Fresh Veggies',
    station: 'Wok Station 2',
    startTime: '07:30 AM',
    targetReadyTime: '09:00 AM',
    status: 'Prep',
    leadCook: 'Chef Venkatesh',
    qualityTasted: false,
  });

  const toggleTaste = (id: string) => {
    setBatches(prev => prev.map(b => {
      if (b.id === id) {
        const next = !b.qualityTasted;
        onNotify?.(next ? `Taste and salt check approved for ${b.item}!` : `Taste check unmarked.`);
        return { ...b, qualityTasted: next };
      }
      return b;
    }));
  };

  const updateStatus = (id: string, status: LunchBatch['status']) => {
    setBatches(prev => prev.map(b => {
      if (b.id === id) {
        onNotify?.(`${b.item} marked as ${status}!`);
        return { ...b, status };
      }
      return b;
    }));
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.item) return;
    const newB: LunchBatch = {
      id: `LB-0${batches.length + 1}`,
      item: formData.item || '',
      category: formData.category as any || 'Curry',
      targetBoxes: Number(formData.targetBoxes) || 100,
      batchYield: formData.batchYield || '',
      station: formData.station || 'Wok Station 1',
      startTime: formData.startTime || '07:30 AM',
      targetReadyTime: formData.targetReadyTime || '09:00 AM',
      status: formData.status as any || 'Prep',
      leadCook: formData.leadCook || 'Chef Venkatesh',
      qualityTasted: Boolean(formData.qualityTasted),
    };
    setBatches([...batches, newB]);
    setShowAddModal(false);
    onNotify?.(`Cooking batch ${newB.item} added!`);
    setFormData({
      item: '',
      category: 'Curry',
      targetBoxes: 100,
      batchYield: '20 kg Fresh Veggies',
      station: 'Wok Station 2',
      startTime: '07:30 AM',
      targetReadyTime: '09:00 AM',
      status: 'Prep',
      leadCook: 'Chef Venkatesh',
      qualityTasted: false,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBatch) return;
    setBatches(batches.map(b => b.id === editingBatch.id ? editingBatch : b));
    onNotify?.(`Batch ${editingBatch.item} updated!`);
    setEditingBatch(null);
  };

  const handleDelete = () => {
    if (!deleteBatchId) return;
    setBatches(batches.filter(b => b.id !== deleteBatchId));
    onNotify?.(`Cooking batch ${deleteBatchId} removed!`);
    setDeleteBatchId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Morning Kitchen Production Line
          </div>
          <h1 className="text-2xl font-black">Daily Cooking Plan</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Real-time batch kettle cooking, rice steaming, phulka pressing, and head cook taste sign-off.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Cooking Batch
          </button>
          <button
            type="button"
            onClick={() => { window.print(); onNotify?.("Morning cooking schedule printed for kitchen head cook!"); }}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs flex items-center gap-2 transition"
          >
            <Printer className="w-4 h-4" />
            Print Manifest
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Active Cooking Batches</span>
          <p className="text-2xl font-black text-gray-900 mt-1">{batches.length} Batches</p>
          <span className="text-[10px] text-purple-600 font-semibold">10:00 AM Packing Cutoff</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Ready For Trays</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {batches.filter(b => b.status === 'Ready').length} Batches
          </p>
          <span className="text-[10px] text-emerald-600 font-semibold">Hot & in holding ovens</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Currently Simmering</span>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {batches.filter(b => b.status === 'Cooking').length} Batches
          </p>
          <span className="text-[10px] text-amber-600 font-semibold">On target for 09:30 AM</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-indigo-100 shadow-2xs">
          <span className="text-[11px] font-bold text-indigo-600 uppercase">Taste Signed Off</span>
          <p className="text-2xl font-black text-indigo-600 mt-1">
            {batches.filter(b => b.qualityTasted).length} / {batches.length}
          </p>
          <span className="text-[10px] text-indigo-600 font-semibold">Head chef taste test</span>
        </div>
      </div>

      {/* Batch Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {batches.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-mono font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                  {b.id} • {b.station}
                </span>
                <h3 className="font-extrabold text-sm text-gray-900 mt-1">{b.item}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  b.status === 'Ready' ? 'bg-emerald-100 text-emerald-800' :
                  b.status === 'Cooking' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'
                }`}>
                  {b.status}
                </span>
                <button
                  onClick={() => setEditingBatch(b)}
                  className="p-1 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                  title="Edit Batch"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setDeleteBatchId(b.id)}
                  className="p-1 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Delete Batch"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-xs text-gray-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="font-bold text-gray-700">Yield:</span> {b.batchYield}
            </p>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-500 pt-1">
              <div>
                <span className="block font-medium">Start:</span>
                <span className="font-bold text-gray-800">{b.startTime}</span>
              </div>
              <div>
                <span className="block font-medium">Ready Target:</span>
                <span className="font-bold text-gray-800">{b.targetReadyTime}</span>
              </div>
              <div>
                <span className="block font-medium">Head Cook:</span>
                <span className="font-bold text-gray-800">{b.leadCook}</span>
              </div>
              <div>
                <span className="block font-medium">Box Target:</span>
                <span className="font-bold text-purple-700">{b.targetBoxes} Boxes</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => toggleTaste(b.id)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition ${
                  b.qualityTasted 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {b.qualityTasted ? 'Taste Checked' : 'Check Taste'}
              </button>
              <div className="flex items-center gap-1">
                {(['Prep', 'Cooking', 'Ready'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => updateStatus(b.id, st)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      b.status === st 
                        ? 'bg-purple-900 text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Add Cooking Batch</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Item / Recipe Name</label>
                <input
                  type="text"
                  required
                  value={formData.item}
                  onChange={(e) => setFormData({ ...formData, item: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Sambar Tadka with Drumsticks"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Rice">Rice</option>
                    <option value="Dal & Sambar">Dal & Sambar</option>
                    <option value="Curry">Curry</option>
                    <option value="Rotis">Rotis</option>
                    <option value="Special">Special</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Boxes</label>
                  <input
                    type="number"
                    required
                    value={formData.targetBoxes}
                    onChange={(e) => setFormData({ ...formData, targetBoxes: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Batch Yield & Specs</label>
                <input
                  type="text"
                  required
                  value={formData.batchYield}
                  onChange={(e) => setFormData({ ...formData, batchYield: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. 25 kg Toor Dal in 100L Tilting Pan"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Kitchen Station</label>
                  <input
                    type="text"
                    required
                    value={formData.station}
                    onChange={(e) => setFormData({ ...formData, station: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Wok Station 2"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Lead Cook</label>
                  <input
                    type="text"
                    required
                    value={formData.leadCook}
                    onChange={(e) => setFormData({ ...formData, leadCook: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Chef Srinivas"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Start Time</label>
                  <input
                    type="text"
                    required
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Ready</label>
                  <input
                    type="text"
                    required
                    value={formData.targetReadyTime}
                    onChange={(e) => setFormData({ ...formData, targetReadyTime: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Prep">Prep</option>
                    <option value="Cooking">Cooking</option>
                    <option value="Ready">Ready</option>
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
                  className="px-4 py-2 bg-purple-900 hover:bg-purple-800 text-white rounded-xl font-bold shadow-xs"
                >
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingBatch && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Batch ({editingBatch.id})</h3>
              <button onClick={() => setEditingBatch(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Item / Recipe Name</label>
                <input
                  type="text"
                  required
                  value={editingBatch.item}
                  onChange={(e) => setEditingBatch({ ...editingBatch, item: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={editingBatch.category}
                    onChange={(e) => setEditingBatch({ ...editingBatch, category: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Rice">Rice</option>
                    <option value="Dal & Sambar">Dal & Sambar</option>
                    <option value="Curry">Curry</option>
                    <option value="Rotis">Rotis</option>
                    <option value="Special">Special</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Boxes</label>
                  <input
                    type="number"
                    required
                    value={editingBatch.targetBoxes}
                    onChange={(e) => setEditingBatch({ ...editingBatch, targetBoxes: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Batch Yield</label>
                <input
                  type="text"
                  required
                  value={editingBatch.batchYield}
                  onChange={(e) => setEditingBatch({ ...editingBatch, batchYield: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Station</label>
                  <input
                    type="text"
                    required
                    value={editingBatch.station}
                    onChange={(e) => setEditingBatch({ ...editingBatch, station: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Lead Cook</label>
                  <input
                    type="text"
                    required
                    value={editingBatch.leadCook}
                    onChange={(e) => setEditingBatch({ ...editingBatch, leadCook: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Start Time</label>
                  <input
                    type="text"
                    required
                    value={editingBatch.startTime}
                    onChange={(e) => setEditingBatch({ ...editingBatch, startTime: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Ready</label>
                  <input
                    type="text"
                    required
                    value={editingBatch.targetReadyTime}
                    onChange={(e) => setEditingBatch({ ...editingBatch, targetReadyTime: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingBatch.status}
                    onChange={(e) => setEditingBatch({ ...editingBatch, status: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Prep">Prep</option>
                    <option value="Cooking">Cooking</option>
                    <option value="Ready">Ready</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingBatch(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-900 hover:bg-purple-800 text-white rounded-xl font-bold shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteBatchId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Batch</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove batch <span className="font-bold text-gray-900">{deleteBatchId}</span> from the cooking line?
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteBatchId(null)}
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
