import React, { useState } from 'react';
import { 
  Flame, Clock, CheckCircle2, AlertCircle, ChefHat, 
  Utensils, Users, Sparkles, Printer, Search, RefreshCw, Eye
} from 'lucide-react';

interface CookingBatch {
  id: string;
  dishName: string;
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
  const [batches, setBatches] = useState<CookingBatch[]>(INITIAL_BATCHES);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<CookingBatch | null>(null);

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
            onClick={() => onNotify?.("Cooking schedule sent to Kitchen Supervisor WhatsApp!")}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            Print Bhatthi Schedule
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

      {/* Batches Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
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
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer ${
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
                    <button
                      type="button"
                      onClick={() => setSelectedBatch(batch)}
                      className="p-1.5 text-gray-500 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Batch Details Modal */}
      {selectedBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-purple-600">{selectedBatch.category}</span>
                <h3 className="font-extrabold text-base text-gray-900">{selectedBatch.dishName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBatch(null)}
                className="text-gray-400 hover:text-gray-600 text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-700">
              <div className="p-3 bg-purple-50 rounded-xl space-y-1">
                <p><span className="font-bold text-purple-900">Assigned Head Chef:</span> {selectedBatch.headChef}</p>
                <p><span className="font-bold text-purple-900">Bhatthi / Stove:</span> {selectedBatch.stoveAssigned}</p>
                <p><span className="font-bold text-purple-900">Vessels:</span> {selectedBatch.vesselCount}</p>
                <p><span className="font-bold text-purple-900">Timeline:</span> {selectedBatch.startTime} → {selectedBatch.targetReadyTime}</p>
              </div>

              <div>
                <span className="font-bold text-gray-900">Cooking & Marination Notes:</span>
                <p className="mt-1 p-2.5 bg-gray-50 rounded-xl text-gray-600 border border-gray-100">
                  {selectedBatch.notes}
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedBatch(null)}
                className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
