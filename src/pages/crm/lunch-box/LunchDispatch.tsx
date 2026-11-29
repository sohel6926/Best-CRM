import React, { useState } from 'react';
import { 
  Truck, CheckCircle2, Clock, MapPin, Phone, 
  Share2, Printer, Search, ShieldCheck, AlertCircle, Package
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
    keyTechHubs: 'WaveRock, Kapil Towers, Amazon BLR-12, Microsoft Campus',
    totalBoxes: 82,
    vegBoxes: 50,
    nonVegBoxes: 20,
    dietBoxes: 12,
    assignedRider: 'Md. Imran',
    riderPhone: '+91 97001 55662',
    vehicleNumber: 'Bajaj Pulsar 150 (TS 07 HD 2234)',
    bagCount: 4,
    departureTime: '11:20 AM',
    targetDropDeadline: '12:35 PM',
    status: 'In Transit',
    sealVerified: true,
  },
  {
    id: 'COR-03',
    corridorName: 'Corridor 3: Madhapur & Jubilee Enclave',
    keyTechHubs: 'Inorbit Mall Area, Kavuri Hills, Durgam Cheruvu Startups',
    totalBoxes: 52,
    vegBoxes: 32,
    nonVegBoxes: 8,
    dietBoxes: 12,
    assignedRider: 'Naveen Goud',
    riderPhone: '+91 99882 44321',
    vehicleNumber: 'Honda Activa 6G (TS 10 EX 9912)',
    bagCount: 3,
    departureTime: '11:30 AM',
    targetDropDeadline: '12:45 PM',
    status: 'Bags Sealed',
    sealVerified: true,
  },
  {
    id: 'COR-04',
    corridorName: 'Corridor 4: Begumpet & Somajiguda',
    keyTechHubs: 'Prajay Corporate, Mayflower Building, Raj Bhavan Road',
    totalBoxes: 36,
    vegBoxes: 22,
    nonVegBoxes: 6,
    dietBoxes: 8,
    assignedRider: 'Pradeep Chary',
    riderPhone: '+91 94401 77123',
    vehicleNumber: 'TVS XL 100 HD (TS 08 EN 6654)',
    bagCount: 2,
    departureTime: '11:30 AM',
    targetDropDeadline: '12:45 PM',
    status: 'Packing',
    sealVerified: false,
  },
];

export const LunchDispatch: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [corridors, setCorridors] = useState<CorridorDispatch[]>(INITIAL_CORRIDORS);

  const toggleSeal = (id: string) => {
    setCorridors(prev => prev.map(c => {
      if (c.id === id) {
        const next = !c.sealVerified;
        onNotify?.(next ? `Quality and tamper seal verified for ${c.corridorName}!` : `Seal unverified.`);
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

  const sendWhatsAppRunsheet = (c: CorridorDispatch) => {
    const text = `🛵 *LUNCH BOX DISPATCH RUNSHEET*\n\n*Corridor:* ${c.corridorName}\n*Key Hubs:* ${c.keyTechHubs}\n*Rider:* ${c.assignedRider} (${c.riderPhone})\n*Vehicle:* ${c.vehicleNumber}\n*Total Lunch Boxes:* ${c.totalBoxes} (Veg: ${c.vegBoxes}, Non-Veg: ${c.nonVegBoxes}, Diet: ${c.dietBoxes})\n*Delivery Bags:* ${c.bagCount} Insulated Bags\n*Dep:* ${c.departureTime} | *Deadline:* ${c.targetDropDeadline}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    onNotify?.(`Runsheet sent to ${c.assignedRider} via WhatsApp!`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Truck className="w-3.5 h-3.5 text-amber-400" />
            Dispatch & Delivery Runsheets
          </div>
          <h1 className="text-2xl font-black">Packing & Dispatch</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Tray sealing line, bag allocation per IT corridor, rider runsheets, and delivery deadline tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNotify?.("All daily rider corridor gate passes printed!")}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
        >
          <Printer className="w-4 h-4" />
          Print Rider Passes
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Trays Dispatched</span>
          <p className="text-2xl font-black text-gray-900 mt-1">264 Boxes</p>
          <span className="text-[10px] text-purple-600 font-semibold">4 Corridors Active</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">On Road (In Transit)</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {corridors.filter(c => c.status === 'In Transit').reduce((acc, c) => acc + c.totalBoxes, 0)} Boxes
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Reaching before 12:45 PM</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">In Bagging Area</span>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {corridors.filter(c => c.status === 'Packing' || c.status === 'Bags Sealed').reduce((acc, c) => acc + c.totalBoxes, 0)} Boxes
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Insulated thermal bags</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">Delivery Punctuality</span>
          <p className="text-2xl font-black text-blue-600 mt-1">99.4%</p>
          <span className="text-[10px] text-gray-500 font-medium">Guaranteed before lunch</span>
        </div>
      </div>

      {/* Corridors List */}
      <div className="space-y-4">
        {corridors.map(c => (
          <div
            key={c.id}
            className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs hover:border-purple-200 transition"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-purple-100 text-purple-800">
                    {c.id}
                  </span>
                  <span className="text-xs font-bold text-gray-500">{c.bagCount} Insulated Bags</span>
                </div>
                <h3 className="text-base font-black text-gray-900">{c.corridorName}</h3>
                <div className="flex items-center gap-1 text-xs text-gray-600">
                  <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span>{c.keyTechHubs}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="p-2.5 bg-gray-50 rounded-xl text-xs space-y-1">
                  <div className="font-bold text-gray-800 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-purple-700" />
                    <span>{c.assignedRider}</span>
                  </div>
                  <div className="text-[11px] text-gray-500 flex items-center gap-2">
                    <span>{c.vehicleNumber}</span>
                    <a href={`tel:${c.riderPhone}`} className="text-purple-700 font-bold hover:underline">
                      Call
                    </a>
                  </div>
                </div>

                <div className="p-2.5 bg-purple-50/50 rounded-xl text-xs space-y-1">
                  <div className="text-[11px] text-gray-500">Departure & Drop:</div>
                  <div className="font-black text-purple-900 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-purple-600" />
                    {c.departureTime} → Drop {c.targetDropDeadline}
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSeal(c.id)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 transition cursor-pointer ${
                        c.sealVerified
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      <ShieldCheck className="w-3 h-3" />
                      {c.sealVerified ? 'Seals QA OK' : 'Check Bag Seals'}
                    </button>

                    <select
                      value={c.status}
                      onChange={e => updateStatus(c.id, e.target.value as CorridorDispatch['status'])}
                      className="px-2.5 py-1 rounded-xl text-xs font-bold border border-gray-200 bg-white"
                    >
                      <option value="Packing">Packing</option>
                      <option value="Bags Sealed">Bags Sealed</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => sendWhatsAppRunsheet(c)}
                    className="w-full px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-2xs"
                  >
                    <Share2 className="w-3 h-3" />
                    WhatsApp Runsheet
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between text-xs text-gray-600 gap-2">
              <div className="flex items-center gap-3">
                <span className="font-extrabold text-gray-900">Total: {c.totalBoxes} Trays</span>
                <span className="text-emerald-700 font-semibold">Veg: {c.vegBoxes}</span>
                <span className="text-red-700 font-semibold">Non-Veg: {c.nonVegBoxes}</span>
                <span className="text-purple-700 font-semibold">Diet: {c.dietBoxes}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
