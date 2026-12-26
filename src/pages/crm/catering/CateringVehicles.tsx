import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Truck, Navigation, Phone, CheckCircle2, 
  Clock, Shield, Plus, Fuel, AlertCircle,
  Edit3, Trash2, X, Save, Share2, Printer, Copy
} from 'lucide-react';

interface VehicleItem {
  id: string;
  vehicleNumber: string;
  model: string;
  driverName: string;
  driverPhone: string;
  assignedEvent: string;
  departureTime: string;
  status: 'Loading at Kitchen' | 'In Transit to Venue' | 'At Function Venue' | 'Returned to Depot';
  dieselFilledLiters: number;
  loadSummary?: string;
}

export const CateringVehicles: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [vehicles, setVehicles] = useSyncedCrmState<VehicleItem>('catering-crm', 'vehicles', [
    {
      id: 'VEH-01',
      vehicleNumber: 'TS 09 UA 4421',
      model: 'Tata Ace Gold (Closed Container Van)',
      driverName: 'Raju Yadav',
      driverPhone: '+91 98854 77119',
      assignedEvent: 'Srikanth Wedding (N Convention, Madhapur)',
      departureTime: '10:30 AM',
      status: 'In Transit to Venue',
      dieselFilledLiters: 18,
    },
    {
      id: 'VEH-02',
      vehicleNumber: 'TS 08 EB 9912',
      model: 'Mahindra Bolero Maxi Truck (Insulated Body)',
      driverName: 'K. Shiva Kumar',
      driverPhone: '+91 97003 66331',
      assignedEvent: 'Dr. Rahul Sangeet (Fort Grand, Shamshabad)',
      departureTime: '11:15 AM',
      status: 'Loading at Kitchen',
      dieselFilledLiters: 25,
    },
    {
      id: 'VEH-03',
      vehicleNumber: 'TS 09 UB 1044',
      model: 'Tata 407 Heavy Deg Hauler',
      driverName: 'Naresh Goud',
      driverPhone: '+91 98492 55110',
      assignedEvent: 'Tech Mahindra Summit (Hitex Exhibition)',
      departureTime: '01:00 PM',
      status: 'Loading at Kitchen',
      dieselFilledLiters: 30,
    },
  ]);

  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingVeh, setEditingVeh] = useState<VehicleItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showGatePassModal, setShowGatePassModal] = useState(false);

  const [formData, setFormData] = useState<Omit<VehicleItem, 'id'>>({
    vehicleNumber: '',
    model: 'Tata Ace Gold (Closed Container Van)',
    driverName: '',
    driverPhone: '',
    assignedEvent: '',
    departureTime: '11:00 AM',
    status: 'Loading at Kitchen',
    dieselFilledLiters: 20,
    loadSummary: '',
  });

  const openAddModal = () => {
    setEditingVeh(null);
    setFormData({
      vehicleNumber: '',
      model: 'Tata Ace Gold (Closed Container Van)',
      driverName: '',
      driverPhone: '',
      assignedEvent: '',
      departureTime: '11:00 AM',
      status: 'Loading at Kitchen',
      dieselFilledLiters: 20,
      loadSummary: '',
    });
    setModalMode('add');
  };

  const openEditModal = (v: VehicleItem) => {
    setEditingVeh(v);
    const digits = v.driverPhone.replace(/\D/g, '');
    setFormData({
      vehicleNumber: v.vehicleNumber,
      model: v.model,
      driverName: v.driverName,
      driverPhone: digits.length > 10 ? digits.slice(-10) : digits,
      assignedEvent: v.assignedEvent,
      departureTime: v.departureTime,
      status: v.status,
      dieselFilledLiters: v.dieselFilledLiters,
      loadSummary: v.loadSummary || '',
    });
    setModalMode('edit');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vehicleNumber.trim()) return;

    if (modalMode === 'add') {
      const newV: VehicleItem = {
        id: `VEH-${Date.now().toString().slice(-2)}`,
        ...formData,
      };
      setVehicles(prev => [...prev, newV]);
      onNotify?.(`Vehicle ${newV.vehicleNumber} added to fleet roster!`);
    } else if (modalMode === 'edit' && editingVeh) {
      setVehicles(prev => prev.map(v => v.id === editingVeh.id ? { ...v, ...formData } : v));
      onNotify?.(`Vehicle ${formData.vehicleNumber} updated!`);
    }

    setModalMode(null);
    setEditingVeh(null);
  };

  const handleDelete = (id: string) => {
    const v = vehicles.find(item => item.id === id);
    setVehicles(prev => prev.filter(item => item.id !== id));
    setDeleteId(null);
    onNotify?.(`Vehicle ${v?.vehicleNumber || id} removed from fleet.`);
  };

  const buildVehiclePassText = (v: VehicleItem) => {
    const lines = [
      `*VENUE LOADING GATE-PASS*`,
      `Vehicle: ${v.vehicleNumber} (${v.model})`,
      `Event: ${v.assignedEvent}`,
      `Driver: ${v.driverName} (${v.driverPhone})`,
      `Departure: ${v.departureTime}`,
      `Diesel: ${v.dieselFilledLiters} Liters`,
      v.loadSummary ? `Load: ${v.loadSummary}` : '',
      `Status: ${v.status}`,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const buildAllPassesText = () => {
    if (vehicles.length === 0) return 'No vehicles scheduled in fleet.';
    return vehicles.map((v, idx) => `#${idx + 1}\n${buildVehiclePassText(v)}`).join('\n\n----------------\n\n');
  };

  const sendDriverWhatsApp = (v: VehicleItem) => {
    const digits = v.driverPhone.replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    const text = buildVehiclePassText(v);
    const url = waPhone
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onNotify?.(`Opened WhatsApp gate-pass for ${v.driverName} (${v.vehicleNumber}).`);
  };

  const shareAllWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(buildAllPassesText())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onNotify?.('Opened WhatsApp to share all vehicle gate-passes.');
  };

  const copyAllPasses = async () => {
    try {
      await navigator.clipboard?.writeText(buildAllPassesText());
      onNotify?.('All vehicle gate-passes copied to clipboard!');
    } catch {
      onNotify?.('Unable to copy automatically. Use WhatsApp or Print below.');
    }
  };

  const printGatePass = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Event Logistics & Fleet</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Vehicles, Loading Transit & Fleet Dispatch</h2>
          <p className="text-xs text-[#64748B]">
            Manage Tata Ace container vans, heavy deg haulers, drivers, venue delivery permits & diesel consumption.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Vehicle</span>
          </button>
          <button
            type="button"
            onClick={() => setShowGatePassModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#5B21B6] border border-purple-200 text-xs font-bold transition cursor-pointer"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Dispatch Gate-Pass</span>
          </button>
        </div>
      </div>

      {/* Fleet Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-x-auto">
        <PaginatedTable
          defaultPageSize={5}
          filterOptions={['Loading at Kitchen', 'In Transit to Venue', 'At Function Venue', 'Returned to Depot']}
          filterPlaceholder="Filter vehicles, drivers, events..."
          className="w-full text-left border-collapse min-w-[1050px]"
        >
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-[#E2E8F0]">
              <th className="py-3 px-4">Vehicle</th>
              <th className="py-3 px-4">Assigned Event</th>
              <th className="py-3 px-4">Driver &amp; Phone</th>
              <th className="py-3 px-4">Departure</th>
              <th className="py-3 px-4">Diesel</th>
              <th className="py-3 px-4">Items / Load</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {vehicles.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-gray-500">
                  No vehicles in the fleet yet.
                </td>
              </tr>
            ) : (
              vehicles.map((v) => (
                <tr key={v.id} className="hover:bg-purple-50/30 transition align-top">
                  <td className="py-3.5 px-4 min-w-[200px]">
                    <span className="text-[11px] font-extrabold text-[#5B21B6] whitespace-nowrap inline-block">{v.vehicleNumber}</span>
                    <p className="font-bold text-[#1E1B4B] mt-0.5">{v.model}</p>
                  </td>
                  <td className="py-3.5 px-4 min-w-[200px] text-[#475569] font-medium">
                    {v.assignedEvent}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-[#1E1B4B]">{v.driverName}</p>
                    <a href={`tel:${v.driverPhone}`} className="font-mono text-[11px] text-[#5B21B6] hover:underline whitespace-nowrap">
                      {v.driverPhone}
                    </a>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap font-bold text-[#5B21B6]">
                    {v.departureTime}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap font-bold text-amber-600">
                    {v.dieselFilledLiters} Liters
                  </td>
                  <td className="py-3.5 px-4 max-w-[180px] text-[#475569]">
                    {v.loadSummary || '—'}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                      v.status === 'At Function Venue' ? 'bg-emerald-100 text-emerald-800' :
                      v.status === 'In Transit to Venue' ? 'bg-blue-100 text-blue-800' :
                      v.status === 'Returned to Depot' ? 'bg-gray-100 text-gray-700' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => sendDriverWhatsApp(v)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                        title="Send Gate-Pass on WhatsApp"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>Pass</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(v)}
                        className="p-1.5 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#5B21B6] text-xs font-bold transition cursor-pointer"
                        title="Edit Vehicle"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(v.id)}
                        className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition cursor-pointer"
                        title="Delete Vehicle"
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

      {/* Add / Edit Vehicle Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <form onSubmit={handleFormSubmit} className="bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {modalMode === 'add' ? 'Add Delivery Vehicle' : `Edit: ${editingVeh?.vehicleNumber}`}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Vehicle Plate No</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TS 09 UA 4421"
                    value={formData.vehicleNumber}
                    onChange={e => setFormData({ ...formData, vehicleNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Vehicle Model</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tata Ace Gold"
                    value={formData.model}
                    onChange={e => setFormData({ ...formData, model: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Driver Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Raju Yadav"
                    value={formData.driverName}
                    onChange={e => setFormData({ ...formData, driverName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Driver Phone</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    placeholder="10-digit mobile number"
                    value={formData.driverPhone}
                    onChange={e => setFormData({ ...formData, driverPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Assigned Event</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Srikanth Wedding (N Convention)"
                  value={formData.assignedEvent}
                  onChange={e => setFormData({ ...formData, assignedEvent: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Departure Time</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 10:30 AM"
                    value={formData.departureTime}
                    onChange={e => setFormData({ ...formData, departureTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Diesel (Liters)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.dieselFilledLiters}
                    onChange={e => setFormData({ ...formData, dieselFilledLiters: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Current Status</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as VehicleItem['status'] })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                >
                  <option value="Loading at Kitchen">Loading at Kitchen</option>
                  <option value="In Transit to Venue">In Transit to Venue</option>
                  <option value="At Function Venue">At Function Venue</option>
                  <option value="Returned to Depot">Returned to Depot</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Items / Load (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 18 Hot-Boxes, 6 Brass Degs"
                  value={formData.loadSummary || ''}
                  onChange={e => setFormData({ ...formData, loadSummary: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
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
                className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{modalMode === 'add' ? 'Save Vehicle' : 'Update Vehicle'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Venue Loading Gate-Pass Modal */}
      {showGatePassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Venue Loading Gate-Pass</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Send individual WhatsApp passes to drivers, share the full list, copy, or print.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGatePassModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {vehicles.length === 0 ? (
                <p className="text-xs text-gray-500 text-center py-6">
                  No vehicles in the fleet yet. Add a vehicle first to generate a gate-pass.
                </p>
              ) : (
                vehicles.map((v) => (
                  <div
                    key={v.id}
                    className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/70 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[#5B21B6]">{v.vehicleNumber}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-[#5B21B6]">
                        {v.departureTime}
                      </span>
                    </div>
                    <p className="font-bold text-gray-900">{v.model}</p>
                    <p className="text-gray-600">Event: {v.assignedEvent}</p>
                    {v.loadSummary && <p className="text-gray-600">Load: {v.loadSummary}</p>}
                    <div className="pt-2 border-t border-gray-200 flex items-center justify-between gap-2">
                      <span className="text-gray-700 font-medium">
                        {v.driverName} ({v.driverPhone})
                      </span>
                      <button
                        type="button"
                        onClick={() => sendDriverWhatsApp(v)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition cursor-pointer shrink-0"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>Send Driver</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={copyAllPasses}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy All</span>
              </button>
              <button
                type="button"
                onClick={printGatePass}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-xl text-xs font-bold text-[#5B21B6] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Pass</span>
              </button>
              <button
                type="button"
                onClick={shareAllWhatsApp}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share All on WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-extrabold text-base text-gray-900">Confirm Deletion</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this vehicle from the fleet?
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
                Delete Vehicle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
