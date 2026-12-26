import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Truck, Clock, MapPin, CheckCircle2, AlertTriangle, 
  Phone, Share2, Printer, Search, ArrowRight, Eye, ShieldCheck, Thermometer,
  Plus, Edit3, Trash2, X, Save
} from 'lucide-react';

interface DispatchOrder {
  id: string;
  orderNumber: string;
  eventName: string;
  venueName: string;
  venueAddress: string;
  mealType: 'Wedding Muhurtham Lunch' | 'Sangeet Dinner' | 'Corporate Lunch' | 'Reception Dinner';
  totalPax: number;
  assignedVehicle: string;
  driverName: string;
  driverPhone: string;
  departureTime: string;
  expectedArrivalTime: string;
  hotBoxesCount: number;
  degContainersCount: number;
  status: 'Loading' | 'Dispatched' | 'Arrived' | 'Handover Done';
  foodTempChecked: boolean;
  supervisorName: string;
}

const INITIAL_DISPATCHES: DispatchOrder[] = [
  {
    id: 'DSP-101',
    orderNumber: 'CAT-2026-01',
    eventName: 'Srikanth & Deepthi Grand Wedding',
    venueName: 'N Convention, Main Kohinoor Hall',
    venueAddress: 'Madhapur, Hitec City, Hyderabad',
    mealType: 'Wedding Muhurtham Lunch',
    totalPax: 1600,
    assignedVehicle: 'Tata Ace Mega (TS 09 UA 4421)',
    driverName: 'Yadagiri Goud',
    driverPhone: '+91 98480 32111',
    departureTime: '10:15 AM',
    expectedArrivalTime: '11:00 AM',
    hotBoxesCount: 18,
    degContainersCount: 6,
    status: 'Dispatched',
    foodTempChecked: true,
    supervisorName: 'Kalyan (Floor Incharge)',
  },
  {
    id: 'DSP-102',
    orderNumber: 'CAT-2026-02',
    eventName: 'Dr. Rahul & Sneha Sangeet Night',
    venueName: 'Fort Grand Shamshabad, Lawn 2',
    venueAddress: 'Siddanti, Shamshabad Airport Road',
    mealType: 'Sangeet Dinner',
    totalPax: 800,
    assignedVehicle: 'Ashok Leyland Dost (TS 07 EA 9920)',
    driverName: 'Syed Mansoor',
    driverPhone: '+91 97001 88992',
    departureTime: '04:30 PM',
    expectedArrivalTime: '05:45 PM',
    hotBoxesCount: 12,
    degContainersCount: 4,
    status: 'Loading',
    foodTempChecked: true,
    supervisorName: 'Prashanth Reddy',
  },
  {
    id: 'DSP-103',
    orderNumber: 'CAT-2026-03',
    eventName: 'Tech Mahindra Quarterly Townhall Lunch',
    venueName: 'Tech Mahindra Campus 3, Cafeteria Deck',
    venueAddress: 'Opp. Cyber Gateway, Hitec City',
    mealType: 'Corporate Lunch',
    totalPax: 350,
    assignedVehicle: 'Mahindra Bolero Maxi (TS 08 UB 7712)',
    driverName: 'Krishna Murthy',
    driverPhone: '+91 94401 55621',
    departureTime: '11:15 AM',
    expectedArrivalTime: '11:45 AM',
    hotBoxesCount: 8,
    degContainersCount: 2,
    status: 'Loading',
    foodTempChecked: false,
    supervisorName: 'Sanjay Kumar',
  },
  {
    id: 'DSP-104',
    orderNumber: 'CAT-2026-04',
    eventName: 'Ananya 1st Birthday Celebration',
    venueName: 'Radisson Blu Plaza Hotel, Pearl Hall',
    venueAddress: 'Banjara Hills Road No. 6',
    mealType: 'Reception Dinner',
    totalPax: 250,
    assignedVehicle: 'Maruti Eeco Cargo (TS 10 EA 3301)',
    driverName: 'Balu Naik',
    driverPhone: '+91 99882 12345',
    departureTime: '06:00 PM',
    expectedArrivalTime: '06:40 PM',
    hotBoxesCount: 6,
    degContainersCount: 1,
    status: 'Loading',
    foodTempChecked: false,
    supervisorName: 'Ravi Teja',
  },
];

