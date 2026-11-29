import React, { useState } from 'react';
import { 
  Flame, Clock, CheckCircle2, AlertCircle, ChefHat, 
  Utensils, Printer, RefreshCw, Sparkles, Eye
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
    targetBoxes: 160,
    batchYield: '22 kg Malai Paneer + 15 kg Onion-Cashew Puree',
    station: 'Gas Range B',
    startTime: '07:30 AM',
    targetReadyTime: '09:15 AM',
    status: 'Cooking',
    leadCook: 'Chef Raju',
    qualityTasted: false,
  },
  {
    id: 'LB-04',
    item: 'Andhra Chicken Curry (Non-Veg Deluxe)',
    category: 'Curry',
    targetBoxes: 52,
    batchYield: '16 kg Fresh Broiler cut with Poppy seed paste',
    station: 'Bhatthi 3',
    startTime: '07:15 AM',
    targetReadyTime: '09:15 AM',
    status: 'Cooking',
    leadCook: 'Chef Maqbool',
    qualityTasted: false,
  },
  {
    id: 'LB-05',
    item: 'Hot Phulka Rotis (Semi-Automatic Press)',
    category: 'Rotis',
    targetBoxes: 264,
    batchYield: '550 Soft Phulkas (2-3 per lunch tray)',
    station: 'Roti Press Machine',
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
  const [batches, setBatches] = useState<LunchBatch[]>(INITIAL_BATCHES);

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

        <button
          type="button"
          onClick={() => onNotify?.("Morning cooking schedule printed for kitchen head cook!")}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
        >
          <Printer className="w-4 h-4" />
          Print Kitchen Manifest
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Lunch Trays Target</span>
          <p className="text-2xl font-black text-gray-900 mt-1">264 Boxes</p>
          <span className="text-[10px] text-purple-600 font-semibold">10:00 AM Packing Cutoff</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Ready For Trays</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {batches.filter(b => b.status === 'Ready').length} Batches
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Transferred to hot wells</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Active In Vats</span>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {batches.filter(b => b.status === 'Cooking').length} Batches
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Braising & Simmering</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">Phulkas Pressed</span>
          <p className="text-2xl font-black text-blue-600 mt-1">420 / 550</p>
          <span className="text-[10px] text-gray-500 font-medium">Hot casserole sealed</span>
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Menu Item & Category</th>
                <th className="p-3.5">Cook & Station</th>
                <th className="p-3.5">Batch Yield</th>
                <th className="p-3.5">Target Time</th>
                <th className="p-3.5">Taste Sign-Off</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
              {batches.map(b => (
                <tr key={b.id} className="hover:bg-purple-50/40 transition">
                  <td className="p-3.5">
                    <span className="font-extrabold text-gray-900 text-sm">{b.item}</span>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      <span className="px-2 py-0.5 bg-gray-100 rounded-md text-[10px] font-bold text-gray-600">
                        {b.category}
                      </span>
                      <span className="ml-2 font-semibold">Target: {b.targetBoxes} Trays</span>
                    </div>
                  </td>

                  <td className="p-3.5">
                    <div className="font-bold text-gray-900 flex items-center gap-1">
                      <ChefHat className="w-3.5 h-3.5 text-purple-700" />
                      {b.leadCook}
                    </div>
                    <div className="text-[11px] text-purple-700 mt-0.5">{b.station}</div>
                  </td>

                  <td className="p-3.5">
                    <div className="font-bold text-gray-800">{b.batchYield}</div>
                  </td>

                  <td className="p-3.5 whitespace-nowrap">
                    <div className="text-gray-500 text-[11px]">Start: {b.startTime}</div>
                    <div className="font-extrabold text-gray-900 text-[11px] flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-purple-600" />
                      Ready: {b.targetReadyTime}
                    </div>
                  </td>

                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => toggleTaste(b.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                        b.qualityTasted
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {b.qualityTasted ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Approved</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                          <span>Needs Check</span>
                        </>
                      )}
                    </button>
                  </td>

                  <td className="p-3.5">
                    <select
                      value={b.status}
                      onChange={e => updateStatus(b.id, e.target.value as LunchBatch['status'])}
                      className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border cursor-pointer ${
                        b.status === 'Ready'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : b.status === 'Cooking'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      <option value="Prep">Prep</option>
                      <option value="Cooking">Cooking</option>
                      <option value="Ready">Ready</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
