import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Calculator, PieChart, TrendingUp, AlertCircle, 
  CheckCircle, ArrowUpRight, DollarSign, Sliders, ShieldCheck,
  Plus, Edit3, Trash2, X, Save, Bookmark
} from 'lucide-react';

interface CostPreset {
  id: string;
  name: string;
  targetPax: number;
  quotedRate: number;
  rawGrocery: number;
  dairyGhee: number;
  halwaiLabour: number;
  serviceWaiters: number;
  lpgFuel: number;
  notes: string;
}

const DEFAULT_PRESETS: CostPreset[] = [
  {
    id: 'PR-01',
    name: 'Grand Wedding Royal (1,200 Pax)',
    targetPax: 1200,
    quotedRate: 950,
    rawGrocery: 320,
    dairyGhee: 110,
    halwaiLabour: 85,
    serviceWaiters: 55,
    lpgFuel: 30,
    notes: 'Full 5-course royal menu with dry fruits and silver foil desserts',
  },
  {
    id: 'PR-02',
    name: 'Corporate Gala Buffet (400 Pax)',
    targetPax: 400,
    quotedRate: 750,
    rawGrocery: 260,
    dairyGhee: 80,
    halwaiLabour: 65,
    serviceWaiters: 45,
    lpgFuel: 20,
    notes: 'Live counters + continental pasta & biryani station',
  },
  {
    id: 'PR-03',
    name: 'Muhurtham Breakfast & Lunch (800 Pax)',
    targetPax: 800,
    quotedRate: 550,
    rawGrocery: 210,
    dairyGhee: 60,
    halwaiLabour: 50,
    serviceWaiters: 40,
    lpgFuel: 18,
    notes: 'Traditional banana leaf lunch + South Indian tiffin breakfast',
  },
];

