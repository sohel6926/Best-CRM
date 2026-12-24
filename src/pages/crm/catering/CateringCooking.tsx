import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Flame, Clock, CheckCircle2, AlertCircle, ChefHat, 
  Utensils, Users, Sparkles, Printer, Search, RefreshCw, Eye,
  Plus, Edit3, Trash2, X, Save
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface CookingBatch {
  id: string;
  dishName: string;
  eventName?: string;
  category: 'Biryani' | 'Curry' | 'Bread & Rice' | 'Dessert' | 'Snacks';
  targetPax: number;
  vesselCount: string; // e.g. "2 Degs (60kg each)"
  headChef: string;
  stoveAssigned: string; // e.g. "Bhatthi 1 (High Flame)"
  startTime: string;
  targetReadyTime: string;
  status: 'Ready' | 'Cooking' | 'Prep' | 'Delayed';
  tastedBySupervisor: boolean;
  notes: string;
}

const INITIAL_BATCHES: CookingBatch[] = [
  {
    id: 'CK-01',
    dishName: 'Hyderabadi Mutton Dum Biryani (Zafrani)',
    category: 'Biryani',
    targetPax: 1600,
    vesselCount: '4 Brass Degs (80kg raw mutton each)',
    headChef: 'Ustad Ahmed Hussain',
    stoveAssigned: 'Commercial Wood/Gas Bhatthi 1 & 2',
    startTime: '04:30 AM',
    targetReadyTime: '09:45 AM',
    status: 'Cooking',
    tastedBySupervisor: false,
    notes: 'Kacchi yakhni layered with aged Basmati. Charcoal seal at 8:00 AM.',
  },
  {
    id: 'CK-02',
    dishName: 'Mirchi Ka Salan & Burani Raita',
    category: 'Curry',
    targetPax: 1600,
    vesselCount: '2 Large Aluminum Degs',
    headChef: 'Master Ramesh (Curry Lead)',
    stoveAssigned: 'Gas Range 3',
    startTime: '06:00 AM',
    targetReadyTime: '09:00 AM',
    status: 'Ready',
    tastedBySupervisor: true,
    notes: 'Roasted peanut, sesame and coconut base cooked until oil separates.',
  },
  {
    id: 'CK-03',
    dishName: 'Paneer Butter Masala (Fresh Malai)',
    category: 'Curry',
    targetPax: 600,
    vesselCount: '1 Deg (45kg cooked)',
    headChef: 'Chef Satyanarayana',
    stoveAssigned: 'Gas Range 4',
    startTime: '07:30 AM',
    targetReadyTime: '10:30 AM',
    status: 'Cooking',
    tastedBySupervisor: false,
    notes: 'Makhani gravy simmered with cashew paste and Kasuri Methi.',
  },
  {
    id: 'CK-04',
    dishName: 'Warm Shahi Double Ka Meetha (Ghee Fried)',
    category: 'Dessert',
    targetPax: 1600,
    vesselCount: '3 Shallow Copper Kadhais',
    headChef: 'Mohammad Farooq (Dessert Master)',
    stoveAssigned: 'Bhatthi 3',
    startTime: '05:30 AM',
    targetReadyTime: '08:30 AM',
    status: 'Ready',
    tastedBySupervisor: true,
    notes: 'Crispy ghee bread soaked in cardamom rabdi with fried cashews & badam.',
  },
  {
    id: 'CK-05',
    dishName: 'Live Rumali Roti & Butter Naan Station Dough',
    category: 'Bread & Rice',
    targetPax: 1600,
    vesselCount: '6 Dough Trays (90kg Atta/Maida)',
    headChef: 'Roti Team (4 Ustaads)',
    stoveAssigned: 'Live Inverted Tawa 1 & 2',
    startTime: '08:00 AM',
    targetReadyTime: '11:00 AM',
    status: 'Prep',
    tastedBySupervisor: false,
    notes: 'Dough resting with oil cover. Live stretching commences at venue 11:30 AM.',
  },
  {
    id: 'CK-06',
    dishName: 'Crispy Veg Manchurian & Corn Cheese Balls',
    category: 'Snacks',
    targetPax: 800,
    vesselCount: '2 Commercial Deep Fryers',
    headChef: 'Chef Raju (Snacks)',
    stoveAssigned: 'Fryer Station A',
    startTime: '09:00 AM',
    targetReadyTime: '11:30 AM',
    status: 'Prep',
    tastedBySupervisor: false,
    notes: 'Pre-rolled balls refrigerated in chiller. First batch frying at 11:00 AM.',
  },
];

