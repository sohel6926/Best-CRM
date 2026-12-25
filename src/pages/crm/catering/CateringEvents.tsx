import { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  AlertCircle,
  Plus,
  Phone,
  Eye,
  FileText,
  X,
  Filter,
  Edit3,
  Trash2,
} from 'lucide-react';
import { WhatsAppIcon } from '../../../components/WhatsAppIcon';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';

export interface CateringEvent {
  id: string;
  eventName: string;
  eventType: 'Wedding' | 'Reception' | 'Sangeet' | 'Birthday' | 'Corporate' | 'Housewarming';
  clientName: string;
  phone: string;
  eventDate: string;
  venue: string;
  meals: { mealName: string; time: string; plates: number; plateRate: number }[];
  totalPlates: number;
  totalBudget: number;
  advancePaid: number;
  status: 'Inquiry' | 'Tasting' | 'Confirmed' | 'Cooking' | 'Completed';
  muhurthamTime?: string;
  notes: string;
}

const INITIAL_EVENTS: CateringEvent[] = [
  {
    id: 'CAT-2026-01',
    eventName: 'Srikanth & Deepthi Grand Wedding',
    eventType: 'Wedding',
    clientName: 'M. Varma & Family',
    phone: '+91 98490 22334',
    eventDate: '2026-03-04',
    muhurthamTime: '08:45 AM (Dhanur Lagnam)',
    venue: 'N Convention, Madhapur, Hyderabad',
    meals: [
      { mealName: 'Muhurtham Breakfast', time: '07:30 AM', plates: 400, plateRate: 250 },
      { mealName: 'Traditional Grand Lunch', time: '12:30 PM', plates: 1200, plateRate: 650 },
    ],
    totalPlates: 1600,
    totalBudget: 880000,
    advancePaid: 350000,
    status: 'Confirmed',
    notes: 'Pure vegetarian South Indian feast on traditional banana leaves. Special Mysore Pak counter.',
  },
  {
    id: 'CAT-2026-02',
    eventName: 'Dr. Rahul & Sneha Sangeet Night',
    eventType: 'Sangeet',
    clientName: 'Dr. K. S. Rao',
    phone: '+91 97001 88992',
    eventDate: '2026-03-08',
    venue: 'Fort Grand, Shamshabad',
    meals: [
      { mealName: 'Cocktail & Hi-Tea', time: '05:30 PM', plates: 300, plateRate: 350 },
      { mealName: 'Dinner & Live Chaat Buffet', time: '08:30 PM', plates: 500, plateRate: 750 },
    ],
    totalPlates: 800,
    totalBudget: 480000,
    advancePaid: 200000,
    status: 'Cooking',
    notes: 'Live Pasta counter + Dosa cart + Jalebi live station required.',
  },
  {
    id: 'CAT-2026-03',
    eventName: 'Tech Mahindra Annual Leadership Summit',
    eventType: 'Corporate',
    clientName: 'Anil Gupta (Admin VP)',
    phone: '+91 99887 11223',
    eventDate: '2026-03-12',
    venue: 'HICC Novotel Hall 2, Hitec City',
    meals: [
      { mealName: 'Executive Lunch Buffet', time: '01:00 PM', plates: 350, plateRate: 550 },
      { mealName: 'Evening High Tea', time: '04:30 PM', plates: 350, plateRate: 180 },
    ],
    totalPlates: 700,
    totalBudget: 255500,
    advancePaid: 100000,
    status: 'Confirmed',
    notes: 'Corporate PO received. GST tax invoice with corporate PAN required.',
  },
  {
    id: 'CAT-2026-04',
    eventName: 'Aarav 1st Birthday & Cradle Ceremony',
    eventType: 'Birthday',
    clientName: 'Suresh & Preeti',
    phone: '+91 96111 44556',
    eventDate: '2026-03-15',
    venue: 'Radisson Blu, Banjara Hills',
    meals: [
      { mealName: 'Dinner Buffet', time: '07:30 PM', plates: 250, plateRate: 600 },
    ],
    totalPlates: 250,
    totalBudget: 150000,
    advancePaid: 50000,
    status: 'Tasting',
    notes: 'Chocolate fountain + Live cotton candy + Kids mini burger counter.',
  },
];

