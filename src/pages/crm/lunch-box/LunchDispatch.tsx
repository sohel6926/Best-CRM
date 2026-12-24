import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Truck, CheckCircle2, Clock, MapPin, Phone, 
  Share2, Printer, Search, ShieldCheck, AlertCircle, Package, Plus, Edit3, Trash2, X
} from 'lucide-react';

interface CorridorDispatch {
  id: string;
  corridorName: string;
  keyTechHubs: string;
  totalBoxes: number;
  vegBoxes: number;
  nonVegBoxes: number;
  dietBoxes: number;
  assignedRider: string;
  riderPhone: string;
  vehicleNumber: string;
  bagCount: number;
  departureTime: string;
  targetDropDeadline: string;
  status: 'Packing' | 'Bags Sealed' | 'In Transit' | 'Delivered';
  sealVerified: boolean;
}

const INITIAL_CORRIDORS: CorridorDispatch[] = [
  {
    id: 'COR-01',
    corridorName: 'Corridor 1: Hitec City & Mindspace',
    keyTechHubs: 'Mindspace IT Park, Cyber Towers, Raheja Nexus, Knowledge City',
    totalBoxes: 94,
    vegBoxes: 60,
    nonVegBoxes: 18,
    dietBoxes: 16,
    assignedRider: 'Suresh Kumar',
    riderPhone: '+91 98480 88211',
    vehicleNumber: 'Hero Electric Nyx (TS 09 EQ 4012)',
    bagCount: 5,
    departureTime: '11:15 AM',
    targetDropDeadline: '12:30 PM',
    status: 'In Transit',
    sealVerified: true,
  },
  {
    id: 'COR-02',
    corridorName: 'Corridor 2: Financial District & Gachibowli',
    keyTechHubs: 'WaveRock, Q-City, DLF Cyber City, Kapil Towers, Amazon Campus',
    totalBoxes: 82,
    vegBoxes: 54,
    nonVegBoxes: 16,
    dietBoxes: 12,
    assignedRider: 'Syed Imran',
    riderPhone: '+91 99891 44220',
    vehicleNumber: 'Bajaj Maxima Cargo (TS 07 UA 9182)',
    bagCount: 4,
    departureTime: '11:20 AM',
    targetDropDeadline: '12:35 PM',
    status: 'Bags Sealed',
    sealVerified: true,
  },
  {
    id: 'COR-03',
    corridorName: 'Corridor 3: Madhapur Metro & Inorbit Stretch',
    keyTechHubs: 'Durgam Cheruvu Metro, Kavuri Hills, Meenakshi Tech Park',
    totalBoxes: 52,
    vegBoxes: 36,
    nonVegBoxes: 10,
    dietBoxes: 6,
    assignedRider: 'Naresh Varma',
    riderPhone: '+91 97003 55119',
    vehicleNumber: 'TVS King Deluxe (TS 10 UB 3109)',
    bagCount: 3,
    departureTime: '11:30 AM',
    targetDropDeadline: '12:45 PM',
    status: 'Packing',
    sealVerified: false,
  },
  {
    id: 'COR-04',
    corridorName: 'Corridor 4: Kondapur & Kothaguda Tech Hubs',
    keyTechHubs: 'Google Kondapur, Sarath City Capital Mall Hub, My Home Bhooja',
    totalBoxes: 36,
    vegBoxes: 25,
    nonVegBoxes: 6,
    dietBoxes: 5,
    assignedRider: 'Chander Rao',
    riderPhone: '+91 98492 77410',
    vehicleNumber: 'Honda Activa 125 (TS 08 EX 8821)',
    bagCount: 2,
    departureTime: '11:35 AM',
    targetDropDeadline: '12:50 PM',
    status: 'Packing',
    sealVerified: false,
  },
];

