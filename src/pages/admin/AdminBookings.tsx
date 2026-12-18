import React, { useState } from 'react';
import { 
  Calendar, Search, Filter, Download, Plus, 
  MapPin, Clock, Users, ArrowRight, DollarSign, CheckCircle2, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../components/PaginatedTable';

interface UnifiedBooking {
  id: string;
  industry: 'Catering' | 'Hotel & Resort' | 'Hostel & PG' | 'Lunch Boxes';
  clientOrGuest: string;
  phone: string;
  venueOrRoom: string;
  eventOrStayDate: string;
  headcountOrUnits: string;
  contractValue: number;
  advanceReceived: number;
  status: 'Confirmed' | 'In Progress' | 'Upcoming' | 'Completed';
}

export const AdminBookings: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [industryFilter, setIndustryFilter] = useState('ALL');
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [bookings, setBookings] = useState<UnifiedBooking[]>([
    {
      id: 'BK-CAT-01',
      industry: 'Catering',
      clientOrGuest: 'Srikanth & Deepthi Grand Wedding',
      phone: '+91 98490 22334',
      venueOrRoom: 'N Convention, Madhapur, Hyderabad',
      eventOrStayDate: '2026-12-04 (08:45 AM)',
      headcountOrUnits: '1,600 Plates',
      contractValue: 880000,
      advanceReceived: 440000,
      status: 'Confirmed'
    },
    {
      id: 'BK-HTL-02',
      industry: 'Hotel & Resort',
      clientOrGuest: 'Singhania Family (Executive Suite 402)',
      phone: '+91 98200 11223',
      venueOrRoom: 'Grand Horizon Resort, Gandipet',
      eventOrStayDate: '2026-11-29 - 2026-12-02',
      headcountOrUnits: '3 Nights (Suite)',
      contractValue: 18500,
      advanceReceived: 18500,
      status: 'Confirmed'
    },
    {
      id: 'BK-LNC-03',
      industry: 'Lunch Boxes',
      clientOrGuest: 'Mindspace IT Tech Park Corridors',
      phone: '+91 98881 44556',
      venueOrRoom: 'Building 12 & 14, Madhapur',
      eventOrStayDate: '2026-11-01 - Ongoing',
      headcountOrUnits: '120 Dabbas / Day',
      contractValue: 288000,
      advanceReceived: 288000,
      status: 'In Progress'
    },
    {
      id: 'BK-HST-04',
      industry: 'Hostel & PG',
      clientOrGuest: 'Venkata Lakshmi Deluxe Block A Room 204',
      phone: '+91 97001 88992',
      venueOrRoom: '2-Sharing AC Room, KPHB',
      eventOrStayDate: '2026-11-15 - 2027-05-15',
      headcountOrUnits: '2 Students',
      contractValue: 96000,
      advanceReceived: 32000,
      status: 'Confirmed'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBooking, setEditingBooking] = useState<UnifiedBooking | null>(null);
  const [deleteBookingId, setDeleteBookingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<UnifiedBooking, 'id'>>({
    industry: 'Catering',
    clientOrGuest: '',
    phone: '+91 ',
    venueOrRoom: '',
    eventOrStayDate: '',
    headcountOrUnits: '',
    contractValue: 50000,
    advanceReceived: 25000,
    status: 'Confirmed'
  });

  const handleOpenAdd = () => {
    setFormData({
      industry: 'Catering',
      clientOrGuest: '',
      phone: '+91 ',
      venueOrRoom: '',
      eventOrStayDate: '2026-12-10',
      headcountOrUnits: '500 Plates',
      contractValue: 150000,
      advanceReceived: 50000,
      status: 'Confirmed'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (b: UnifiedBooking) => {
    setEditingBooking(b);
    setFormData({
      industry: b.industry,
      clientOrGuest: b.clientOrGuest,
      phone: b.phone,
      venueOrRoom: b.venueOrRoom,
      eventOrStayDate: b.eventOrStayDate,
      headcountOrUnits: b.headcountOrUnits,
      contractValue: b.contractValue,
      advanceReceived: b.advanceReceived,
      status: b.status
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientOrGuest.trim()) return;
    const newB: UnifiedBooking = {
      id: `BK-${formData.industry.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-3)}`,
      ...formData,
      contractValue: Number(formData.contractValue),
      advanceReceived: Number(formData.advanceReceived)
    };
    setBookings([newB, ...bookings]);
    setShowAddModal(false);
    notify(`New booking created for ${newB.clientOrGuest}`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking || !formData.clientOrGuest.trim()) return;
    setBookings(bookings.map(b => b.id === editingBooking.id ? {
      ...b,
      ...formData,
      contractValue: Number(formData.contractValue),
      advanceReceived: Number(formData.advanceReceived)
    } : b));
    setEditingBooking(null);
    notify(`Booking #${editingBooking.id} updated successfully`);
  };

  const handleDelete = () => {
    if (!deleteBookingId) return;
    const b = bookings.find(x => x.id === deleteBookingId);
    setBookings(bookings.filter(x => x.id !== deleteBookingId));
    setDeleteBookingId(null);
    notify(`Booking ${b?.id || deleteBookingId} removed.`);
  };

  const filtered = bookings.filter(b => {
    const matchesSearch = b.clientOrGuest.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.venueOrRoom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesIndustry = industryFilter === 'ALL' || b.industry === industryFilter;
    return matchesSearch && matchesIndustry;
  });

  return (
    <div className="space-y-6">
      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl shadow-xs flex items-center justify-between animate-in fade-in">
          <span>{notification}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Calendar className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Master Booking Calendar & Industry Events</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Real-time pipeline across catering banquets, hotel room reservations, and hostel mess subscriptions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Booking</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search booking ID, client or venue..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Catering', 'Hotel & Resort', 'Hostel & PG', 'Lunch Boxes'].map(ind => (
            <button
              key={ind}
              type="button"
              onClick={() => setIndustryFilter(ind)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                industryFilter === ind 
                  ? 'bg-[#5B21B6] text-white shadow-xs' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Booking ID & Client</th>
                <th className="px-4 py-3">Industry Vertical</th>
                <th className="px-4 py-3">Venue / Location</th>
                <th className="px-4 py-3">Schedule / Units</th>
                <th className="px-4 py-3">Contract Value</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(b => (
                <tr key={b.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <span className="font-mono text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                      {b.id}
                    </span>
                    <div className="font-extrabold text-[#1E1B4B] mt-1">{b.clientOrGuest}</div>
                    <div className="text-[11px] text-gray-400">{b.phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-800 font-bold rounded-lg text-[11px]">
                      {b.industry}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700 font-medium">
                    {b.venueOrRoom}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-900">{b.eventOrStayDate}</div>
                    <div className="text-[11px] text-gray-500">{b.headcountOrUnits}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-gray-900">₹{b.contractValue.toLocaleString('en-IN')}</div>
                    <div className="text-[11px] text-emerald-600 font-semibold">Adv: ₹{b.advanceReceived.toLocaleString('en-IN')}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      b.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                      b.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(b)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                      title="Edit Booking"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteBookingId(b.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete Booking"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </PaginatedTable>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {(showAddModal || editingBooking) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingBooking ? 'Edit Booking' : 'New Unified Booking'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingBooking(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingBooking ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Industry Vertical</label>
                <select
                  value={formData.industry}
                  onChange={e => setFormData({ ...formData, industry: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="Catering">Catering</option>
                  <option value="Hotel & Resort">Hotel & Resort</option>
                  <option value="Hostel & PG">Hostel & PG</option>
                  <option value="Lunch Boxes">Lunch Boxes</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700">Client / Guest Name</label>
                <input
                  type="text"
                  required
                  value={formData.clientOrGuest}
                  onChange={e => setFormData({ ...formData, clientOrGuest: e.target.value })}
                  placeholder="e.g. Srikanth & Deepthi Wedding"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Venue / Location</label>
                  <input
                    type="text"
                    required
                    value={formData.venueOrRoom}
                    onChange={e => setFormData({ ...formData, venueOrRoom: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Event Date / Duration</label>
                  <input
                    type="text"
                    required
                    value={formData.eventOrStayDate}
                    onChange={e => setFormData({ ...formData, eventOrStayDate: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Headcount / Units</label>
                  <input
                    type="text"
                    required
                    value={formData.headcountOrUnits}
                    onChange={e => setFormData({ ...formData, headcountOrUnits: e.target.value })}
                    placeholder="e.g. 1,600 Plates"
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Contract Value (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.contractValue}
                    onChange={e => setFormData({ ...formData, contractValue: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Advance Received (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.advanceReceived}
                    onChange={e => setFormData({ ...formData, advanceReceived: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Status</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingBooking(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteBookingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Booking</h3>
            <p className="text-gray-600">Remove booking <span className="font-bold text-gray-900">{bookings.find(b => b.id === deleteBookingId)?.clientOrGuest}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteBookingId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-xl font-bold"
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
