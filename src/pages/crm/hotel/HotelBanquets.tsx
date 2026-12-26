import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Building2, Calendar, Users, Clock, CheckCircle2, 
  DollarSign, Plus, Printer, Share2, Sparkles, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface BanquetBooking {
  id: string;
  hallName: 'Grand Kohinoor Ballroom' | 'Chanakya Boardroom' | 'Rooftop Starlight Lawn';
  eventTitle: string;
  clientName: string;
  phone: string;
  date: string;
  slot: 'Morning (09:00 AM - 01:00 PM)' | 'Evening (06:00 PM - 11:30 PM)' | 'Full Day';
  guestCount: number;
  totalDealAmount: number;
  advanceDeposit: number;
  cateringMenu: string;
  status: 'Confirmed' | 'Proposal Sent';
}

export const HotelBanquets: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBooking, setEditingBooking] = useState<BanquetBooking | null>(null);
  const [deleteBookingId, setDeleteBookingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<BanquetBooking>>({
    hallName: 'Grand Kohinoor Ballroom',
    eventTitle: '',
    clientName: '',
    phone: '',
    date: '10 Dec 2026',
    slot: 'Evening (06:00 PM - 11:30 PM)',
    guestCount: 150,
    totalDealAmount: 120000,
    advanceDeposit: 40000,
    cateringMenu: 'Standard Buffet Dinner',
    status: 'Confirmed'
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.eventTitle || !formData.clientName) return;
    const newB: BanquetBooking = {
      id: `bnq-${Date.now()}`,
      hallName: (formData.hallName as any) || 'Grand Kohinoor Ballroom',
      eventTitle: formData.eventTitle,
      clientName: formData.clientName,
      phone: formData.phone || '+91 90000 00000',
      date: formData.date || '10 Dec 2026',
      slot: (formData.slot as any) || 'Evening (06:00 PM - 11:30 PM)',
      guestCount: Number(formData.guestCount) || 100,
      totalDealAmount: Number(formData.totalDealAmount) || 100000,
      advanceDeposit: Number(formData.advanceDeposit) || 30000,
      cateringMenu: formData.cateringMenu || 'Buffet Dinner',
      status: (formData.status as any) || 'Confirmed'
    };
    setBookings([newB, ...bookings]);
    setShowAddModal(false);
    onNotify?.("Banquet hall booking confirmed!");
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;
    setBookings(prev => prev.map(b => b.id === editingBooking.id ? editingBooking : b));
    setEditingBooking(null);
    onNotify?.("Banquet booking updated!");
  };

  const handleDelete = () => {
    if (!deleteBookingId) return;
    setBookings(prev => prev.filter(b => b.id !== deleteBookingId));
    setDeleteBookingId(null);
    onNotify?.("Banquet booking removed!");
  };

  const [bookings, setBookings] = useSyncedCrmState<BanquetBooking>('hotel-crm', 'banquets', [
    {
      id: 'bnq-1',
      hallName: 'Grand Kohinoor Ballroom',
      eventTitle: 'Dr. Agarwal Annual Medical Colloquium',
      clientName: 'Dr. Ramesh Agarwal',
      phone: '+91 98210 99812',
      date: '02 Dec 2026',
      slot: 'Full Day',
      guestCount: 250,
      totalDealAmount: 185000,
      advanceDeposit: 60000,
      cateringMenu: 'Executive Buffet + Hi-Tea with Live Counters',
      status: 'Confirmed'
    },
    {
      id: 'bnq-2',
      hallName: 'Chanakya Boardroom',
      eventTitle: 'Q3 Board of Directors Strategy Session',
      clientName: 'Sun Pharma Regional Head',
      phone: '+91 99100 44312',
      date: '28 Nov 2026',
      slot: 'Morning (09:00 AM - 01:00 PM)',
      guestCount: 24,
      totalDealAmount: 35000,
      advanceDeposit: 15000,
      cateringMenu: 'High Tea, Continental Canapes & Working Lunch',
      status: 'Confirmed'
    },
    {
      id: 'bnq-3',
      hallName: 'Rooftop Starlight Lawn',
      eventTitle: 'Singhania Golden Anniversary Sangeet',
      clientName: 'Kavita Singhania',
      phone: '+91 97112 00418',
      date: '05 Dec 2026',
      slot: 'Evening (06:00 PM - 11:30 PM)',
      guestCount: 300,
      totalDealAmount: 240000,
      advanceDeposit: 100000,
      cateringMenu: 'Royal Mughlai Buffet + Live Mocktail Station',
      status: 'Confirmed'
    }
  ]);

  const totalBanquetRevenue = bookings.reduce((sum, b) => sum + b.totalDealAmount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Banquet Halls, Boardrooms & Lawn Booking (MICE)</h2>
            <p className="text-sm text-gray-500">Corporate conferences, wedding sangeets, boardroom audio/video setups & gala buffets</p>
          </div>
        </div>

        <button 
          onClick={() => onNotify?.("Banquet Hall Contract Generator opened")}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-sm"
        >
          + Book Banquet Hall
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Banquet Confirmed Revenue</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">₹{totalBanquetRevenue.toLocaleString()}</div>
          <div className="text-[11px] text-purple-600 mt-0.5 font-medium">{bookings.length} MICE contracts locked</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Total Advances Handed Over</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">
            ₹{bookings.reduce((sum, b) => sum + b.advanceDeposit, 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">Safe in corporate bank ledger</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Available Banquet Venues</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">3 Venues</div>
          <div className="text-[11px] text-gray-500 mt-0.5">Ballroom (400p), Boardroom (30p), Lawn (500p)</div>
        </div>
      </div>

      {/* Banquets Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-purple-50/70 text-purple-900 font-semibold border-b border-purple-100">
              <tr>
                <th className="py-3 px-4">Hall & Event Title</th>
                <th className="py-3 px-4">Date & Time Slot</th>
                <th className="py-3 px-4">Client Contact</th>
                <th className="py-3 px-4 text-center">Guests</th>
                <th className="py-3 px-4">Catering Arrangement</th>
                <th className="py-3 px-4 text-right">Contract Value</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {bookings.map(b => (
                <tr key={b.id} className="hover:bg-purple-50/30 transition-all">
                  <td className="py-3.5 px-4 font-bold text-gray-900">
                    <div>{b.eventTitle}</div>
                    <span className="px-2 py-0.5 bg-purple-50 text-purple-800 rounded text-[10px] font-semibold border border-purple-100">
                      {b.hallName}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-600">
                    <div className="font-bold text-purple-950">{b.date}</div>
                    <div className="text-[10px] text-gray-400">{b.slot}</div>
                  </td>
                  <td className="py-3.5 px-4 text-gray-700">
                    <div>{b.clientName}</div>
                    <div className="text-[10px] text-gray-400 font-mono">{b.phone}</div>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-gray-900">{b.guestCount} pax</td>
                  <td className="py-3.5 px-4 text-gray-600 text-[11px] max-w-xs">{b.cateringMenu}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-purple-950 text-sm">
                    ₹{b.totalDealAmount.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button 
                        onClick={() => { window.print(); onNotify?.(`Printed Banquet Event Order (BEO) for ${b.eventTitle}`); }}
                        className="text-[#5B21B6] hover:underline font-bold text-xs"
                      >
                        BEO
                      </button>
                      <button 
                        onClick={() => setEditingBooking(b)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="Edit Booking"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => setDeleteBookingId(b.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                        title="Delete Booking"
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

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Book Royal Banquet Hall</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Event Title</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.eventTitle || ''} onChange={e => setFormData({ ...formData, eventTitle: e.target.value })} placeholder="e.g. Wedding Reception" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Hall Selection</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.hallName || 'Grand Kohinoor Ballroom'} onChange={e => setFormData({ ...formData, hallName: e.target.value as any })}>
                    <option value="Grand Kohinoor Ballroom">Grand Kohinoor Ballroom</option>
                    <option value="Chanakya Boardroom">Chanakya Boardroom</option>
                    <option value="Rooftop Starlight Lawn">Rooftop Starlight Lawn</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Time Slot</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.slot || 'Evening (06:00 PM - 11:30 PM)'} onChange={e => setFormData({ ...formData, slot: e.target.value as any })}>
                    <option value="Morning (09:00 AM - 01:00 PM)">Morning</option>
                    <option value="Evening (06:00 PM - 11:30 PM)">Evening</option>
                    <option value="Full Day">Full Day</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Client Name</label>
                  <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.clientName || ''} onChange={e => setFormData({ ...formData, clientName: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Phone</label>
                  <input type="tel" inputMode="numeric" maxLength={10} className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit mobile number" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Event Date</label>
                  <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.date || ''} onChange={e => setFormData({ ...formData, date: e.target.value })} placeholder="e.g. 15 Dec 2026" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Guest Count (Pax)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.guestCount || 100} onChange={e => setFormData({ ...formData, guestCount: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Total Value (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.totalDealAmount || 100000} onChange={e => setFormData({ ...formData, totalDealAmount: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Advance Paid (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.advanceDeposit || 30000} onChange={e => setFormData({ ...formData, advanceDeposit: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Catering Arrangement</label>
                <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.cateringMenu || ''} onChange={e => setFormData({ ...formData, cateringMenu: e.target.value })} placeholder="Buffet menu notes..." />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Edit Banquet Booking</h3>
              <button onClick={() => setEditingBooking(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Event Title</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingBooking.eventTitle} onChange={e => setEditingBooking({ ...editingBooking, eventTitle: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Client Name</label>
                  <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingBooking.clientName} onChange={e => setEditingBooking({ ...editingBooking, clientName: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Guests</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingBooking.guestCount} onChange={e => setEditingBooking({ ...editingBooking, guestCount: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Total Contract (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingBooking.totalDealAmount} onChange={e => setEditingBooking({ ...editingBooking, totalDealAmount: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Advance Paid (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingBooking.advanceDeposit} onChange={e => setEditingBooking({ ...editingBooking, advanceDeposit: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Catering Menu</label>
                <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingBooking.cateringMenu} onChange={e => setEditingBooking({ ...editingBooking, cateringMenu: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingBooking(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteBookingId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Cancel Banquet Booking?</h3>
            <p className="text-xs text-gray-500 mt-1">This hall slot will be released back to the calendar.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteBookingId(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Cancel Booking</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};