export const LunchDispatch: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [corridors, setCorridors] = useSyncedCrmState<CorridorDispatch>('lunch-box-crm', 'dispatch', INITIAL_CORRIDORS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCorridor, setEditingCorridor] = useState<CorridorDispatch | null>(null);
  const [deleteCorridorId, setDeleteCorridorId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<CorridorDispatch>>({
    corridorName: '',
    keyTechHubs: '',
    totalBoxes: 40,
    vegBoxes: 25,
    nonVegBoxes: 10,
    dietBoxes: 5,
    assignedRider: 'Suresh Kumar',
    riderPhone: '+91 98000 00000',
    vehicleNumber: 'Hero Electric (TS 09 EQ 1111)',
    bagCount: 2,
    departureTime: '11:30 AM',
    targetDropDeadline: '12:45 PM',
    status: 'Packing',
    sealVerified: false,
  });

  const toggleSeal = (id: string) => {
    setCorridors(prev => prev.map(c => {
      if (c.id === id) {
        const next = !c.sealVerified;
        onNotify?.(next ? `Insulated bags barcode tamper-seal verified for ${c.corridorName}!` : `Tamper seal cleared.`);
        return { ...c, sealVerified: next };
      }
      return c;
    }));
  };

  const updateStatus = (id: string, status: CorridorDispatch['status']) => {
    setCorridors(prev => prev.map(c => {
      if (c.id === id) {
        onNotify?.(`${c.corridorName} status changed to ${status}!`);
        return { ...c, status };
      }
      return c;
    }));
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.corridorName) return;
    const item: CorridorDispatch = {
      id: `COR-0${corridors.length + 1}`,
      corridorName: formData.corridorName || '',
      keyTechHubs: formData.keyTechHubs || '',
      totalBoxes: Number(formData.totalBoxes) || 40,
      vegBoxes: Number(formData.vegBoxes) || 25,
      nonVegBoxes: Number(formData.nonVegBoxes) || 10,
      dietBoxes: Number(formData.dietBoxes) || 5,
      assignedRider: formData.assignedRider || 'Suresh Kumar',
      riderPhone: formData.riderPhone || '+91 98000 00000',
      vehicleNumber: formData.vehicleNumber || 'Van 1',
      bagCount: Number(formData.bagCount) || 2,
      departureTime: formData.departureTime || '11:30 AM',
      targetDropDeadline: formData.targetDropDeadline || '12:45 PM',
      status: formData.status as any || 'Packing',
      sealVerified: Boolean(formData.sealVerified),
    };
    setCorridors([...corridors, item]);
    setShowAddModal(false);
    onNotify?.(`Dispatch corridor ${item.corridorName} created!`);
    setFormData({
      corridorName: '',
      keyTechHubs: '',
      totalBoxes: 40,
      vegBoxes: 25,
      nonVegBoxes: 10,
      dietBoxes: 5,
      assignedRider: 'Suresh Kumar',
      riderPhone: '+91 98000 00000',
      vehicleNumber: 'Hero Electric (TS 09 EQ 1111)',
      bagCount: 2,
      departureTime: '11:30 AM',
      targetDropDeadline: '12:45 PM',
      status: 'Packing',
      sealVerified: false,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCorridor) return;
    setCorridors(corridors.map(c => c.id === editingCorridor.id ? editingCorridor : c));
    onNotify?.(`Corridor ${editingCorridor.corridorName} updated!`);
    setEditingCorridor(null);
  };

  const handleDelete = () => {
    if (!deleteCorridorId) return;
    setCorridors(corridors.filter(c => c.id !== deleteCorridorId));
    onNotify?.(`Corridor ${deleteCorridorId} removed!`);
    setDeleteCorridorId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#1E1B4B] to-[#5B21B6] rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Truck className="w-3.5 h-3.5 text-amber-400" />
            Midday Hot Delivery Grid (11:00 AM - 01:00 PM)
          </div>
          <h1 className="text-2xl font-black">Dispatch & Tech Park Corridors</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Insulated carrier bag counts, rider mobile dispatch links, vehicle runs and corridor drop gates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Corridor Route
          </button>
          <button
            type="button"
            onClick={() => { window.print(); onNotify?.("All driver dispatch route sheets printed!"); }}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs flex items-center gap-2 transition"
          >
            <Printer className="w-4 h-4" />
            Print Sheets
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Corridor Boxes</span>
          <p className="text-2xl font-black text-gray-900 mt-1">
            {corridors.reduce((acc, c) => acc + c.totalBoxes, 0)} Boxes
          </p>
          <span className="text-[10px] text-purple-600 font-semibold">{corridors.length} Delivery corridors</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Insulated Hot Bags</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {corridors.reduce((acc, c) => acc + c.bagCount, 0)} Bags
          </p>
          <span className="text-[10px] text-emerald-600 font-semibold">Thermal retention guaranteed</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">Vehicles & Riders</span>
          <p className="text-2xl font-black text-blue-600 mt-1">{corridors.length} Drivers</p>
          <span className="text-[10px] text-blue-600 font-semibold">WhatsApp live route link</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-purple-100 shadow-2xs">
          <span className="text-[11px] font-bold text-purple-600 uppercase">Departure Lock</span>
          <p className="text-2xl font-black text-purple-700 mt-1">11:15 AM</p>
          <span className="text-[10px] text-purple-700 font-semibold">100% on-time guarantee</span>
        </div>
      </div>

      {/* Corridors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {corridors.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-mono font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                  {c.id} • {c.departureTime} departure
                </span>
                <h3 className="font-extrabold text-base text-gray-900 mt-1">{c.corridorName}</h3>
                <p className="text-xs text-gray-500 font-medium mt-0.5">{c.keyTechHubs}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  c.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                  c.status === 'In Transit' ? 'bg-blue-100 text-blue-800' :
                  c.status === 'Bags Sealed' ? 'bg-purple-100 text-purple-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {c.status}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingCorridor(c)}
                  className="p-1 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                  title="Edit Corridor"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteCorridorId(c.id)}
                  className="p-1 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Delete Corridor"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-gray-500 block text-[11px]">Rider:</span>
                <span className="font-bold text-gray-800">{c.assignedRider}</span>
              </div>
              <div>
                <span className="text-gray-500 block text-[11px]">Phone:</span>
                <span className="font-semibold text-gray-700">{c.riderPhone}</span>
              </div>
              <div>
                <span className="text-gray-500 block text-[11px]">Vehicle:</span>
                <span className="font-semibold text-gray-700">{c.vehicleNumber}</span>
              </div>
              <div>
                <span className="text-gray-500 block text-[11px]">Target Drop:</span>
                <span className="font-bold text-purple-700">{c.targetDropDeadline}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-extrabold text-gray-900">{c.totalBoxes} Total Dabbas</span>
              <span className="text-gray-500 font-medium">({c.vegBoxes} Veg • {c.nonVegBoxes} Non-Veg • {c.dietBoxes} Diet)</span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => toggleSeal(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  c.sealVerified 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {c.sealVerified ? 'Seal Barcode Verified' : 'Verify Bag Seal'}
              </button>

              <div className="flex items-center gap-1">
                {(['Packing', 'Bags Sealed', 'In Transit', 'Delivered'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => updateStatus(c.id, st)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                      c.status === st 
                        ? 'bg-[#5B21B6] text-white' 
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
              <h3 className="font-black text-lg text-gray-900">Add Dispatch Route</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Corridor Name</label>
                <input
                  type="text"
                  required
                  value={formData.corridorName}
                  onChange={(e) => setFormData({ ...formData, corridorName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Corridor 5: Kokapet & Gandipet"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Key Tech Hubs</label>
                <input
                  type="text"
                  required
                  value={formData.keyTechHubs}
                  onChange={(e) => setFormData({ ...formData, keyTechHubs: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. GAR Infobahn, One West"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rider Name</label>
                  <input
                    type="text"
                    required
                    value={formData.assignedRider}
                    onChange={(e) => setFormData({ ...formData, assignedRider: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rider Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.riderPhone}
                    onChange={(e) => setFormData({ ...formData, riderPhone: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Total Boxes</label>
                  <input
                    type="number"
                    required
                    value={formData.totalBoxes}
                    onChange={(e) => setFormData({ ...formData, totalBoxes: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Departure</label>
                  <input
                    type="text"
                    required
                    value={formData.departureTime}
                    onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Drop</label>
                  <input
                    type="text"
                    required
                    value={formData.targetDropDeadline}
                    onChange={(e) => setFormData({ ...formData, targetDropDeadline: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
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
                  Save Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingCorridor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Route ({editingCorridor.id})</h3>
              <button onClick={() => setEditingCorridor(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Corridor Name</label>
                <input
                  type="text"
                  required
                  value={editingCorridor.corridorName}
                  onChange={(e) => setEditingCorridor({ ...editingCorridor, corridorName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Key Tech Hubs</label>
                <input
                  type="text"
                  required
                  value={editingCorridor.keyTechHubs}
                  onChange={(e) => setEditingCorridor({ ...editingCorridor, keyTechHubs: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rider</label>
                  <input
                    type="text"
                    required
                    value={editingCorridor.assignedRider}
                    onChange={(e) => setEditingCorridor({ ...editingCorridor, assignedRider: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={editingCorridor.riderPhone}
                    onChange={(e) => setEditingCorridor({ ...editingCorridor, riderPhone: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Total Boxes</label>
                  <input
                    type="number"
                    required
                    value={editingCorridor.totalBoxes}
                    onChange={(e) => setEditingCorridor({ ...editingCorridor, totalBoxes: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Departure</label>
                  <input
                    type="text"
                    required
                    value={editingCorridor.departureTime}
                    onChange={(e) => setEditingCorridor({ ...editingCorridor, departureTime: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Drop</label>
                  <input
                    type="text"
                    required
                    value={editingCorridor.targetDropDeadline}
                    onChange={(e) => setEditingCorridor({ ...editingCorridor, targetDropDeadline: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingCorridor(null)}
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
      {deleteCorridorId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Remove Corridor</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove corridor <span className="font-bold text-gray-900">{deleteCorridorId}</span>?
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteCorridorId(null)}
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
