import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  AlertCircle, CheckCircle2, Clock, Search, 
  Plus, User, Phone, Eye, ShieldAlert, Sparkles, Building2, Edit3, Trash2, X
} from 'lucide-react';

interface HotelGuestTicket {
  id: string;
  roomNumber: string;
  guestName: string;
  category: 'Air Conditioning' | 'Plumbing / Geyser' | 'Housekeeping Amenities' | 'Dining / Room Service' | 'Keycard & Locks';
  issueDetails: string;
  urgency: 'Immediate (15m)' | 'Standard (30m)' | 'Low';
  status: 'Open' | 'Staff Dispatched' | 'Resolved' | 'Closed';
  assignedStaff: string;
  loggedTime: string;
  resolutionTime: string;
}

const INITIAL_HOTEL_TICKETS: HotelGuestTicket[] = [
  {
    id: 'HTKT-101',
    roomNumber: 'Room 304 (Executive Suite)',
    guestName: 'K. Rajasekhar (Business Guest)',
    category: 'Air Conditioning',
    issueDetails: 'Split AC display flashing E4 error code and cooling insufficient.',
    urgency: 'Immediate (15m)',
    status: 'Staff Dispatched',
    assignedStaff: 'Duty Electrician (Vamshi)',
    loggedTime: '02:15 PM',
    resolutionTime: 'In Progress',
  },
  {
    id: 'HTKT-102',
    roomNumber: 'Room 212 (Deluxe Double)',
    guestName: 'Dr. Sudheer & Family',
    category: 'Housekeeping Amenities',
    issueDetails: 'Requested 2 extra dental kits and dental slippers.',
    urgency: 'Standard (30m)',
    status: 'Resolved',
    assignedStaff: 'Housekeeper Sunitha',
    loggedTime: '01:30 PM',
    resolutionTime: '01:42 PM (12 mins)',
  },
  {
    id: 'HTKT-103',
    roomNumber: 'Room 408 (Presidential Suite)',
    guestName: 'Ambassador S. Mehta',
    category: 'Dining / Room Service',
    issueDetails: 'Special diet herbal green tea delayed by 20 minutes from main kitchen.',
    urgency: 'Immediate (15m)',
    status: 'Resolved',
    assignedStaff: 'F&B Captain Naresh',
    loggedTime: '11:45 AM',
    resolutionTime: '11:58 AM (13 mins)',
  },
  {
    id: 'HTKT-104',
    roomNumber: 'Room 105 (Standard Twin)',
    guestName: 'Anil Kumar (Corporate Delegate)',
    category: 'Keycard & Locks',
    issueDetails: 'RFID keycard reader LED blinking red; card needs re-encoding.',
    urgency: 'Immediate (15m)',
    status: 'Resolved',
    assignedStaff: 'Front Desk Associate Priya',
    loggedTime: '10:10 AM',
    resolutionTime: '10:15 AM (5 mins)',
  },
];