export function CateringEvents({ onNotify }: { onNotify: (msg: string) => void }) {
  const [events, setEvents] = useSyncedCrmState<CateringEvent>(
    'catering-crm',
    'events',
    INITIAL_EVENTS
  );

  const [filterType, setFilterType] = useState<string>('All');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CateringEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<CateringEvent | null>(null);

  // New Event Form
  const [name, setName] = useState('');
  const [type, setType] = useState<CateringEvent['eventType']>('Wedding');
  const [client, setClient] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('2026-03-20');
  const [venue, setVenue] = useState('');
  const [plates, setPlates] = useState<number>(500);
  const [rate, setRate] = useState<number>(600);
  const [budget, setBudget] = useState<number>(300000);
  const [advance, setAdvance] = useState<number>(75000);
  const [status, setStatus] = useState<CateringEvent['status']>('Confirmed');
  const [muhurtham, setMuhurtham] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = events.filter((e) => filterType === 'All' || e.eventType === filterType);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !client) return;
    const totalBudgetVal = Number(budget) || Number(plates) * Number(rate);
    const newEv: CateringEvent = {
      id: `CAT-2026-0${events.length + 1}`,
      eventName: name,
      eventType: type,
      clientName: client,
      phone: phone || '+91 98000 00000',
      eventDate: date,
      venue: venue || 'Client Residence / Banquet',
      meals: [{ mealName: 'Main Meal', time: muhurtham || '12:30 PM', plates: Number(plates), plateRate: Number(rate) }],
      totalPlates: Number(plates),
      totalBudget: totalBudgetVal,
      advancePaid: Number(advance) || 0,
      status,
      muhurthamTime: muhurtham,
      notes,
    };
    setEvents([newEv, ...events]);
    setAddModalOpen(false);
    onNotify(`Created new catering contract for ${name}!`);
    setName('');
    setClient('');
    setPhone('');
    setVenue('');
    setMuhurtham('');
    setNotes('');
  };

  const handleUpdateStatus = (id: string, status: CateringEvent['status']) => {
    setEvents(events.map((ev) => (ev.id === id ? { ...ev, status } : ev)));
    if (selectedEvent?.id === id) {
      setSelectedEvent((prev) => (prev ? { ...prev, status } : null));
    }
    onNotify(`Event status changed to ${status}!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    setEvents(events.map((ev) => (ev.id === editingEvent.id ? editingEvent : ev)));
    if (selectedEvent?.id === editingEvent.id) {
      setSelectedEvent(editingEvent);
    }
    onNotify(`Saved updates for ${editingEvent.eventName}!`);
    setEditingEvent(null);
  };

  const handleDelete = (id: string, eventName: string) => {
    if (window.confirm(`Delete contract "${eventName}"?`)) {
      setEvents(events.filter((ev) => ev.id !== id));
      if (selectedEvent?.id === id) setSelectedEvent(null);
      onNotify(`Deleted contract #${id}`);
    }
  };

  return (
    <div className="space-y-5">
      {/* Action Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1E1B4B]">Event Bookings & Schedule</h2>
          <p className="text-xs text-[#64748B]">Manage client bookings, guest plates, meal timings, and venue details.</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Type Filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs text-[#1E1B4B]"
          >
            <option value="All">All Event Types</option>
            <option value="Wedding">Weddings</option>
            <option value="Reception">Receptions</option>
            <option value="Sangeet">Sangeet Nights</option>
            <option value="Corporate">Corporate Summits</option>
            <option value="Birthday">Birthdays & Anniversaries</option>
          </select>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4C1D95] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Book New Event</span>
          </button>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[1050px]">
          <thead>
            <tr className="bg-[#FAF8FF] text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-gray-200">
              <th className="py-3 px-4">Event &amp; Type</th>
              <th className="py-3 px-4">Date &amp; Muhurtham</th>
              <th className="py-3 px-4">Venue</th>
              <th className="py-3 px-4">Client &amp; Phone</th>
              <th className="py-3 px-4">Guests &amp; Budget</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-500">
                  No events match your search or filter.
                </td>
              </tr>
            ) : (
              filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#FAF8FF]/60 transition align-top">
                  <td className="py-3.5 px-4 max-w-[230px]">
                    <span className="inline-block rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                      {ev.eventType} • {/^c[a-z0-9]{20,}$/i.test(ev.id) ? `#${ev.id.slice(-4).toUpperCase()}` : ev.id}
                    </span>
                    <p className="mt-1 font-bold text-[#1E1B4B] break-words">{ev.eventName}</p>
                    {ev.notes && <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{ev.notes}</p>}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-[#1E1B4B]">{ev.eventDate}</p>
                    {ev.muhurthamTime && (
                      <p className="text-[10px] text-[#7C3AED] font-semibold mt-0.5">{ev.muhurthamTime}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 max-w-[200px]">
                    <p className="text-[#475569] flex items-start gap-1">
                      <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
                      <span className="break-words">{ev.venue}</span>
                    </p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-[#1E1B4B]">{ev.clientName}</p>
                    <a href={`tel:${ev.phone}`} className="text-[11px] text-[#5B21B6] font-mono hover:underline">
                      {ev.phone}
                    </a>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-extrabold text-[#5B21B6] tabular-nums">
                      {ev.totalPlates.toLocaleString('en-IN')} Plates ({ev.meals.length} Meals)
                    </p>
                    <p className="font-bold text-[#1E1B4B] tabular-nums">
                      ₹{ev.totalBudget.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-green-700 font-semibold">
                      Advance: ₹{ev.advancePaid.toLocaleString('en-IN')}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <select
                      value={ev.status}
                      onChange={(e) => handleUpdateStatus(ev.id, e.target.value as any)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase border cursor-pointer focus:outline-none ${
                        ev.status === 'Confirmed'
                          ? 'bg-green-50 text-green-800 border-green-200'
                          : ev.status === 'Cooking'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : ev.status === 'Completed'
                          ? 'bg-purple-50 text-purple-800 border-purple-200'
                          : 'bg-blue-50 text-blue-800 border-blue-200'
                      }`}
                    >
                      <option value="Inquiry">● Inquiry</option>
                      <option value="Tasting">● Tasting</option>
                      <option value="Confirmed">● Confirmed</option>
                      <option value="Cooking">● Cooking</option>
                      <option value="Completed">● Completed</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <a
                        href={`https://wa.me/${ev.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition-all"
                        title="WhatsApp"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#5B21B6] hover:bg-[#4C1D95] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingEvent({ ...ev })}
                        className="p-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#5B21B6] border border-purple-200 transition cursor-pointer"
                        title="Edit Contract"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev.id, ev.eventName)}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </PaginatedTable>
      </div>

      {/* Event Details Drawer */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b pb-3">
              <div>
                <span className="text-xs font-bold text-[#5B21B6]">{selectedEvent.id}</span>
                <h3 className="text-lg font-bold text-[#1E1B4B]">{selectedEvent.eventName}</h3>
                <p className="text-xs text-gray-500">{selectedEvent.venue}</p>
              </div>
              <button type="button" onClick={() => setSelectedEvent(null)} className="text-gray-400">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-gray-50 border space-y-1">
                <span className="font-bold text-gray-700">Scheduled Meal Sessions:</span>
                {selectedEvent.meals.map((m, idx) => (
                  <div key={idx} className="flex justify-between py-1 border-b last:border-0">
                    <span className="font-semibold">{m.mealName} ({m.time})</span>
                    <span className="tabular-nums font-bold text-[#5B21B6]">{m.plates} Plates @ ₹{m.plateRate} = ₹{(m.plates * m.plateRate).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE9FE] space-y-1">
                <span className="font-bold text-[#1E1B4B]">Special Food Notes & Instructions:</span>
                <p className="text-gray-600">{selectedEvent.notes}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2.5 pt-3 border-t border-gray-100 text-xs">
              <span className="text-gray-500 font-medium">Client Contact: <strong className="text-gray-800">{selectedEvent.phone}</strong></span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingEvent({ ...selectedEvent });
                    setSelectedEvent(null);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-purple-50 text-[#5B21B6] border border-purple-200 font-bold hover:bg-purple-100 cursor-pointer flex items-center gap-1"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit Contract</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="px-4 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Event Modal */}
      {editingEvent && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs">
          <form onSubmit={handleSaveEdit} className="my-auto w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <span className="text-[10px] font-bold text-[#5B21B6] uppercase">Edit Contract #{editingEvent.id}</span>
                <h3 className="text-base font-bold text-[#1E1B4B]">Edit Catering Event Details</h3>
              </div>
              <button type="button" onClick={() => setEditingEvent(null)} className="text-gray-400">✕</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold text-gray-700">Event Name / Occasion</label>
                <input
                  type="text"
                  required
                  value={editingEvent.eventName}
                  onChange={(e) => setEditingEvent({ ...editingEvent, eventName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Event Type</label>
                <select
                  value={editingEvent.eventType}
                  onChange={(e) => setEditingEvent({ ...editingEvent, eventType: e.target.value as any })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                >
                  <option value="Wedding">Wedding</option>
                  <option value="Reception">Reception</option>
                  <option value="Sangeet">Sangeet</option>
                  <option value="Corporate">Corporate</option>
                  <option value="Birthday">Birthday</option>
                  <option value="Housewarming">Housewarming</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-gray-700">Status</label>
                <select
                  value={editingEvent.status}
                  onChange={(e) => setEditingEvent({ ...editingEvent, status: e.target.value as any })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                >
                  <option value="Inquiry">Inquiry</option>
                  <option value="Tasting">Tasting</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cooking">Cooking</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-gray-700">Client / Family Name</label>
                <input
                  type="text"
                  required
                  value={editingEvent.clientName}
                  onChange={(e) => setEditingEvent({ ...editingEvent, clientName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Phone</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  placeholder="10-digit mobile number"
                  value={editingEvent.phone}
                  onChange={(e) => setEditingEvent({ ...editingEvent, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Event Date</label>
                <input
                  type="date"
                  required
                  value={editingEvent.eventDate}
                  onChange={(e) => setEditingEvent({ ...editingEvent, eventDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Muhurtham / Time</label>
                <input
                  type="text"
                  value={editingEvent.muhurthamTime || ''}
                  onChange={(e) => setEditingEvent({ ...editingEvent, muhurthamTime: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-gray-700">Venue / Location</label>
                <input
                  type="text"
                  required
                  value={editingEvent.venue}
                  onChange={(e) => setEditingEvent({ ...editingEvent, venue: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Total Plates</label>
                <input
                  type="number"
                  required
                  value={editingEvent.totalPlates}
                  onChange={(e) => {
                    const p = Number(e.target.value);
                    const avgRate = editingEvent.totalPlates > 0 ? editingEvent.totalBudget / editingEvent.totalPlates : 500;
                    setEditingEvent({ ...editingEvent, totalPlates: p, totalBudget: Math.round(p * avgRate) });
                  }}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Total Contract Budget (₹)</label>
                <input
                  type="number"
                  required
                  value={editingEvent.totalBudget}
                  onChange={(e) => setEditingEvent({ ...editingEvent, totalBudget: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Advance Paid (₹)</label>
                <input
                  type="number"
                  value={editingEvent.advancePaid}
                  onChange={(e) => setEditingEvent({ ...editingEvent, advancePaid: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-gray-700">Special Notes & Menu Instructions</label>
                <textarea
                  rows={2}
                  value={editingEvent.notes}
                  onChange={(e) => setEditingEvent({ ...editingEvent, notes: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-xs font-bold text-white shadow-xs"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Book Event Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs">
          <form onSubmit={handleCreate} className="my-auto w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <span className="text-[10px] font-bold text-[#5B21B6] uppercase">New Contract</span>
                <h3 className="text-base font-bold text-[#1E1B4B]">Book Catering Event</h3>
              </div>
              <button type="button" onClick={() => setAddModalOpen(false)} className="text-gray-400">✕</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold text-gray-700">Event / Occasion Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh & Sneha Reception"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Event Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                >
                  <option value="Wedding">Wedding</option>
                  <option value="Reception">Reception</option>
                  <option value="Sangeet">Sangeet</option>
                  <option value="Corporate">Corporate</option>
                  <option value="Birthday">Birthday</option>
                  <option value="Housewarming">Housewarming</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-gray-700">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                >
                  <option value="Inquiry">Inquiry</option>
                  <option value="Tasting">Tasting</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cooking">Cooking</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-gray-700">Client / Family Name</label>
                <input
                  type="text"
                  required
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Phone</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Event Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Muhurtham / Time</label>
                <input
                  type="text"
                  placeholder="e.g. 08:45 AM (Dhanur Lagnam)"
                  value={muhurtham}
                  onChange={(e) => setMuhurtham(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-gray-700">Venue / Location</label>
                <input
                  type="text"
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Total Plates</label>
                <input
                  type="number"
                  required
                  value={plates}
                  onChange={(e) => {
                    const p = Number(e.target.value);
                    setPlates(p);
                    setBudget(Math.round(p * rate));
                  }}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Rate per Plate (₹)</label>
                <input
                  type="number"
                  required
                  value={rate}
                  onChange={(e) => {
                    const r = Number(e.target.value);
                    setRate(r);
                    setBudget(Math.round(plates * r));
                  }}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Total Contract Budget (₹)</label>
                <input
                  type="number"
                  required
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700">Advance Paid (₹)</label>
                <input
                  type="number"
                  value={advance}
                  onChange={(e) => setAdvance(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-gray-700">Special Notes & Menu Instructions</label>
                <textarea
                  rows={2}
                  placeholder="Dietary notes, live counters, serving instructions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 p-2.5 text-xs text-[#1E1B4B]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-xs font-bold text-white shadow-xs"
              >
                Save & Confirm Contract
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
