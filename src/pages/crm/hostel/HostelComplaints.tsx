import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Wrench, CheckCircle2, Clock, AlertCircle, 
  Plus, Search, User, Filter, Camera, ArrowRight,
  Edit3, Trash2, X, Save
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface Ticket {
  id: string;
  category: 'Plumbing & Taps' | 'AC & Electrical' | 'High-Speed Wi-Fi' | 'Carpentry & Lock' | 'Daily Housekeeping';
  roomNumber: string;
  residentName: string;
  issueDescription: string;
  priority: 'Urgent' | 'High' | 'Normal';
  reportedDate: string;
  assignedStaff: string;
  status: 'Open' | 'In Progress' | 'Resolved';
}

export const HostelComplaints: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [tickets, setTickets] = useSyncedCrmState<Ticket>('hostel-crm', 'complaints', [
    {
      id: 'TCK-201',
      category: 'AC & Electrical',
      roomNumber: 'Room 101',
      residentName: 'Rohan Sharma',
      issueDescription: 'Split AC showing error code E4 and not cooling properly',
      priority: 'Urgent',
      reportedDate: 'Today, 09:15 AM',
      assignedStaff: 'Ramesh (Electrician)',
      status: 'In Progress'
    },
    {
      id: 'TCK-202',
      category: 'High-Speed Wi-Fi',
      roomNumber: 'Room 202',
      residentName: 'Sneha Patel',
      issueDescription: 'Wi-Fi 6 access point on 1st Floor dropping connection during online class',
      priority: 'High',
      reportedDate: 'Today, 10:30 AM',
      assignedStaff: 'Vinod (Network Tech)',
      status: 'Open'
    },
    {
      id: 'TCK-203',
      category: 'Plumbing & Taps',
      roomNumber: 'Room 203',
      residentName: 'Kavita Das',
      issueDescription: 'Bathroom washbasin mixer tap dripping continuously',
      priority: 'Normal',
      reportedDate: 'Yesterday, 04:00 PM',
      assignedStaff: 'Shankar (Plumber)',
      status: 'Resolved'
    },
    {
      id: 'TCK-204',
      category: 'Carpentry & Lock',
      roomNumber: 'Room 102',
      residentName: 'Karthik Raja',
      issueDescription: 'Wardrobe drawer lock jammed; key turning loosely',
      priority: 'Normal',
      reportedDate: '24 Nov 2026',
      assignedStaff: 'Babu Carpenter',
      status: 'Resolved'
    }
  ]);

  const [filterCat, setFilterCat] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [deleteTicketId, setDeleteTicketId] = useState<string | null>(null);

  const [newTicket, setNewTicket] = useState({
    category: 'AC & Electrical' as Ticket['category'],
    roomNumber: 'Room 101',
    residentName: '',
    issueDescription: '',
    priority: 'Normal' as Ticket['priority'],
    assignedStaff: 'Duty Electrician',
  });

  const handleAddTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicket.issueDescription.trim()) return;

    const created: Ticket = {
      id: `TCK-${tickets.length + 201}`,
      category: newTicket.category,
      roomNumber: newTicket.roomNumber,
      residentName: newTicket.residentName || 'Resident',
      issueDescription: newTicket.issueDescription,
      priority: newTicket.priority,
      reportedDate: 'Today, Just now',
      assignedStaff: newTicket.assignedStaff || 'Assigned Technician',
      status: 'Open',
    };

    setTickets(prev => [created, ...prev]);
    setShowAddModal(false);
    setNewTicket({
      category: 'AC & Electrical',
      roomNumber: 'Room 101',
      residentName: '',
      issueDescription: '',
      priority: 'Normal',
      assignedStaff: 'Duty Electrician',
    });
    onNotify?.(`Ticket ${created.id} logged and assigned to ${created.assignedStaff}!`);
  };

  const handleUpdateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;

    setTickets(prev => prev.map(t => t.id === editingTicket.id ? editingTicket : t));
    setEditingTicket(null);
    onNotify?.(`Ticket ${editingTicket.id} updated!`);
  };

  const handleDeleteTicket = (id: string) => {
    setTickets(prev => prev.filter(t => t.id !== id));
    setDeleteTicketId(null);
    onNotify?.(`Ticket ${id} removed.`);
  };

  const resolveTicket = (id: string) => {
    setTickets(prev => 
      prev.map(t => t.id === id ? { ...t, status: 'Resolved' } : t)
    );
    onNotify?.("Complaint marked as resolved with resident OTP sign-off!");
  };

  const openTickets = tickets.filter(t => t.status !== 'Resolved').length;

  const filtered = filterCat === 'All' 
    ? tickets 
    : tickets.filter(t => t.category === filterCat);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Maintenance & Complaints Ticketing Desk</h2>
            <p className="text-sm text-gray-500">Track resident repairs (Plumbing, AC, High-Speed Wi-Fi, Carpentry, Housekeeping) with fast SLA timers</p>
          </div>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold shadow-sm"
        >
          + Raise Maintenance Ticket
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Active Open Tickets</div>
          <div className="text-2xl font-bold text-amber-700 mt-1">{openTickets} Pending</div>
          <div className="text-[11px] text-amber-600 mt-0.5">Assigned to duty technicians</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Avg Resolution Turnaround</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">2.4 Hours</div>
          <div className="text-[11px] text-purple-600 mt-0.5">Guaranteed same-day repair</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Resident Satisfaction Rating</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">4.8 / 5.0 ⭐</div>
          <div className="text-[11px] text-emerald-600 mt-0.5">High Google Reviews impact</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Total Tickets Closed</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {tickets.filter(t => t.status === 'Resolved').length} Resolved
          </div>
          <div className="text-[11px] text-gray-500 mt-0.5">With photo evidence verify</div>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-3 border-b border-purple-50">
          <div className="flex flex-wrap gap-2">
            {['All', 'AC & Electrical', 'High-Speed Wi-Fi', 'Plumbing & Taps', 'Carpentry & Lock'].map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  filterCat === cat ? 'bg-purple-700 text-white' : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-purple-50/70 text-purple-900 font-semibold border-b border-purple-100">
              <tr>
                <th className="py-3 px-4">Ticket ID</th>
                <th className="py-3 px-4">Room & Resident</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Issue Description</th>
                <th className="py-3 px-4 text-center">Priority</th>
                <th className="py-3 px-4">Handyman Assigned</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {filtered.map(t => (
                <tr key={t.id} className="hover:bg-purple-50/30 transition-all">
                  <td className="py-3.5 px-4 font-mono font-bold text-purple-900">{t.id}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-gray-900">{t.roomNumber}</div>
                    <div className="text-[10px] text-gray-500">{t.residentName}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-50 text-purple-800 border border-purple-100">
                      {t.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-700 max-w-xs">{t.issueDescription}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      t.priority === 'Urgent' ? 'bg-red-100 text-red-800' :
                      t.priority === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {t.priority}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-700 font-medium">{t.assignedStaff}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      t.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      t.status === 'In Progress' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                      'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {t.status !== 'Resolved' ? (
                        <button 
                          onClick={() => resolveTicket(t.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold shadow-sm"
                        >
                          Resolve
                        </button>
                      ) : (
                        <span className="text-emerald-600 font-semibold text-[11px] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Closed
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => setEditingTicket(t)}
                        className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6]"
                        title="Edit Ticket"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTicketId(t.id)}
                        className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"
                        title="Delete Ticket"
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

      {/* Add Ticket Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddTicket} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Raise Maintenance Ticket</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Room Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Room 204"
                    value={newTicket.roomNumber}
                    onChange={e => setNewTicket({ ...newTicket, roomNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Resident Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rohit Reddy"
                    value={newTicket.residentName}
                    onChange={e => setNewTicket({ ...newTicket, residentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={newTicket.category}
                    onChange={e => setNewTicket({ ...newTicket, category: e.target.value as Ticket['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="AC & Electrical">AC & Electrical</option>
                    <option value="High-Speed Wi-Fi">High-Speed Wi-Fi</option>
                    <option value="Plumbing & Taps">Plumbing & Taps</option>
                    <option value="Carpentry & Lock">Carpentry & Lock</option>
                    <option value="Daily Housekeeping">Daily Housekeeping</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Priority</label>
                  <select
                    value={newTicket.priority}
                    onChange={e => setNewTicket({ ...newTicket, priority: e.target.value as Ticket['priority'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Issue Description</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe repair needed (e.g. Washroom geyser tripping MCB breaker)"
                  value={newTicket.issueDescription}
                  onChange={e => setNewTicket({ ...newTicket, issueDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Assign Handyman / Staff</label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh (Duty Electrician)"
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
                className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Log Ticket
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Ticket Modal */}
      {editingTicket && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdateTicket} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Ticket ({editingTicket.id})</h3>
              <button
                type="button"
                onClick={() => setEditingTicket(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Room</label>
                  <input
                    type="text"
                    required
                    value={editingTicket.roomNumber}
                    onChange={e => setEditingTicket({ ...editingTicket, roomNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Resident</label>
                  <input
                    type="text"
                    required
                    value={editingTicket.residentName}
                    onChange={e => setEditingTicket({ ...editingTicket, residentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Priority</label>
                  <select
                    value={editingTicket.priority}
                    onChange={e => setEditingTicket({ ...editingTicket, priority: e.target.value as Ticket['priority'] })}
                    className="w-full px-2 py-1.5 rounded-xl border border-gray-200"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingTicket.status}
                    onChange={e => setEditingTicket({ ...editingTicket, status: e.target.value as Ticket['status'] })}
                    className="w-full px-2 py-1.5 rounded-xl border border-gray-200"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Technician</label>
                  <input
                    type="text"
                    value={editingTicket.assignedStaff}
                    onChange={e => setEditingTicket({ ...editingTicket, assignedStaff: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Issue Description</label>
                <textarea
                  rows={2}
                  required
                  value={editingTicket.issueDescription}
                  onChange={e => setEditingTicket({ ...editingTicket, issueDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTicket(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Ticket
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTicketId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Delete Maintenance Ticket?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to remove this maintenance complaint record?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTicketId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteTicket(deleteTicketId)}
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
