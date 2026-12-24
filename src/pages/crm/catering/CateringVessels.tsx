import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Truck, CheckSquare, Square, AlertCircle, Plus, 
  RotateCcw, ShieldCheck, Printer, ClipboardCheck, ArrowRight,
  Edit3, Trash2, X, Save, Eye, ArrowLeft
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface VesselItem {
  id: string;
  name: string;
  type: 'Heavy Degs / Handis' | 'Buffet Chafing Warmers' | 'Crockery & Melamine' | 'Cutlery & Spoons' | 'Beverage Dispensers' | 'Tandoor & Bhatti';
  totalOwned: number;
  dispatchedQty: number;
  returnedQty: number;
  damagedOrMissing: number;
  unitReplacementCost: number;
}

export const CateringVessels: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedTruck, setSelectedTruck] = useState('Tata 407 (MH 12 QX 4821) - Venue: Grand Leela Palace');

  const [vessels, setVessels] = useSyncedCrmState<VesselItem>('catering-crm', 'vessels', [
    { id: 'v-1', name: 'Giant Copper Biryani Deg (60kg cap)', type: 'Heavy Degs / Handis', totalOwned: 12, dispatchedQty: 4, returnedQty: 4, damagedOrMissing: 0, unitReplacementCost: 14000 },
    { id: 'v-2', name: 'Stainless Steel Handi with Lid (30L)', type: 'Heavy Degs / Handis', totalOwned: 20, dispatchedQty: 8, returnedQty: 8, damagedOrMissing: 0, unitReplacementCost: 3500 },
    { id: 'v-3', name: 'Brass Royal Chafing Dish (Roll-top)', type: 'Buffet Chafing Warmers', totalOwned: 25, dispatchedQty: 12, returnedQty: 11, damagedOrMissing: 1, unitReplacementCost: 4800 },
    { id: 'v-4', name: 'Rectangular SS Food Warmer', type: 'Buffet Chafing Warmers', totalOwned: 30, dispatchedQty: 16, returnedQty: 16, damagedOrMissing: 0, unitReplacementCost: 2600 },
    { id: 'v-5', name: 'Ceramic Bone-China Dinner Plates', type: 'Crockery & Melamine', totalOwned: 800, dispatchedQty: 650, returnedQty: 638, damagedOrMissing: 12, unitReplacementCost: 180 },
    { id: 'v-6', name: 'Melamine Snack Quarter Plates', type: 'Crockery & Melamine', totalOwned: 600, dispatchedQty: 450, returnedQty: 445, damagedOrMissing: 5, unitReplacementCost: 85 },
    { id: 'v-7', name: 'Heavy Gauge Stainless Steel Spoons & Forks', type: 'Cutlery & Spoons', totalOwned: 1200, dispatchedQty: 800, returnedQty: 785, damagedOrMissing: 15, unitReplacementCost: 40 },
    { id: 'v-8', name: 'Double Wall Juice & Mocktail Dispenser (15L)', type: 'Beverage Dispensers', totalOwned: 8, dispatchedQty: 4, returnedQty: 4, damagedOrMissing: 0, unitReplacementCost: 3200 },
    { id: 'v-9', name: 'Heavy Cast Iron Tandoor Bhatti on Wheels', type: 'Tandoor & Bhatti', totalOwned: 4, dispatchedQty: 2, returnedQty: 2, damagedOrMissing: 0, unitReplacementCost: 18500 },
  ]);

  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingVessel, setEditingVessel] = useState<VesselItem | null>(null);
  const [viewingVesselId, setViewingVesselId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<VesselItem, 'id' | 'damagedOrMissing'>>({
    name: '',
    type: 'Heavy Degs / Handis',
    totalOwned: 10,
    dispatchedQty: 0,
    returnedQty: 0,
    unitReplacementCost: 1000,
  });

  const openAddModal = () => {
    setEditingVessel(null);
    setFormData({
      name: '',
      type: 'Heavy Degs / Handis',
      totalOwned: 10,
      dispatchedQty: 0,
      returnedQty: 0,
      unitReplacementCost: 1000,
    });
    setModalMode('add');
  };

  const openEditModal = (v: VesselItem) => {
    setEditingVessel(v);
    setFormData({
      name: v.name,
      type: v.type,
      totalOwned: v.totalOwned,
      dispatchedQty: v.dispatchedQty,
      returnedQty: v.returnedQty,
      unitReplacementCost: v.unitReplacementCost,
    });
    setModalMode('edit');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const damagedOrMissing = Math.max(0, formData.dispatchedQty - formData.returnedQty);

    if (modalMode === 'add') {
      const newItem: VesselItem = {
        id: `v-${Date.now()}`,
        ...formData,
        damagedOrMissing,
      };
      setVessels(prev => [...prev, newItem]);
      onNotify?.(`Added "${formData.name}" to vessels inventory!`);
    } else if (modalMode === 'edit' && editingVessel) {
      setVessels(prev => prev.map(v => v.id === editingVessel.id ? { ...v, ...formData, damagedOrMissing } : v));
      onNotify?.(`Updated "${formData.name}" inventory details!`);
    }

    setModalMode(null);
    setEditingVessel(null);
  };

  const handleDelete = (id: string) => {
    const v = vessels.find(item => item.id === id);
    setVessels(prev => prev.filter(item => item.id !== id));
    setDeleteId(null);
    onNotify?.(`Removed "${v?.name || 'Vessel'}" from list.`);
  };

  const updateReturned = (id: string, delta: number) => {
    let feedback = '';
    setVessels(prev => 
      prev.map(it => {
        if (it.id !== id) return it;
        const newReturned = Math.min(it.dispatchedQty, Math.max(0, it.returnedQty + delta));
        const missing = Math.max(0, it.dispatchedQty - newReturned);
        if (newReturned !== it.returnedQty) {
          feedback = `${it.name}: ${newReturned} / ${it.dispatchedQty} returned (${missing} missing)`;
        }
        return { ...it, returnedQty: newReturned, damagedOrMissing: missing };
      })
    );
    if (feedback) onNotify?.(feedback);
  };

  const totalDispatched = vessels.reduce((acc, c) => acc + c.dispatchedQty, 0);
  const totalReturned = vessels.reduce((acc, c) => acc + c.returnedQty, 0);
  const totalMissing = vessels.reduce((acc, c) => acc + c.damagedOrMissing, 0);
  const totalDamageLossValue = vessels.reduce((acc, c) => acc + (c.damagedOrMissing * c.unitReplacementCost), 0);

  const filtered = activeFilter === 'All' 
    ? vessels 
    : vessels.filter(v => v.type === activeFilter);

  const viewingVessel = viewingVesselId ? vessels.find(v => v.id === viewingVesselId) || null : null;

  if (viewingVessel && !modalMode) {
    const lostValue = viewingVessel.damagedOrMissing * viewingVessel.unitReplacementCost;
    return (
      <div className="space-y-5">
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => setViewingVesselId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B21B6] hover:underline cursor-pointer mb-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Vessels List</span>
            </button>
            <h2 className="text-xl font-black text-gray-900">{viewingVessel.name}</h2>
            <p className="text-xs text-gray-500 mt-0.5">{viewingVessel.type} • Tempo: {selectedTruck}</p>
          </div>
          <button
            type="button"
            onClick={() => openEditModal(viewingVessel)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Item</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-gray-500">In Stock (Godown)</span>
            <p className="text-xl font-black text-gray-900 mt-1">{viewingVessel.totalOwned}</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-gray-500">Sent to Venue</span>
            <p className="text-xl font-black text-purple-900 mt-1">{viewingVessel.dispatchedQty}</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-gray-500">Returned Count</span>
            <p className="text-xl font-black text-emerald-700 mt-1">{viewingVessel.returnedQty}</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-gray-500">Missing / Damaged</span>
            <p className={`text-xl font-black mt-1 ${viewingVessel.damagedOrMissing > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
              {viewingVessel.damagedOrMissing}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-purple-100 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <p className="text-gray-600">
              Unit Replacement Cost: <strong className="text-gray-900">₹{viewingVessel.unitReplacementCost.toLocaleString('en-IN')} / item</strong>
            </p>
            <p className="text-gray-600">
              Total Lost Value: <strong className={lostValue > 0 ? 'text-red-600' : 'text-emerald-700'}>
                {lostValue > 0 ? `₹${lostValue.toLocaleString('en-IN')}` : '₹0 (All Returned)'}
              </strong>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-700">Update Returned:</span>
            <button
              type="button"
              disabled={viewingVessel.returnedQty <= 0}
              onClick={() => updateReturned(viewingVessel.id, -1)}
              className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-40 font-bold cursor-pointer"
            >
              -
            </button>
            <span className="px-3 py-1 rounded-lg bg-gray-50 border text-xs font-extrabold text-gray-900 tabular-nums">
              {viewingVessel.returnedQty} / {viewingVessel.dispatchedQty}
            </span>
            <button
              type="button"
              disabled={viewingVessel.returnedQty >= viewingVessel.dispatchedQty}
              onClick={() => updateReturned(viewingVessel.id, 1)}
              className="w-8 h-8 rounded-lg bg-purple-700 text-white hover:bg-purple-800 disabled:opacity-40 font-bold cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Vessels, Chafing Dishes & Truck Loading Sheet</h2>
            <p className="text-sm text-gray-500">Prevent utensil theft, track loading gate-passes, and audit missing crockery upon return</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={openAddModal}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Vessel / Deg
          </button>
          <button 
            onClick={() => { window.print(); onNotify?.("Truck Loading Gate-Pass Printed!"); }}
            className="px-4 py-2 bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Loading Gate-Pass
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Dispatched to Venue</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">{totalDispatched} <span className="text-xs font-normal text-gray-500">items</span></div>
          <div className="text-[11px] text-purple-700 mt-0.5">Heavy degs, chafers & warmers</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Returned & Checked In</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">{totalReturned} <span className="text-xs font-normal text-gray-500">items</span></div>
          <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">Cleaned & restored to godown</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Missing / Broken Crockery</div>
          <div className="text-2xl font-bold text-red-600 mt-1">{totalMissing} <span className="text-xs font-normal text-gray-500">pcs</span></div>
          <div className="text-[11px] text-red-600 mt-0.5 font-medium">Missing plates, spoons & chafers</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Deductible Damage Loss</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">₹{totalDamageLossValue.toLocaleString()}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">Chargeable to client final balance</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-3 border-b border-purple-50">
          <div className="flex items-center gap-2 overflow-x-auto">
            {['All', 'Heavy Degs / Handis', 'Buffet Chafing Warmers', 'Crockery & Melamine', 'Cutlery & Spoons', 'Beverage Dispensers', 'Tandoor & Bhatti'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  activeFilter === tab ? 'bg-purple-700 text-white shadow-xs' : 'bg-purple-50 text-purple-900 hover:bg-purple-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="text-xs text-gray-500 font-medium">
            Active Tempo: <span className="text-purple-900 font-bold">{selectedTruck}</span>
          </div>
        </div>

        {/* Mobile Single-Card List */}
        <div className="lg:hidden p-4 space-y-3">
          {filtered.map(v => (
            <div key={v.id} className="rounded-2xl border border-purple-100 bg-purple-50/20 p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-purple-50 text-[#5B21B6] border border-purple-100 text-[10px] font-bold mb-1">
                    {v.type}
                  </span>
                  <h4 className="font-extrabold text-sm text-gray-900">{v.name}</h4>
                </div>
                {v.damagedOrMissing > 0 ? (
                  <span className="shrink-0 px-2.5 py-0.5 bg-red-100 text-red-700 text-[11px] font-bold rounded-full">
                    {v.damagedOrMissing} Missing
                  </span>
                ) : (
                  <span className="shrink-0 px-2.5 py-0.5 bg-emerald-100 text-emerald-700 text-[11px] font-bold rounded-full">
                    All Returned
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-white border border-purple-100 p-2.5 text-center text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">In Stock</span>
                  <span className="font-extrabold text-gray-800">{v.totalOwned}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">Sent Out</span>
                  <span className="font-extrabold text-purple-900">{v.dispatchedQty}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">Returned</span>
                  <span className="font-extrabold text-emerald-700">{v.returnedQty}</span>
                </div>
              </div>

              {v.damagedOrMissing > 0 && (
                <div className="text-xs font-bold text-red-700 bg-red-50 border border-red-100 rounded-xl px-3 py-1.5 flex justify-between">
                  <span>Lost Value:</span>
                  <span>₹{(v.damagedOrMissing * v.unitReplacementCost).toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-purple-100">
                <div className="inline-flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-gray-600">Check Return:</span>
                  <button
                    type="button"
                    disabled={v.returnedQty <= 0}
                    onClick={() => updateReturned(v.id, -1)}
                    className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-40 font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-xs font-extrabold text-gray-900 tabular-nums px-1">
                    {v.returnedQty}/{v.dispatchedQty}
                  </span>
                  <button
                    type="button"
                    disabled={v.returnedQty >= v.dispatchedQty}
                    onClick={() => updateReturned(v.id, 1)}
                    className="w-7 h-7 rounded-lg bg-purple-700 text-white hover:bg-purple-800 disabled:opacity-40 font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setViewingVesselId(v.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 text-[#5B21B6] border border-purple-200 text-[11px] font-bold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(v)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50 cursor-pointer"
                    title="Edit Vessel"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(v.id)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Delete Vessel"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-purple-50/70 text-purple-900 font-semibold border-b border-purple-100">
              <tr>
                <th className="py-3 px-4">Item Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-center">In Stock</th>
                <th className="py-3 px-4 text-center">Sent Out</th>
                <th className="py-3 px-4 text-center">Returned</th>
                <th className="py-3 px-4 text-center">Missing</th>
                <th className="py-3 px-4 text-right">Lost Value</th>
                <th className="py-3 px-4 text-center">Check Return</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {filtered.map(v => (
                <tr key={v.id} className="hover:bg-purple-50/30 transition-all">
                  <td className="py-3.5 px-4 font-bold text-gray-900">{v.name}</td>
                  <td className="py-3.5 px-4 text-gray-500">{v.type}</td>
                  <td className="py-3.5 px-4 text-center font-semibold text-gray-600">{v.totalOwned}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-purple-900">{v.dispatchedQty}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-emerald-700">{v.returnedQty}</td>
                  <td className="py-3.5 px-4 text-center">
                    {v.damagedOrMissing > 0 ? (
                      <span className="px-2 py-0.5 bg-red-100 text-red-700 font-bold rounded-md whitespace-nowrap">
                        {v.damagedOrMissing} missing
                      </span>
                    ) : (
                      <span className="text-emerald-600 font-semibold">0</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-gray-700">
                    {v.damagedOrMissing > 0 ? `₹${(v.damagedOrMissing * v.unitReplacementCost).toLocaleString()}` : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="inline-flex items-center gap-1.5">
                      <button 
                        type="button"
                        disabled={v.returnedQty <= 0}
                        onClick={() => updateReturned(v.id, -1)}
                        className="w-6 h-6 rounded bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-40 font-bold cursor-pointer"
                        title="Reduce Returned"
                      >
                        -
                      </button>
                      <span className="text-[11px] font-bold text-gray-700 tabular-nums min-w-[34px]">
                        {v.returnedQty}/{v.dispatchedQty}
                      </span>
                      <button 
                        type="button"
                        disabled={v.returnedQty >= v.dispatchedQty}
                        onClick={() => updateReturned(v.id, 1)}
                        className="w-6 h-6 rounded bg-purple-700 text-white hover:bg-purple-800 disabled:opacity-40 font-bold cursor-pointer"
                        title="Increase Returned"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingVesselId(v.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-purple-50 text-[#5B21B6] hover:bg-purple-100 border border-purple-200 text-[11px] font-bold cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(v)}
                        className="p-1 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50 cursor-pointer"
                        title="Edit Vessel"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(v.id)}
                        className="p-1 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete Vessel"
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
      </div>

      {/* Add / Edit Vessel Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleFormSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {modalMode === 'add' ? 'Add Vessel / Deg Equipment' : `Edit: ${editingVessel?.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Item Specification</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Copper Biryani Deg (60kg cap)"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Category</label>
                <select
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                >
                  <option value="Heavy Degs / Handis">Heavy Degs / Handis</option>
                  <option value="Buffet Chafing Warmers">Buffet Chafing Warmers</option>
                  <option value="Crockery & Melamine">Crockery & Melamine</option>
                  <option value="Cutlery & Spoons">Cutlery & Spoons</option>
                  <option value="Beverage Dispensers">Beverage Dispensers</option>
                  <option value="Tandoor & Bhatti">Tandoor & Bhatti</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Total Owned</label>
                  <input
                    type="number"
                    required
                    value={formData.totalOwned}
                    onChange={e => setFormData({ ...formData, totalOwned: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Dispatched</label>
                  <input
                    type="number"
                    value={formData.dispatchedQty}
                    onChange={e => setFormData({ ...formData, dispatchedQty: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Returned</label>
                  <input
                    type="number"
                    value={formData.returnedQty}
                    onChange={e => setFormData({ ...formData, returnedQty: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Replacement Cost / Unit (₹)</label>
                <input
                  type="number"
                  required
                  value={formData.unitReplacementCost}
                  onChange={e => setFormData({ ...formData, unitReplacementCost: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{modalMode === 'add' ? 'Save Vessel' : 'Update Vessel'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-extrabold text-base text-gray-900">Confirm Deletion</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this vessel / deg from the inventory?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Delete Vessel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
