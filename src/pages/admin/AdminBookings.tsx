import React, { useState } from 'react';
import { 
  Calendar, Search, Filter, Download, Plus, 
  MapPin, Clock, Users, ArrowRight, DollarSign, CheckCircle2
} from 'lucide-react';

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

  const bookings: UnifiedBooking[] = [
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
      eventOrStayDate: 'Daily Recurring (12:30 PM)',
      headcountOrUnits: '264 Boxes / Day',
      contractValue: 312000,
      advanceReceived: 312000,
      status: 'In Progress'
    },
    {
      id: 'BK-HST-04',
      industry: 'Hostel & PG',
      clientOrGuest: 'Room 101 - Bed A (Rohan Sharma)',
      phone: '+91 94140 12891',
      venueOrRoom: 'Elite Luxury Mens PG, Gachibowli',
      eventOrStayDate: 'Monthly Tenancy',
      headcountOrUnits: '1 Bed (2-Sharing AC)',
      contractValue: 8500,
      advanceReceived: 15000,
      status: 'Confirmed'
    },
    {
      id: 'BK-CAT-05',
      industry: 'Catering',
      clientOrGuest: 'Dr. Rahul & Sneha Sangeet Night',
      phone: '+91 97001 88992',
      venueOrRoom: 'Fort Grand Shamshabad',
      eventOrStayDate: '2026-12-08 (07:00 PM)',
      headcountOrUnits: '800 Plates',
      contractValue: 480000,
      advanceReceived: 200000,
      status: 'Confirmed'
    }
  ];

  const filtered = bookings.filter(b => {
    const matchesSearch = b.clientOrGuest.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          b.venueOrRoom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesInd = industryFilter === 'ALL' || b.industry === industryFilter;
    return matchesSearch && matchesInd;
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl shadow-xs flex items-center justify-between animate-in fade-in">
          <span>{notification}</span>
        </div>
      )}

      {/* Module Title Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Calendar className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Central Bookings & Reservations Board</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Master multi-industry event calendar: Wedding catering contracts, hotel stays, hostel check-ins, and tiffin supply.
          </p>
        </div>

        <button
          type="button"
          onClick={() => notify('Exported master multi-industry bookings manifest to CSV!')}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Download className="w-4 h-4" />
          <span>Export Master Schedule</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Total Booked Volume</span>
          <div className="text-xl font-extrabold text-[#1E1B4B] mt-1">
            ₹{bookings.reduce((sum, b) => sum + b.contractValue, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">Pipeline Revenue</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Advance Escrow Collected</span>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">
            ₹{bookings.reduce((sum, b) => sum + b.advanceReceived, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">58% Secured Upfront</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Upcoming Wedding Plates</span>
          <div className="text-xl font-extrabold text-[#5B21B6] mt-1">2,400 Plates</div>
          <span className="text-[11px] text-gray-400">Peak Muhurtham Week</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Daily Lunch Corridors</span>
          <div className="text-xl font-extrabold text-gray-900 mt-1">264 Boxes / Day</div>
          <span className="text-[11px] text-emerald-700 font-bold">4 IT Tech Corridors</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search booking client, venue or ID..."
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

      {/* Master Bookings Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Booking Ref</th>
                <th className="px-4 py-3">Industry Vertical</th>
                <th className="px-4 py-3">Client / Guest Profile</th>
                <th className="px-4 py-3">Venue / Facility Location</th>
                <th className="px-4 py-3">Event / Stay Date</th>
                <th className="px-4 py-3">Contract Value</th>
                <th className="px-4 py-3">Advance Paid</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(b => (
                <tr key={b.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-[#5B21B6]">{b.id}</div>
                    <div className="text-[10px] text-gray-400 font-semibold">{b.headcountOrUnits}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-purple-900 bg-purple-50 px-2 py-0.5 rounded-md">
                      {b.industry}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-[#1E1B4B]">{b.clientOrGuest}</div>
                    <div className="text-[11px] text-gray-400">{b.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 max-w-xs truncate">
                    {b.venueOrRoom}
                  </td>
                  <td className="px-4 py-3 font-bold text-gray-900">
                    {b.eventOrStayDate}
                  </td>
                  <td className="px-4 py-3 font-extrabold text-gray-900">
                    ₹{b.contractValue.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 font-bold text-emerald-700">
                    ₹{b.advanceReceived.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => notify(`Opening detailed booking folio and dispatch run for ${b.id}`)}
                      className="text-xs font-bold text-[#5B21B6] hover:underline cursor-pointer"
                    >
                      View Folio
                    </button>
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