export const CateringCooking: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [batches, setBatches] = useSyncedCrmState<CookingBatch>('catering-crm', 'cooking', INITIAL_BATCHES);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<CookingBatch | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState<CookingBatch | null>(null);
  const [deleteBatchId, setDeleteBatchId] = useState<string | null>(null);

  const [newBatch, setNewBatch] = useState({
    dishName: '',
    eventName: '',
    category: 'Biryani' as CookingBatch['category'],
    targetPax: 500,
    vesselCount: '2 Degs (40kg)',
    headChef: 'Ustad Ahmed Hussain',
    stoveAssigned: 'Commercial Wood/Gas Bhatthi 1',
    startTime: '06:00 AM',
    targetReadyTime: '10:00 AM',
    status: 'Prep' as CookingBatch['status'],
    tastedBySupervisor: false,
    notes: '',
  });

  const handleAddBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatch.dishName.trim()) return;

    const created: CookingBatch = {
      id: `CK-0${batches.length + 1}`,
      dishName: newBatch.dishName,
      eventName: newBatch.eventName.trim() || undefined,
      category: newBatch.category,
      targetPax: Number(newBatch.targetPax) || 200,
      vesselCount: newBatch.vesselCount || '1 Deg',
      headChef: newBatch.headChef || 'Kitchen Lead',
      stoveAssigned: newBatch.stoveAssigned || 'Range 1',
      startTime: newBatch.startTime || '07:00 AM',
      targetReadyTime: newBatch.targetReadyTime || '11:00 AM',
      status: newBatch.status,
      tastedBySupervisor: false,
      notes: newBatch.notes || 'Bhatthi prep underway',
    };

    setBatches(prev => [created, ...prev]);
    setShowAddModal(false);
    setNewBatch({
      dishName: '',
      eventName: '',
      category: 'Biryani',
      targetPax: 500,
      vesselCount: '2 Degs (40kg)',
      headChef: 'Ustad Ahmed Hussain',
      stoveAssigned: 'Commercial Wood/Gas Bhatthi 1',
      startTime: '06:00 AM',
      targetReadyTime: '10:00 AM',
      status: 'Prep',
      tastedBySupervisor: false,
      notes: '',
    });
    onNotify?.(`Cooking batch for ${created.dishName} scheduled on ${created.stoveAssigned}!`);
  };

  const handleUpdateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBatch) return;

    setBatches(prev => prev.map(b => b.id === editingBatch.id ? editingBatch : b));
    setEditingBatch(null);
    onNotify?.(`Cooking plan for ${editingBatch.dishName} updated!`);
  };

  const handleDeleteBatch = (id: string) => {
    const item = batches.find(b => b.id === id);
    setBatches(prev => prev.filter(b => b.id !== id));
    setDeleteBatchId(null);
    onNotify?.(`Batch ${item?.dishName || id} removed from kitchen schedule.`);
  };

  const toggleTasteStatus = (id: string) => {
    setBatches(prev => prev.map(b => {
      if (b.id === id) {
        const nextState = !b.tastedBySupervisor;
        onNotify?.(nextState ? `Tasting verified for ${b.dishName}!` : `Tasting unmarked for ${b.dishName}.`);
        return { ...b, tastedBySupervisor: nextState };
      }
      return b;
    }));
  };

  const updateBatchStatus = (id: string, status: CookingBatch['status']) => {
    setBatches(prev => prev.map(b => {
      if (b.id === id) {
        onNotify?.(`${b.dishName} status changed to ${status}!`);
        return { ...b, status };
      }
      return b;
    }));
  };

  const filteredBatches = batches.filter(b => {
    const matchesCat = filterCategory === 'All' || b.category === filterCategory;
    const matchesSearch = b.dishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.headChef.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.stoveAssigned.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const readyCount = batches.filter(b => b.status === 'Ready').length;
  const cookingCount = batches.filter(b => b.status === 'Cooking').length;
  const prepCount = batches.filter(b => b.status === 'Prep').length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Kitchen Floor Execution
          </div>
          <h1 className="text-2xl font-black">Daily Cooking Plan</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Bhatthi stove allocation, dish cooking timelines, head chef assignments, and quality tasting checks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 font-bold text-xs text-purple-950 flex items-center gap-2 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Add Batch
          </button>
          <button
            type="button"
            onClick={() => { window.print(); onNotify?.("Cooking schedule sent to Kitchen Supervisor WhatsApp!"); }}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            Print Schedule
          </button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Dishes Planned</span>
          <p className="text-2xl font-black text-gray-900 mt-1">{batches.length}</p>
          <span className="text-[10px] text-purple-600 font-semibold">2,200 Total Pax</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Ready For Packing</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">{readyCount}</p>
          <span className="text-[10px] text-gray-500 font-medium">Tasted & Hot-boxed</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Currently On Bhatthi</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{cookingCount}</p>
          <span className="text-[10px] text-gray-500 font-medium">Active Flame Simmer</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">In Prep Station</span>
          <p className="text-2xl font-black text-blue-600 mt-1">{prepCount}</p>
          <span className="text-[10px] text-gray-500 font-medium">Cutting & Marination</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {['All', 'Biryani', 'Curry', 'Bread & Rice', 'Dessert', 'Snacks'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                filterCategory === cat
                  ? 'bg-purple-900 text-white shadow-2xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search dish or head chef..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
          />
        </div>
      </div>

      {/* Mobile Single-Card List (Easy to Read, No Horizontal Scroll) */}
      <div className="lg:hidden space-y-3">
        {filteredBatches.map(batch => (
          <div key={batch.id} className="bg-white rounded-2xl border border-gray-200 p-4 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="px-2 py-0.5 bg-purple-50 text-[#5B21B6] border border-purple-100 rounded-md text-[10px] font-bold">
                    {batch.category}
                  </span>
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md text-[10px] font-bold">
                    {batch.targetPax} Plates
                  </span>
                  {batch.eventName && (
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-[10px] font-bold truncate max-w-[160px]">
                      {batch.eventName}
                    </span>
                  )}
                </div>
                <h4 className="font-extrabold text-sm text-gray-900">{batch.dishName}</h4>
              </div>

              <select
                value={batch.status}
                onChange={e => updateBatchStatus(batch.id, e.target.value as CookingBatch['status'])}
                className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  batch.status === 'Ready'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : batch.status === 'Cooking'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : batch.status === 'Delayed'
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-blue-50 text-blue-700 border-blue-200'
                }`}
              >
                <option value="Prep">Prep</option>
                <option value="Cooking">Cooking</option>
                <option value="Ready">Ready</option>
                <option value="Delayed">Delayed</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-gray-50 p-3 text-xs border border-gray-100">
              <div>
                <span className="text-[10px] font-bold uppercase text-gray-400 block">Head Chef</span>
                <span className="font-bold text-gray-900">{batch.headChef}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-gray-400 block">Bhatthi / Stove</span>
                <span className="font-bold text-purple-800">{batch.stoveAssigned}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-gray-400 block">Vessels & Qty</span>
                <span className="font-bold text-gray-800">{batch.vesselCount}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-gray-400 block">Timing</span>
                <span className="font-bold text-gray-900">{batch.startTime} → {batch.targetReadyTime}</span>
              </div>
            </div>

            {batch.notes && (
              <p className="text-xs text-gray-600 bg-purple-50/40 border border-purple-100 rounded-xl px-3 py-2">
                {batch.notes}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => toggleTasteStatus(batch.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                  batch.tastedBySupervisor
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                {batch.tastedBySupervisor ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Taste Approved</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>Needs Taste Check</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedBatch(batch)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-50 text-[#5B21B6] border border-purple-200 text-xs font-bold cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBatch(batch)}
                  className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6]"
                  title="Edit Batch"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteBatchId(batch.id)}
                  className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"
                  title="Delete Batch"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Batches Table */}
      <div className="hidden lg:block bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Dish & Pax Target</th>
                <th className="p-3.5">Head Chef & Stove</th>
                <th className="p-3.5">Vessels / Quantity</th>
                <th className="p-3.5">Target Timing</th>
                <th className="p-3.5">Tasting Check</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
              {filteredBatches.map(batch => (
                <tr key={batch.id} className="hover:bg-purple-50/40 transition">
                  <td className="p-3.5">
                    <div className="font-extrabold text-gray-900 text-sm flex items-center gap-1.5">
                      {batch.dishName}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-gray-100 rounded-md text-[10px] font-bold text-gray-600">
                        {batch.category}
                      </span>
                      <span>Target: {batch.targetPax} Plates</span>
                    </div>
                  </td>

                  <td className="p-3.5">
                    <div className="font-bold text-gray-900 flex items-center gap-1">
                      <ChefHat className="w-3.5 h-3.5 text-purple-700" />
                      {batch.headChef}
                    </div>
                    <div className="text-[11px] text-purple-700 mt-0.5 flex items-center gap-1">
                      <Flame className="w-3 h-3 text-amber-500" />
                      {batch.stoveAssigned}
                    </div>
                  </td>

                  <td className="p-3.5">
                    <div className="font-bold text-gray-800">{batch.vesselCount}</div>
                    <div className="text-[10px] text-gray-400 truncate max-w-[200px] mt-0.5" title={batch.notes}>
                      {batch.notes}
                    </div>
                  </td>

                  <td className="p-3.5 whitespace-nowrap">
                    <div className="text-gray-500 text-[11px]">Start: {batch.startTime}</div>
                    <div className="font-extrabold text-gray-900 text-[11px] flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-purple-600" />
                      Ready: {batch.targetReadyTime}
                    </div>
                  </td>

                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => toggleTasteStatus(batch.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                        batch.tastedBySupervisor
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {batch.tastedBySupervisor ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Approved</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                          <span>Needs Taste Check</span>
                        </>
                      )}
                    </button>
                  </td>

                  <td className="p-3.5">
                    <select
                      value={batch.status}
                      onChange={e => updateBatchStatus(batch.id, e.target.value as CookingBatch['status'])}
                      className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border cursor-pointer ${
                        batch.status === 'Ready'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : batch.status === 'Cooking'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : batch.status === 'Delayed'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      <option value="Prep">Prep</option>
                      <option value="Cooking">Cooking</option>
                      <option value="Ready">Ready</option>
                      <option value="Delayed">Delayed</option>
                    </select>
                  </td>

                  <td className="p-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedBatch(batch)}
                        className="p-1.5 text-gray-500 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingBatch(batch)}
                        className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6]"
                        title="Edit Batch"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteBatchId(batch.id)}
                        className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"
                        title="Delete Batch"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </PaginatedTable>
        </div>
      </div>

      {/* Batch Details Modal (All Data in Single Card) */}
      {selectedBatch && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-2 border-b pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="text-[10px] font-bold uppercase text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                    {selectedBatch.category}
                  </span>
                  <span className="text-[10px] font-bold uppercase text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md">
                    {selectedBatch.status}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    selectedBatch.tastedBySupervisor ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {selectedBatch.tastedBySupervisor ? 'Taste Approved' : 'Needs Taste Check'}
                  </span>
                </div>
                <h3 className="font-extrabold text-base text-gray-900">{selectedBatch.dishName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBatch(null)}
                className="text-gray-400 hover:text-gray-600 text-lg shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-700">
              <div className="grid grid-cols-2 gap-2.5 p-3.5 bg-purple-50/70 border border-purple-100 rounded-xl">
                <div>
                  <span className="text-[10px] font-bold uppercase text-purple-700 block">Total Plates</span>
                  <span className="font-extrabold text-gray-900">{selectedBatch.targetPax} Plates</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-purple-700 block">Event / Function</span>
                  <span className="font-bold text-gray-900">{selectedBatch.eventName || 'General Kitchen'}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-purple-700 block">Head Chef</span>
                  <span className="font-bold text-gray-900">{selectedBatch.headChef}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-purple-700 block">Bhatthi / Stove</span>
                  <span className="font-bold text-gray-900">{selectedBatch.stoveAssigned}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-purple-700 block">Vessels & Qty</span>
                  <span className="font-bold text-gray-900">{selectedBatch.vesselCount}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-purple-700 block">Timing</span>
                  <span className="font-bold text-gray-900">{selectedBatch.startTime} → {selectedBatch.targetReadyTime}</span>
                </div>
              </div>

              <div>
                <span className="font-bold text-gray-900 block mb-1">Cooking & Recipe Notes:</span>
                <p className="p-3 bg-gray-50 rounded-xl text-gray-700 border border-gray-100">
                  {selectedBatch.notes || 'No extra notes.'}
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingBatch(selectedBatch);
                  setSelectedBatch(null);
                }}
                className="px-4 py-2 border border-purple-200 bg-purple-50 text-[#5B21B6] rounded-xl text-xs font-bold cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setSelectedBatch(null)}
                className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold hover:bg-purple-800 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Batch Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddBatch} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Add Dish to Bhatthi</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Dish Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Gongura Mutton / Paneer Tikka"
                  value={newBatch.dishName}
                  onChange={e => setNewBatch({ ...newBatch, dishName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={newBatch.category}
                    onChange={e => setNewBatch({ ...newBatch, category: e.target.value as CookingBatch['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Biryani">Biryani</option>
                    <option value="Curry">Curry</option>
                    <option value="Bread & Rice">Bread & Rice</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Snacks">Snacks</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Total Plates</label>
                  <input
                    type="number"
                    value={newBatch.targetPax}
                    onChange={e => setNewBatch({ ...newBatch, targetPax: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Head Chef</label>
                  <input
                    type="text"
                    value={newBatch.headChef}
                    onChange={e => setNewBatch({ ...newBatch, headChef: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Bhatthi / Stove</label>
                  <input
                    type="text"
                    value={newBatch.stoveAssigned}
                    onChange={e => setNewBatch({ ...newBatch, stoveAssigned: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Start Time</label>
                  <input
                    type="text"
                    placeholder="06:00 AM"
                    value={newBatch.startTime}
                    onChange={e => setNewBatch({ ...newBatch, startTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Ready By</label>
                  <input
                    type="text"
                    placeholder="10:00 AM"
                    value={newBatch.targetReadyTime}
                    onChange={e => setNewBatch({ ...newBatch, targetReadyTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Event / Function Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Srikanth Wedding Reception"
                  value={newBatch.eventName || ''}
                  onChange={e => setNewBatch({ ...newBatch, eventName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 mb-3"
                />
                <label className="font-bold text-gray-700 block mb-1">Vessels & Quantity</label>
                <input
                  type="text"
                  placeholder="e.g. 2 Degs (40kg)"
                  value={newBatch.vesselCount}
                  onChange={e => setNewBatch({ ...newBatch, vesselCount: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Cooking / Recipe Notes</label>
                <textarea
                  rows={2}
                  value={newBatch.notes}
                  onChange={e => setNewBatch({ ...newBatch, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-500 text-purple-950 rounded-xl text-xs font-bold hover:bg-amber-400"
              >
                Schedule Batch
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Batch Modal */}
      {editingBatch && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdateBatch} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Cooking Batch ({editingBatch.id})</h3>
              <button
                type="button"
                onClick={() => setEditingBatch(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Dish Name</label>
                <input
                  type="text"
                  required
                  value={editingBatch.dishName}
                  onChange={e => setEditingBatch({ ...editingBatch, dishName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={editingBatch.category}
                    onChange={e => setEditingBatch({ ...editingBatch, category: e.target.value as CookingBatch['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Biryani">Biryani</option>
                    <option value="Curry">Curry</option>
                    <option value="Bread & Rice">Bread & Rice</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Snacks">Snacks</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Pax</label>
                  <input
                    type="number"
                    value={editingBatch.targetPax}
                    onChange={e => setEditingBatch({ ...editingBatch, targetPax: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Head Chef</label>
                  <input
                    type="text"
                    value={editingBatch.headChef}
                    onChange={e => setEditingBatch({ ...editingBatch, headChef: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Bhatthi / Stove</label>
                  <input
                    type="text"
                    value={editingBatch.stoveAssigned}
                    onChange={e => setEditingBatch({ ...editingBatch, stoveAssigned: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Start Time</label>
                  <input
                    type="text"
                    value={editingBatch.startTime}
                    onChange={e => setEditingBatch({ ...editingBatch, startTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Ready Time</label>
                  <input
                    type="text"
                    value={editingBatch.targetReadyTime}
                    onChange={e => setEditingBatch({ ...editingBatch, targetReadyTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingBatch.status}
                    onChange={e => setEditingBatch({ ...editingBatch, status: e.target.value as CookingBatch['status'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Prep">Prep</option>
                    <option value="Cooking">Cooking</option>
                    <option value="Ready">Ready</option>
                    <option value="Delayed">Delayed</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Vessel Count</label>
                  <input
                    type="text"
                    value={editingBatch.vesselCount}
                    onChange={e => setEditingBatch({ ...editingBatch, vesselCount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Cooking / Recipe Notes</label>
                <textarea
                  rows={2}
                  value={editingBatch.notes}
                  onChange={e => setEditingBatch({ ...editingBatch, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingBatch(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Batch
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteBatchId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Remove Cooking Batch?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to remove this dish from the cooking schedule? Bhatthi resources will be freed.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteBatchId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteBatch(deleteBatchId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