export const HotelComplaints: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [tickets, setTickets] = useSyncedCrmState<HotelGuestTicket>('hotel-crm', 'complaints', INITIAL_HOTEL_TICKETS);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTicket, setEditingTicket] = useState<HotelGuestTicket | null>(null);
  const [deleteTicketId, setDeleteTicketId] = useState<string | null>(null);

  const handleUpdateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;
    setTickets(prev => prev.map(t => t.id === editingTicket.id ? editingTicket : t));
    setEditingTicket(null);
    onNotify?.("Service ticket updated successfully!");
  };

  const handleDeleteTicket = () => {
    if (!deleteTicketId) return;
    setTickets(prev => prev.filter(t => t.id !== deleteTicketId));
    setDeleteTicketId(null);
    onNotify?.("Service ticket removed!");
  };

  const [newTicket, setNewTicket] = useState({
    roomNumber: '',
    guestName: '',
    category: 'Air Conditioning' as HotelGuestTicket['category'],
    urgency: 'Immediate (15m)' as HotelGuestTicket['urgency'],
    issueDetails: '',
    assignedStaff: 'Duty Maintenance Staff',
  });

  const updateStatus = (id: string, status: HotelGuestTicket['status']) => {
    setTickets(prev => prev.map(t => {
      if (t.id === id) {
        onNotify?.(`Ticket for ${t.roomNumber} updated to ${status}!`);
        return { 
          ...t, 
          status, 
          resolutionTime: status === 'Resolved' || status === 'Closed' ? 'Resolved Just Now' : t.resolutionTime 
        };
      }
      return t;
    }));
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicket.roomNumber.trim()) return;

    const tkt: HotelGuestTicket = {
      id: `HTKT-${Date.now()}`,
      roomNumber: newTicket.roomNumber,
      guestName: newTicket.guestName || 'In-House Guest',
      category: newTicket.category,
      issueDetails: newTicket.issueDetails || 'Guest called reception.',
      urgency: newTicket.urgency,
      status: 'Staff Dispatched',
      assignedStaff: newTicket.assignedStaff,
      loggedTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      resolutionTime: 'In Progress',
    };

    setTickets(prev => [tkt, ...prev]);
    setShowAddModal(false);
    onNotify?.(`Guest service ticket logged for ${tkt.roomNumber}!`);
  };

  const filteredTickets = tickets.filter(t => {
    const matchCat = filterCategory === 'All' || t.category === filterCategory;
    const matchSearch = t.roomNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        t.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        t.issueDetails.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            Front Desk & Concierge Service Desk
          </div>
          <h1 className="text-2xl font-black">Guest Complaints & Requests</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Real-time in-room guest tickets, HVAC & plumbing dispatches, SLA timers, and resolution tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Log In-Room Request
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Tickets Today</span>
          <p className="text-2xl font-black text-gray-900 mt-1">{tickets.length}</p>
          <span className="text-[10px] text-purple-600 font-semibold">100% SLA Compliance</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-red-100 shadow-2xs">
          <span className="text-[11px] font-bold text-red-600 uppercase">Active / Dispatched</span>
          <p className="text-2xl font-black text-red-600 mt-1">
            {tickets.filter(t => t.status === 'Open' || t.status === 'Staff Dispatched').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Attending right now</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Resolved In Room</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Guest acknowledged</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-2xs">
          <span className="text-[11px] font-bold text-blue-600 uppercase">Average Resolution</span>
          <p className="text-2xl font-black text-blue-600 mt-1">11 Mins</p>
          <span className="text-[10px] text-gray-500 font-medium">Target: &lt; 20 Mins</span>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {['All', 'Air Conditioning', 'Plumbing / Geyser', 'Housekeeping Amenities', 'Dining / Room Service', 'Keycard & Locks'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                filterCategory === cat
                  ? 'bg-purple-900 text-white shadow-2xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search room or guest name..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
          />
        </div>
      </div>

      {/* Tickets Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-gray-200">
              <th className="py-3 px-4">Room &amp; Guest</th>
              <th className="py-3 px-4">Category &amp; Issue</th>
              <th className="py-3 px-4">Duty Staff &amp; SLA</th>
              <th className="py-3 px-4">Urgency &amp; Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filteredTickets.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-500">
                  No tickets match your filter.
                </td>
              </tr>
            ) : (
              filteredTickets.map(tkt => (
                <tr key={tkt.id} className="hover:bg-purple-50/30 transition align-top">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-purple-100 text-purple-800">
                      {tkt.roomNumber}
                    </span>
                    <p className="font-extrabold text-gray-900 mt-1">{tkt.guestName}</p>
                    <p className="text-[11px] text-gray-400">Logged: {tkt.loggedTime}</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[280px]">
                    <span className="inline-block px-2 py-0.5 bg-gray-100 rounded-md text-[10px] font-bold text-gray-600 mb-1">
                      {tkt.category}
                    </span>
                    <p className="text-gray-800 font-semibold leading-relaxed">"{tkt.issueDetails}"</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-gray-900">{tkt.assignedStaff}</p>
                    <p className="text-[11px] font-semibold text-emerald-700 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-600" />
                      {tkt.resolutionTime}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap space-y-1.5">
                    <div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        tkt.urgency.includes('Immediate')
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {tkt.urgency}
                      </span>
                    </div>
                    <select
                      value={tkt.status}
                      onChange={e => updateStatus(tkt.id, e.target.value as HotelGuestTicket['status'])}
                      className="px-2 py-1 rounded-lg text-[11px] font-bold border border-gray-200 bg-white cursor-pointer"
                    >
                      <option value="Open">Open</option>
                      <option value="Staff Dispatched">Staff Dispatched</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingTicket(tkt)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-100 cursor-pointer"
                        title="Edit Ticket"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTicketId(tkt.id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg border border-red-100 cursor-pointer"
                        title="Delete Ticket"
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

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreateTicket} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Log Room Service Request</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Room Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Room 304"
                    value={newTicket.roomNumber}
                    onChange={e => setNewTicket({ ...newTicket, roomNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Guest Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Mr. Rajasekhar"
                    value={newTicket.guestName}
                    onChange={e => setNewTicket({ ...newTicket, guestName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Issue Category</label>
                  <select
                    value={newTicket.category}
                    onChange={e => setNewTicket({ ...newTicket, category: e.target.value as HotelGuestTicket['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Air Conditioning">Air Conditioning</option>
                    <option value="Plumbing / Geyser">Plumbing / Geyser</option>
                    <option value="Housekeeping Amenities">Housekeeping Amenities</option>
                    <option value="Dining / Room Service">Dining / Room Service</option>
                    <option value="Keycard & Locks">Keycard & Locks</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Priority SLA</label>
                  <select
                    value={newTicket.urgency}
                    onChange={e => setNewTicket({ ...newTicket, urgency: e.target.value as HotelGuestTicket['urgency'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Immediate (15m)">Immediate (15m)</option>
                    <option value="Standard (30m)">Standard (30m)</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Request Details</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Explain guest statement and equipment..."
                  value={newTicket.issueDetails}
                  onChange={e => setNewTicket({ ...newTicket, issueDetails: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Dispatch Staff</label>
                <input
                  type="text"
                  placeholder="e.g. Electrician Vamshi"
                  value={newTicket.assignedStaff}
                  onChange={e => setNewTicket({ ...newTicket, assignedStaff: e.target.value })}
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
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Dispatch Staff
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Ticket Modal */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdateTicket} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Edit Service Request</h3>
              <button type="button" onClick={() => setEditingTicket(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Room Number</label>
                  <input required className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTicket.roomNumber} onChange={e => setEditingTicket({ ...editingTicket, roomNumber: e.target.value })} />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Guest Name</label>
                  <input className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTicket.guestName} onChange={e => setEditingTicket({ ...editingTicket, guestName: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTicket.category} onChange={e => setEditingTicket({ ...editingTicket, category: e.target.value as any })}>
                    <option value="Housekeeping">Housekeeping</option>
                    <option value="HVAC / Cooling">HVAC / Cooling</option>
                    <option value="Plumbing & Hot Water">Plumbing & Hot Water</option>
                    <option value="Dining & Room Service">Dining & Room Service</option>
                    <option value="Keycard & Access">Keycard & Access</option>
                    <option value="Noise & Ambience">Noise & Ambience</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Urgency</label>
                  <select className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTicket.urgency} onChange={e => setEditingTicket({ ...editingTicket, urgency: e.target.value as any })}>
                    <option value="Immediate (15m SLA)">Immediate (15m SLA)</option>
                    <option value="High (30m SLA)">High (30m SLA)</option>
                    <option value="Normal (60m SLA)">Normal (60m SLA)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Assigned Staff</label>
                <input className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTicket.assignedStaff} onChange={e => setEditingTicket({ ...editingTicket, assignedStaff: e.target.value })} />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Issue Details</label>
                <textarea rows={2} className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTicket.issueDetails} onChange={e => setEditingTicket({ ...editingTicket, issueDetails: e.target.value })} />
              </div>
            </div>
            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingTicket(null)} className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800">Update Ticket</button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Ticket Modal */}
      {deleteTicketId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Delete Ticket Record?</h3>
            <p className="text-xs text-gray-500 mt-1">This service complaint will be permanently removed.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteTicketId(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDeleteTicket} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};