export const CateringDispatch: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [dispatches, setDispatches] = useSyncedCrmState<DispatchOrder>('catering-crm', 'dispatch', INITIAL_DISPATCHES);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDispatch, setSelectedDispatch] = useState<DispatchOrder | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDispatch, setEditingDispatch] = useState<DispatchOrder | null>(null);
  const [deleteDispatchId, setDeleteDispatchId] = useState<string | null>(null);

  const [newDispatch, setNewDispatch] = useState({
    eventName: '',
    venueName: '',
    venueAddress: '',
    mealType: 'Wedding Muhurtham Lunch' as DispatchOrder['mealType'],
    totalPax: 500,
    assignedVehicle: 'Tata Ace Mega (TS 09 UA 4421)',
    driverName: '',
    driverPhone: '',
    departureTime: '10:00 AM',
    expectedArrivalTime: '11:00 AM',
    hotBoxesCount: 10,
    degContainersCount: 3,
    status: 'Loading' as DispatchOrder['status'],
    supervisorName: 'Kalyan (Floor Incharge)',
  });

  const handleAddDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDispatch.eventName.trim()) return;

    const created: DispatchOrder = {
      id: `DSP-${dispatches.length + 101}`,
      orderNumber: `CAT-2026-0${dispatches.length + 1}`,
      eventName: newDispatch.eventName,
      venueName: newDispatch.venueName || 'Venue Hall',
      venueAddress: newDispatch.venueAddress || 'Hyderabad',
      mealType: newDispatch.mealType,
      totalPax: Number(newDispatch.totalPax) || 300,
      assignedVehicle: newDispatch.assignedVehicle,
      driverName: newDispatch.driverName || 'Designated Driver',
      driverPhone: newDispatch.driverPhone || '+91 98480 00000',
      departureTime: newDispatch.departureTime,
      expectedArrivalTime: newDispatch.expectedArrivalTime,
      hotBoxesCount: Number(newDispatch.hotBoxesCount) || 5,
      degContainersCount: Number(newDispatch.degContainersCount) || 2,
      status: newDispatch.status,
      foodTempChecked: true,
      supervisorName: newDispatch.supervisorName || 'Floor Lead',
    };

    setDispatches(prev => [created, ...prev]);
    setShowAddModal(false);
    setNewDispatch({
      eventName: '',
      venueName: '',
      venueAddress: '',
      mealType: 'Wedding Muhurtham Lunch',
      totalPax: 500,
      assignedVehicle: 'Tata Ace Mega (TS 09 UA 4421)',
      driverName: '',
      driverPhone: '',
      departureTime: '10:00 AM',
      expectedArrivalTime: '11:00 AM',
      hotBoxesCount: 10,
      degContainersCount: 3,
      status: 'Loading',
      supervisorName: 'Kalyan (Floor Incharge)',
    });
    onNotify?.(`Vehicle Gate Pass created for ${created.eventName}!`);
  };

  const handleUpdateDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDispatch) return;

    setDispatches(prev => prev.map(d => d.id === editingDispatch.id ? editingDispatch : d));
    setEditingDispatch(null);
    onNotify?.(`Dispatch pass for ${editingDispatch.eventName} updated!`);
  };

  const handleDeleteDispatch = (id: string) => {
    const d = dispatches.find(item => item.id === id);
    setDispatches(prev => prev.filter(item => item.id !== id));
    setDeleteDispatchId(null);
    onNotify?.(`Gate pass ${d?.orderNumber || id} removed.`);
  };

  const updateStatus = (id: string, newStatus: DispatchOrder['status']) => {
    setDispatches(prev => prev.map(d => {
      if (d.id === id) {
        onNotify?.(`Dispatch for ${d.eventName} moved to ${newStatus}!`);
        return { ...d, status: newStatus };
      }
      return d;
    }));
  };

  const toggleTempCheck = (id: string) => {
    setDispatches(prev => prev.map(d => {
      if (d.id === id) {
        const nextState = !d.foodTempChecked;
        onNotify?.(nextState ? `Temperature inspection verified (&gt;65°C safe threshold)!` : `Temp check cleared.`);
        return { ...d, foodTempChecked: nextState };
      }
      return d;
    }));
  };

  const sendWhatsAppGatePass = (d: DispatchOrder) => {
    const text = `🚚 *CATERING VEHICLE DISPATCH PASS*\n\n*Event:* ${d.eventName}\n*Venue:* ${d.venueName}\n*Vehicle:* ${d.assignedVehicle}\n*Driver:* ${d.driverName} (${d.driverPhone})\n*Insulated Hot Boxes:* ${d.hotBoxesCount}\n*Deg Containers:* ${d.degContainersCount}\n*Dep:* ${d.departureTime} | *ETA:* ${d.expectedArrivalTime}\n*Supervisor on Site:* ${d.supervisorName}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    onNotify?.("Vehicle Gate Pass & Loading sheet opened in WhatsApp!");
  };

  const filteredDispatches = dispatches.filter(d => {
    const matchStatus = filterStatus === 'All' || d.status === filterStatus;
    const matchSearch = d.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        d.venueName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        d.driverName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Truck className="w-3.5 h-3.5 text-amber-400" />
            Logistics & Site Dispatch
          </div>
          <h1 className="text-2xl font-black">Packing & Vehicle Dispatch</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Insulated hot-boxes loading, vehicle departure tracking, driver coordination, and venue gate passes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 font-bold text-xs text-purple-950 flex items-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Add Dispatch Run
          </button>
          <button
            type="button"
            onClick={() => { window.print(); onNotify?.("All daily transit loading manifests printed for security gate!"); }}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            Print Gate Manifest
          </button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Vehicles In Transit</span>
          <p className="text-2xl font-black text-purple-900 mt-1">
            {dispatches.filter(d => d.status === 'Dispatched').length}
          </p>
          <span className="text-[10px] text-purple-600 font-medium">On-road with GPS tracking</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Loading At Godown</span>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {dispatches.filter(d => d.status === 'Loading').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Warmers & Degs check</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Delivered & Handover</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {dispatches.filter(d => d.status === 'Handover Done' || d.status === 'Arrived').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Venue banquet signed</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">Total Insulated Boxes</span>
          <p className="text-2xl font-black text-blue-600 mt-1">
            {dispatches.reduce((acc, d) => acc + d.hotBoxesCount, 0)} Boxes
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Thermal Heat Retention</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {['All', 'Loading', 'Dispatched', 'Arrived', 'Handover Done'].map(st => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                filterStatus === st
                  ? 'bg-purple-900 text-white shadow-2xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search venue or driver..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
          />
        </div>
      </div>

      {/* Dispatches Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[1250px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-gray-200">
              <th className="py-3 px-4">Order &amp; Event</th>
              <th className="py-3 px-4">Venue</th>
              <th className="py-3 px-4">Vehicle &amp; Driver</th>
              <th className="py-3 px-4">Timing</th>
              <th className="py-3 px-4">Load &amp; Incharge</th>
              <th className="py-3 px-4">Temp &amp; Status</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filteredDispatches.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-500">
                  No dispatch runs match your filter.
                </td>
              </tr>
            ) : (
              filteredDispatches.map(order => (
                <tr key={order.id} className="hover:bg-purple-50/30 transition align-top">
                  <td className="py-3.5 px-4 min-w-[200px]">
                    <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-purple-100 text-purple-800 whitespace-nowrap">
                      {order.orderNumber}
                    </span>
                    <p className="font-extrabold text-gray-900 mt-1">{order.eventName}</p>
                    <p className="text-[11px] text-gray-500">{order.mealType}</p>
                  </td>
                  <td className="py-3.5 px-4 min-w-[230px]">
                    <p className="font-bold text-gray-800 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                      <span>{order.venueName}</span>
                    </p>
                    {order.venueAddress && (
                      <p className="text-[11px] text-gray-500 mt-0.5 pl-4.5">{order.venueAddress}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 min-w-[240px]">
                    <p className="font-bold text-gray-800 flex items-center gap-1 whitespace-nowrap">
                      <Truck className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                      <span>{order.assignedVehicle}</span>
                    </p>
                    <p className="text-[11px] text-gray-600 mt-0.5 whitespace-nowrap">
                      {order.driverName}
                      {order.driverPhone && (
                        <>
                          {' • '}
                          <a
                            href={`tel:${order.driverPhone}`}
                            className="text-purple-700 font-bold hover:underline inline-flex items-center gap-0.5 whitespace-nowrap"
                          >
                            <Phone className="w-3 h-3" />
                            {order.driverPhone}
                          </a>
                        </>
                      )}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-bold text-purple-900 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{order.departureTime}</span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">ETA: {order.expectedArrivalTime}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-gray-900">{order.totalPax} Plates</p>
                    <p className="text-[11px] text-gray-600">
                      {order.hotBoxesCount} Boxes • {order.degContainersCount} Degs
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">Incharge: {order.supervisorName}</p>
                  </td>
                  <td className="py-3.5 px-4 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => toggleTempCheck(order.id)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                        order.foodTempChecked
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      <Thermometer className="w-3 h-3 shrink-0" />
                      <span>{order.foodTempChecked ? 'Temp OK (>65°C)' : 'Check Temp'}</span>
                    </button>
                    <div>
                      <select
                        value={order.status}
                        onChange={e => updateStatus(order.id, e.target.value as DispatchOrder['status'])}
                        className="px-2 py-1 rounded-lg text-[11px] font-bold border border-gray-200 bg-white cursor-pointer"
                      >
                        <option value="Loading">Loading</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Arrived">Arrived</option>
                        <option value="Handover Done">Handover Done</option>
                      </select>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => sendWhatsAppGatePass(order)}
                        className="px-2 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        title="Send WhatsApp Pass"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>Pass</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedDispatch(order)}
                        className="p-1.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-600 cursor-pointer"
                        title="View Full Manifest"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingDispatch(order)}
                        className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6] cursor-pointer"
                        title="Edit Gate Pass"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteDispatchId(order.id)}
                        className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600 cursor-pointer"
                        title="Delete Gate Pass"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </PaginatedTable>
      </div>

      {/* Manifest Modal */}
      {selectedDispatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-purple-700">
                  {selectedDispatch.orderNumber} • {selectedDispatch.mealType}
                </span>
                <h3 className="font-extrabold text-base text-gray-900">{selectedDispatch.eventName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDispatch(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-700">
              <div className="p-3 bg-purple-50 rounded-xl space-y-1">
                <p><strong>Destination:</strong> {selectedDispatch.venueName}</p>
                <p><strong>Address:</strong> {selectedDispatch.venueAddress || '—'}</p>
                <p><strong>Assigned Van:</strong> {selectedDispatch.assignedVehicle}</p>
                <p><strong>Driver:</strong> {selectedDispatch.driverName} ({selectedDispatch.driverPhone || '—'})</p>
                <p><strong>Departure &amp; ETA:</strong> {selectedDispatch.departureTime} → {selectedDispatch.expectedArrivalTime}</p>
                <p><strong>Site Incharge:</strong> {selectedDispatch.supervisorName}</p>
                <p><strong>Status:</strong> {selectedDispatch.status}</p>
              </div>

              <div className="border border-gray-100 p-3 rounded-xl space-y-1.5">
                <h4 className="font-bold text-gray-900">Cargo Checklist:</h4>
                <div className="flex justify-between">
                  <span>Total Guest Plates (Pax):</span>
                  <span className="font-bold">{selectedDispatch.totalPax}</span>
                </div>
                <div className="flex justify-between">
                  <span>Insulated Thermo Warmers:</span>
                  <span className="font-bold">{selectedDispatch.hotBoxesCount} Units</span>
                </div>
                <div className="flex justify-between">
                  <span>Traditional Degs (Sealed):</span>
                  <span className="font-bold">{selectedDispatch.degContainersCount} Degs</span>
                </div>
                <div className="flex justify-between">
                  <span>Temperature QA Verified:</span>
                  <span className="font-bold text-emerald-700">{selectedDispatch.foodTempChecked ? 'Yes (>65°C)' : 'Pending Inspection'}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedDispatch(null)}
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold"
              >
                Close Manifest
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Gate Pass Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddDispatch} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Create Gate Pass & Transit Run</h3>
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
                <label className="font-bold text-gray-700 block mb-1">Event Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Srikanth & Deepthi Reception"
                  value={newDispatch.eventName}
                  onChange={e => setNewDispatch({ ...newDispatch, eventName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Venue / Convention Hall</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. N Convention"
                    value={newDispatch.venueName}
                    onChange={e => setNewDispatch({ ...newDispatch, venueName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Meal Session</label>
                  <select
                    value={newDispatch.mealType}
                    onChange={e => setNewDispatch({ ...newDispatch, mealType: e.target.value as DispatchOrder['mealType'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Wedding Muhurtham Lunch">Wedding Muhurtham Lunch</option>
                    <option value="Sangeet Dinner">Sangeet Dinner</option>
                    <option value="Corporate Lunch">Corporate Lunch</option>
                    <option value="Reception Dinner">Reception Dinner</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Venue Full Address</label>
                <input
                  type="text"
                  placeholder="e.g. Madhapur, Hitec City, Hyderabad"
                  value={newDispatch.venueAddress}
                  onChange={e => setNewDispatch({ ...newDispatch, venueAddress: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Assigned Vehicle</label>
                  <input
                    type="text"
                    placeholder="e.g. Tata Ace (TS 09 UA 4421)"
                    value={newDispatch.assignedVehicle}
                    onChange={e => setNewDispatch({ ...newDispatch, assignedVehicle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Total Pax Count</label>
                  <input
                    type="number"
                    value={newDispatch.totalPax}
                    onChange={e => setNewDispatch({ ...newDispatch, totalPax: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Driver Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Yadagiri Goud"
                    value={newDispatch.driverName}
                    onChange={e => setNewDispatch({ ...newDispatch, driverName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Driver Phone</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={newDispatch.driverPhone}
                    onChange={e => setNewDispatch({ ...newDispatch, driverPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Departure &amp; ETA</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Dep: 10:00 AM"
                    value={newDispatch.departureTime}
                    onChange={e => setNewDispatch({ ...newDispatch, departureTime: e.target.value })}
                    className="w-1/2 px-3 py-2 rounded-xl border border-gray-200 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="ETA: 11:00 AM"
                    value={newDispatch.expectedArrivalTime}
                    onChange={e => setNewDispatch({ ...newDispatch, expectedArrivalTime: e.target.value })}
                    className="w-1/2 px-3 py-2 rounded-xl border border-gray-200 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Hot Boxes / Degs</label>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      placeholder="Hot Boxes"
                      value={newDispatch.hotBoxesCount}
                      onChange={e => setNewDispatch({ ...newDispatch, hotBoxesCount: Number(e.target.value) })}
                      className="w-1/2 px-2 py-2 rounded-xl border border-gray-200 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Degs"
                      value={newDispatch.degContainersCount}
                      onChange={e => setNewDispatch({ ...newDispatch, degContainersCount: Number(e.target.value) })}
                      className="w-1/2 px-2 py-2 rounded-xl border border-gray-200 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Site Incharge</label>
                  <input
                    type="text"
                    value={newDispatch.supervisorName}
                    onChange={e => setNewDispatch({ ...newDispatch, supervisorName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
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
                Issue Gate Pass
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Gate Pass Modal */}
      {editingDispatch && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdateDispatch} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Gate Pass ({editingDispatch.orderNumber})</h3>
              <button
                type="button"
                onClick={() => setEditingDispatch(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Event Name</label>
                <input
                  type="text"
                  required
                  value={editingDispatch.eventName}
                  onChange={e => setEditingDispatch({ ...editingDispatch, eventName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Venue Name</label>
                  <input
                    type="text"
                    value={editingDispatch.venueName}
                    onChange={e => setEditingDispatch({ ...editingDispatch, venueName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Meal Session</label>
                  <select
                    value={editingDispatch.mealType}
                    onChange={e => setEditingDispatch({ ...editingDispatch, mealType: e.target.value as DispatchOrder['mealType'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Wedding Muhurtham Lunch">Wedding Muhurtham Lunch</option>
                    <option value="Sangeet Dinner">Sangeet Dinner</option>
                    <option value="Corporate Lunch">Corporate Lunch</option>
                    <option value="Reception Dinner">Reception Dinner</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Venue Full Address</label>
                <input
                  type="text"
                  value={editingDispatch.venueAddress}
                  onChange={e => setEditingDispatch({ ...editingDispatch, venueAddress: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingDispatch.status}
                    onChange={e => setEditingDispatch({ ...editingDispatch, status: e.target.value as DispatchOrder['status'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Loading">Loading</option>
                    <option value="Dispatched">Dispatched</option>
                    <option value="Arrived">Arrived</option>
                    <option value="Handover Done">Handover Done</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Total Pax Count</label>
                  <input
                    type="number"
                    value={editingDispatch.totalPax}
                    onChange={e => setEditingDispatch({ ...editingDispatch, totalPax: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Vehicle</label>
                  <input
                    type="text"
                    value={editingDispatch.assignedVehicle}
                    onChange={e => setEditingDispatch({ ...editingDispatch, assignedVehicle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Site Incharge</label>
                  <input
                    type="text"
                    value={editingDispatch.supervisorName}
                    onChange={e => setEditingDispatch({ ...editingDispatch, supervisorName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Driver Name</label>
                  <input
                    type="text"
                    value={editingDispatch.driverName}
                    onChange={e => setEditingDispatch({ ...editingDispatch, driverName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Driver Phone</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={editingDispatch.driverPhone}
                    onChange={e => setEditingDispatch({ ...editingDispatch, driverPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Departure</label>
                  <input
                    type="text"
                    value={editingDispatch.departureTime}
                    onChange={e => setEditingDispatch({ ...editingDispatch, departureTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">ETA</label>
                  <input
                    type="text"
                    value={editingDispatch.expectedArrivalTime}
                    onChange={e => setEditingDispatch({ ...editingDispatch, expectedArrivalTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Hot Boxes</label>
                  <input
                    type="number"
                    value={editingDispatch.hotBoxesCount}
                    onChange={e => setEditingDispatch({ ...editingDispatch, hotBoxesCount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Degs Count</label>
                  <input
                    type="number"
                    value={editingDispatch.degContainersCount}
                    onChange={e => setEditingDispatch({ ...editingDispatch, degContainersCount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingDispatch(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Gate Pass
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteDispatchId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Cancel & Delete Dispatch?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this transit dispatch run? The security pass and vehicle allocation will be removed.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteDispatchId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteDispatch(deleteDispatchId)}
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