export const CateringCosting: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [presets, setPresets] = useSyncedCrmState<CostPreset>('catering-crm', 'costing', DEFAULT_PRESETS);
  const [plates, setPlates] = useState<number>(500);
  const [quotedRatePerPlate, setQuotedRatePerPlate] = useState<number>(850);

  // Breakdown costs
  const [rawGroceryPerPlate, setRawGroceryPerPlate] = useState<number>(290);
  const [dairyGheePerPlate, setDairyGheePerPlate] = useState<number>(95);
  const [halwaiLabourPerPlate, setHalwaiLabourPerPlate] = useState<number>(75);
  const [serviceWaitersPerPlate, setServiceWaitersPerPlate] = useState<number>(45);
  const [lpgFuelPerPlate, setLpgFuelPerPlate] = useState<number>(25);
  const [transportTempoCost, setTransportTempoCost] = useState<number>(8000); // flat
  const [crockeryWashCost, setCrockeryWashCost] = useState<number>(6500); // flat
  const [dryIceWaterNapkins, setDryIceWaterNapkins] = useState<number>(7000); // flat
  const [bufferContingencyPercent, setBufferContingencyPercent] = useState<number>(5);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPreset, setEditingPreset] = useState<CostPreset | null>(null);
  const [deletePresetId, setDeletePresetId] = useState<string | null>(null);

  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetNotes, setNewPresetNotes] = useState('');

  const loadPreset = (p: CostPreset) => {
    setPlates(p.targetPax);
    setQuotedRatePerPlate(p.quotedRate);
    setRawGroceryPerPlate(p.rawGrocery);
    setDairyGheePerPlate(p.dairyGhee);
    setHalwaiLabourPerPlate(p.halwaiLabour);
    setServiceWaitersPerPlate(p.serviceWaiters);
    setLpgFuelPerPlate(p.lpgFuel);
    onNotify?.(`Loaded costing template "${p.name}"!`);
  };

  const handleAddPreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;

    const created: CostPreset = {
      id: `PR-0${presets.length + 1}`,
      name: newPresetName,
      targetPax: plates,
      quotedRate: quotedRatePerPlate,
      rawGrocery: rawGroceryPerPlate,
      dairyGhee: dairyGheePerPlate,
      halwaiLabour: halwaiLabourPerPlate,
      serviceWaiters: serviceWaitersPerPlate,
      lpgFuel: lpgFuelPerPlate,
      notes: newPresetNotes || 'Saved customized costing template',
    };

    setPresets(prev => [created, ...prev]);
    setShowAddModal(false);
    setNewPresetName('');
    setNewPresetNotes('');
    onNotify?.(`Saved cost model "${created.name}"!`);
  };

  const handleUpdatePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPreset) return;

    setPresets(prev => prev.map(p => p.id === editingPreset.id ? editingPreset : p));
    setEditingPreset(null);
    onNotify?.(`Cost template "${editingPreset.name}" updated!`);
  };

  const handleDeletePreset = (id: string) => {
    const p = presets.find(item => item.id === id);
    setPresets(prev => prev.filter(item => item.id !== id));
    setDeletePresetId(null);
    onNotify?.(`Removed template "${p?.name || id}".`);
  };

  // Math
  const variableCostPerPlate = rawGroceryPerPlate + dairyGheePerPlate + halwaiLabourPerPlate + serviceWaitersPerPlate + lpgFuelPerPlate;
  const flatOverheads = transportTempoCost + crockeryWashCost + dryIceWaterNapkins;
  const flatOverheadsPerPlate = plates > 0 ? Math.round(flatOverheads / plates) : 0;
  
  const subtotalCostPerPlate = variableCostPerPlate + flatOverheadsPerPlate;
  const contingencyPerPlate = Math.round(subtotalCostPerPlate * (bufferContingencyPercent / 100));
  const trueCostPerPlate = subtotalCostPerPlate + contingencyPerPlate;

  const netProfitPerPlate = quotedRatePerPlate - trueCostPerPlate;
  const netMarginPercent = quotedRatePerPlate > 0 ? Math.round((netProfitPerPlate / quotedRatePerPlate) * 100) : 0;

  const totalContractRevenue = quotedRatePerPlate * plates;
  const totalCostBudget = trueCostPerPlate * plates;
  const totalNetProfit = netProfitPerPlate * plates;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Per-Plate True Cost & Margin Engine</h2>
            <p className="text-sm text-gray-500">Account for hidden leakages: fuel, bhatta, transport, wastage & verify your net margin before committing</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-purple-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Save as Template
          </button>
          <button
            type="button"
            onClick={() => { window.print(); onNotify?.(`Exported Cost Audit Sheet for ${plates} plates at ₹${quotedRatePerPlate}/plate`); }}
            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold shadow-sm"
          >
            Export Cost Audit PDF
          </button>
        </div>
      </div>

      {/* Saved Costing Templates Bar */}
      <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#5B21B6]" />
            <span className="text-xs font-extrabold text-[#1E1B4B] uppercase tracking-wider">
              Saved Menu Costing Templates ({presets.length})
            </span>
          </div>
          <span className="text-[11px] text-gray-500">Click any template to apply its rates to the calculator</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {presets.map(p => (
            <div
              key={p.id}
              className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/70 hover:bg-purple-50/60 hover:border-purple-200 transition group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-extrabold text-xs text-[#1E1B4B]">{p.name}</h4>
                  <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => setEditingPreset(p)}
                      className="p-1 text-gray-400 hover:text-[#5B21B6] hover:bg-white rounded-md"
                      title="Edit Template"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletePresetId(p.id)}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-white rounded-md"
                      title="Delete Template"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-1.5 text-[11px] text-gray-600">
                  <span className="font-bold text-[#5B21B6]">₹{p.quotedRate}/plate</span>
                  <span>•</span>
                  <span>{p.targetPax} Plates</span>
                </div>
                <p className="text-[10px] text-gray-500 line-clamp-1 mt-1">{p.notes}</p>
              </div>

              <button
                type="button"
                onClick={() => loadPreset(p)}
                className="mt-3 w-full py-1.5 px-3 bg-white border border-purple-200 hover:bg-[#5B21B6] hover:text-white rounded-lg text-[11px] font-bold text-[#5B21B6] transition"
              >
                Apply to Calculator
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Top Banner KPI Scorecard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Client Quoted Rate</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">₹{quotedRatePerPlate} <span className="text-xs font-normal text-gray-500">/ plate</span></div>
          <div className="text-[11px] text-purple-700 mt-0.5">Total: ₹{totalContractRevenue.toLocaleString()} ({plates} guests)</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">True Landed Cost</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">₹{trueCostPerPlate} <span className="text-xs font-normal text-gray-500">/ plate</span></div>
          <div className="text-[11px] text-gray-500 mt-0.5">Total Outflow: ₹{totalCostBudget.toLocaleString()}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Net Profit / Plate</div>
          <div className={`text-2xl font-bold mt-1 ${netProfitPerPlate >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
            ₹{netProfitPerPlate} <span className="text-xs font-normal text-gray-500">/ plate</span>
          </div>
          <div className="text-[11px] text-emerald-600 mt-0.5 font-semibold">Total Net Gain: ₹{totalNetProfit.toLocaleString()}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Operating Profit Margin</div>
          <div className={`text-2xl font-bold mt-1 ${netMarginPercent >= 30 ? 'text-emerald-600' : netMarginPercent >= 20 ? 'text-amber-600' : 'text-red-600'}`}>
            {netMarginPercent}%
          </div>
          <div className="text-[11px] text-gray-500 mt-0.5">
            {netMarginPercent >= 30 ? 'High-Margin Sweet Spot' : netMarginPercent >= 20 ? 'Healthy Industry Standard' : 'Warning: Thin Margin'}
          </div>
        </div>
      </div>

      {/* Main Interactive Controls & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Sliders & Inputs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Base Parameters */}
          <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Deal Scope</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Guaranteed Plate Count</label>
                <input 
                  type="number"
                  value={plates}
                  onChange={e => setPlates(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-sm font-bold border border-purple-200 rounded-xl text-gray-900 focus:outline-none focus:ring-1 focus:ring-purple-600"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Quoted Rate Per Plate (₹)</label>
                <input 
                  type="number"
                  value={quotedRatePerPlate}
                  onChange={e => setQuotedRatePerPlate(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-sm font-bold border border-purple-200 rounded-xl text-purple-900 focus:outline-none focus:ring-1 focus:ring-purple-600"
                />
              </div>
            </div>
          </div>

          {/* Variable Costs Per Plate */}
          <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Variable Production Costs (Per Plate)</h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-gray-700">1. Raw Kirana, Rice, Oil & Vegetables</span>
                  <span className="text-purple-900">₹{rawGroceryPerPlate}</span>
                </div>
                <input 
                  type="range" min="150" max="600" step="5"
                  value={rawGroceryPerPlate}
                  onChange={e => setRawGroceryPerPlate(Number(e.target.value))}
                  className="w-full accent-purple-600 h-1.5 bg-purple-100 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-gray-700">2. Pure Ghee, Paneer, Cream & Sweets Milk</span>
                  <span className="text-purple-900">₹{dairyGheePerPlate}</span>
                </div>
                <input 
                  type="range" min="40" max="250" step="5"
                  value={dairyGheePerPlate}
                  onChange={e => setDairyGheePerPlate(Number(e.target.value))}
                  className="w-full accent-purple-600 h-1.5 bg-purple-100 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-gray-700">3. Head Cook (Karigar) & Halwai Labour</span>
                  <span className="text-purple-900">₹{halwaiLabourPerPlate}</span>
                </div>
                <input 
                  type="range" min="30" max="180" step="5"
                  value={halwaiLabourPerPlate}
                  onChange={e => setHalwaiLabourPerPlate(Number(e.target.value))}
                  className="w-full accent-purple-600 h-1.5 bg-purple-100 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-gray-700">4. Uniformed Service Boys & Bartenders</span>
                  <span className="text-purple-900">₹{serviceWaitersPerPlate}</span>
                </div>
                <input 
                  type="range" min="20" max="120" step="5"
                  value={serviceWaitersPerPlate}
                  onChange={e => setServiceWaitersPerPlate(Number(e.target.value))}
                  className="w-full accent-purple-600 h-1.5 bg-purple-100 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-gray-700">5. Commercial LPG Gas & Coal Fuel</span>
                  <span className="text-purple-900">₹{lpgFuelPerPlate}</span>
                </div>
                <input 
                  type="range" min="10" max="60" step="5"
                  value={lpgFuelPerPlate}
                  onChange={e => setLpgFuelPerPlate(Number(e.target.value))}
                  className="w-full accent-purple-600 h-1.5 bg-purple-100 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Fixed & Logistics Overheads */}
          <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Event Fixed Overheads (Total Inflow)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-gray-600 block mb-1">Tempo / Truck Transport</label>
                <input 
                  type="number"
                  value={transportTempoCost}
                  onChange={e => setTransportTempoCost(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 text-xs font-semibold border border-purple-200 rounded-lg text-gray-900"
                />
                <span className="text-[10px] text-gray-400">≈ ₹{plates > 0 ? Math.round(transportTempoCost / plates) : 0}/plate</span>
              </div>

              <div>
                <label className="text-xs text-gray-600 block mb-1">Crockery & Deg Washing</label>
                <input 
                  type="number"
                  value={crockeryWashCost}
                  onChange={e => setCrockeryWashCost(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 text-xs font-semibold border border-purple-200 rounded-lg text-gray-900"
                />
                <span className="text-[10px] text-gray-400">≈ ₹{plates > 0 ? Math.round(crockeryWashCost / plates) : 0}/plate</span>
              </div>

              <div>
                <label className="text-xs text-gray-600 block mb-1">Dry Ice, Water Jars & Tissue</label>
                <input 
                  type="number"
                  value={dryIceWaterNapkins}
                  onChange={e => setDryIceWaterNapkins(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 text-xs font-semibold border border-purple-200 rounded-lg text-gray-900"
                />
                <span className="text-[10px] text-gray-400">≈ ₹{plates > 0 ? Math.round(dryIceWaterNapkins / plates) : 0}/plate</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Cost Structure Visualizer */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-purple-600" /> Plate Cost Distribution
            </h3>

            {/* Visual Bar Stack */}
            <div className="h-6 w-full rounded-full overflow-hidden flex shadow-inner">
              <div style={{ width: `${(rawGroceryPerPlate / trueCostPerPlate) * 100}%` }} className="bg-purple-600" title="Groceries" />
              <div style={{ width: `${(dairyGheePerPlate / trueCostPerPlate) * 100}%` }} className="bg-purple-400" title="Dairy & Ghee" />
              <div style={{ width: `${(halwaiLabourPerPlate / trueCostPerPlate) * 100}%` }} className="bg-amber-500" title="Halwai Labor" />
              <div style={{ width: `${(serviceWaitersPerPlate / trueCostPerPlate) * 100}%` }} className="bg-sky-500" title="Service Boys" />
              <div style={{ width: `${(flatOverheadsPerPlate / trueCostPerPlate) * 100}%` }} className="bg-rose-400" title="Fixed Overheads" />
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-gray-50">
                <span className="flex items-center gap-1.5 text-gray-600"><span className="w-2.5 h-2.5 rounded-full bg-purple-600" /> Raw Groceries & Kirana</span>
                <span className="font-bold text-gray-900">₹{rawGroceryPerPlate}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-50">
                <span className="flex items-center gap-1.5 text-gray-600"><span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> Paneer, Milk & Pure Ghee</span>
                <span className="font-bold text-gray-900">₹{dairyGheePerPlate}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-50">
                <span className="flex items-center gap-1.5 text-gray-600"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Cooking Bhatta / Halwai</span>
                <span className="font-bold text-gray-900">₹{halwaiLabourPerPlate}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-50">
                <span className="flex items-center gap-1.5 text-gray-600"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Uniform Service Boys</span>
                <span className="font-bold text-gray-900">₹{serviceWaitersPerPlate}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-50">
                <span className="flex items-center gap-1.5 text-gray-600"><span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> Transport, Washing & Ice</span>
                <span className="font-bold text-gray-900">₹{flatOverheadsPerPlate}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-50">
                <span className="flex items-center gap-1.5 text-gray-600">Gas & Contingency Reserve</span>
                <span className="font-bold text-gray-900">₹{lpgFuelPerPlate + contingencyPerPlate}</span>
              </div>

              <div className="pt-2 border-t border-purple-100 flex justify-between text-sm font-bold text-purple-950">
                <span>Total True Plate Cost:</span>
                <span>₹{trueCostPerPlate}</span>
              </div>
            </div>

            {/* Recommendation banner */}
            <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-purple-900">
                <ShieldCheck className="w-4 h-4 text-purple-700" /> Pricing Safety Audit
              </div>
              <p className="text-gray-600 leading-relaxed">
                At ₹{quotedRatePerPlate}/plate, your profit is <strong className="text-purple-900">₹{netProfitPerPlate}</strong> per plate. If client demands a discount below <strong className="text-red-700">₹{trueCostPerPlate + 100}</strong>, either reduce menu item count or negotiate extra guest billing.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Preset Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddPreset} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Save Costing Template</h3>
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
                <label className="font-bold text-gray-700 block mb-1">Template Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Traditional Wedding Gold (1000 Pax)"
                  value={newPresetName}
                  onChange={e => setNewPresetName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="p-3 bg-purple-50 rounded-xl space-y-1 text-gray-700">
                <p><span className="font-bold">Quoted Rate:</span> ₹{quotedRatePerPlate}/plate ({plates} plates)</p>
                <p><span className="font-bold">Calculated True Cost:</span> ₹{trueCostPerPlate}/plate</p>
                <p><span className="font-bold">Net Margin:</span> {netMarginPercent}% (₹{netProfitPerPlate}/plate)</p>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Includes live counter costs, 5-course lunch with dry fruit dessert"
                  value={newPresetNotes}
                  onChange={e => setNewPresetNotes(e.target.value)}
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
                Save Template
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Preset Modal */}
      {editingPreset && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdatePreset} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Costing Template</h3>
              <button
                type="button"
                onClick={() => setEditingPreset(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Template Name</label>
                <input
                  type="text"
                  required
                  value={editingPreset.name}
                  onChange={e => setEditingPreset({ ...editingPreset, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Plates</label>
                  <input
                    type="number"
                    value={editingPreset.targetPax}
                    onChange={e => setEditingPreset({ ...editingPreset, targetPax: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Quoted Rate (₹/plate)</label>
                  <input
                    type="number"
                    value={editingPreset.quotedRate}
                    onChange={e => setEditingPreset({ ...editingPreset, quotedRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Raw Grocery (₹)</label>
                  <input
                    type="number"
                    value={editingPreset.rawGrocery}
                    onChange={e => setEditingPreset({ ...editingPreset, rawGrocery: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Dairy & Ghee (₹)</label>
                  <input
                    type="number"
                    value={editingPreset.dairyGhee}
                    onChange={e => setEditingPreset({ ...editingPreset, dairyGhee: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Notes / Description</label>
                <textarea
                  rows={2}
                  value={editingPreset.notes}
                  onChange={e => setEditingPreset({ ...editingPreset, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPreset(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletePresetId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Delete Costing Template?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to remove this cost template? You can always save a new one anytime.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletePresetId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeletePreset(deletePresetId)}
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
