import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  AlertCircle, CheckCircle2, Clock, MessageSquare, 
  Search, Plus, User, Phone, Eye, ShieldAlert, Sparkles,
  Edit3, Trash2, X, Save
} from 'lucide-react';

interface ComplaintTicket {
  id: string;
  ticketNumber: string;
  eventName: string;
  clientName: string;
  clientPhone: string;
  category: 'Food Quality' | 'Serving Delay' | 'Shortage' | 'Staff Behavior' | 'Equipment / Deg';
  description: string;
  severity: 'Urgent' | 'Moderate' | 'Low';
  status: 'Open' | 'Investigating' | 'Resolved' | 'Closed';
  assignedSupervisor: string;
  resolutionNotes: string;
  reportedDate: string;
}

const INITIAL_COMPLAINTS: ComplaintTicket[] = [
  {
    id: 'CMP-01',
    ticketNumber: 'TKT-2026-041',
    eventName: 'Dr. Rahul & Sneha Sangeet Night',
    clientName: 'Dr. K. S. Rao',
    clientPhone: '+91 97001 88992',
    category: 'Food Quality',
    description: 'Dessert (Double Ka Meetha) was served slightly lukewarm during the 2nd buffet rush at 9:30 PM.',
    severity: 'Moderate',
    status: 'Investigating',
    assignedSupervisor: 'Chef Farooq & Floor Incharge Ravi',
    resolutionNotes: 'Warmer heating fuel was replaced immediately; fresh hot batch dispatched within 12 minutes.',
    reportedDate: '2026-02-28',
  },
  {
    id: 'CMP-02',
    ticketNumber: 'TKT-2026-042',
    eventName: 'Rameshwaram Hall Thread Ceremony',
    clientName: 'G. Somasekhar',
    clientPhone: '+91 98480 77112',
    category: 'Shortage',
    description: 'Pulihora ran low during extended guest arrival past 2:30 PM (approx 60 unannounced extra plates).',
    severity: 'Urgent',
    status: 'Resolved',
    assignedSupervisor: 'Kalyan (Floor Manager)',
    resolutionNotes: 'Emergency backup tamarind rice mixed using kitchen reserve and served in 15 minutes. Client satisfied.',
    reportedDate: '2026-02-25',
  },
  {
    id: 'CMP-03',
    ticketNumber: 'TKT-2026-043',
    eventName: 'Tech Mahindra Corporate Annual Feasts',
    clientName: 'Admin HR Manager (Vikram)',
    clientPhone: '+91 99881 22334',
    category: 'Serving Delay',
    description: 'Live dosa counters had long queues due to one commercial batter dispenser breakdown.',
    severity: 'Moderate',
    status: 'Resolved',
    assignedSupervisor: 'Sanjay Kumar (Logistics)',
    resolutionNotes: 'Secondary spare gas tawa deployed. Technician repaired dispenser valve.',
    reportedDate: '2026-02-20',
  },
  {
    id: 'CMP-04',
    ticketNumber: 'TKT-2026-044',
    eventName: 'Ananya Birthday Party',
    clientName: 'Smt. Madhavi Latha',
    clientPhone: '+91 94401 55678',
    category: 'Staff Behavior',
    description: 'One helper boy left used paper plates on table instead of clearing within 5 minutes.',
    severity: 'Low',
    status: 'Closed',
    assignedSupervisor: 'Staff Captain Maqbool',
    resolutionNotes: 'Helper reprimanded and rotated to dishwashing station. Lead captain personally cleared all tables.',
    reportedDate: '2026-02-18',
  },
];

export const CateringComplaints: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [tickets, setTickets] = useSyncedCrmState<ComplaintTicket>('catering-crm', 'complaints', INITIAL_COMPLAINTS);
  const [filterSeverity, setFilterSeverity] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<ComplaintTicket | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTicket, setEditingTicket] = useState<ComplaintTicket | null>(null);
  const [deleteTicketId, setDeleteTicketId] = useState<string | null>(null);

  const [newTicket, setNewTicket] = useState({
    eventName: '',
    clientName: '',
    clientPhone: '',
    category: 'Food Quality' as ComplaintTicket['category'],
    severity: 'Moderate' as ComplaintTicket['severity'],
    description: '',
    assignedSupervisor: 'Floor Incharge',
    resolutionNotes: '',
    reportedDate: new Date().toISOString().split('T')[0],
  });

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicket.eventName.trim()) return;

    const tkt: ComplaintTicket = {
      id: `CMP-${Date.now()}`,
      ticketNumber: `TKT-2026-0${tickets.length + 45}`,
      eventName: newTicket.eventName,
      clientName: newTicket.clientName || 'Event Host',
      clientPhone: newTicket.clientPhone || '+91 98480 00000',
      category: newTicket.category,
      severity: newTicket.severity,
      description: newTicket.description || 'Reported on site.',
      status: 'Open',
      assignedSupervisor: newTicket.assignedSupervisor,
      resolutionNotes: newTicket.resolutionNotes || 'Pending review by event captain.',
      reportedDate: newTicket.reportedDate || new Date().toISOString().split('T')[0],
    };

    setTickets(prev => [tkt, ...prev]);
    setShowAddModal(false);
    onNotify?.(`Ticket ${tkt.ticketNumber} logged and assigned to ${tkt.assignedSupervisor}!`);
  };

  const handleUpdateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;

    setTickets(prev => prev.map(t => t.id === editingTicket.id ? editingTicket : t));
    setEditingTicket(null);
    onNotify?.(`Ticket ${editingTicket.ticketNumber} updated successfully!`);
  };

  const handleDeleteTicket = (id: string) => {
    const t = tickets.find(item => item.id === id);
    setTickets(prev => prev.filter(item => item.id !== id));
    setDeleteTicketId(null);
    onNotify?.(`Ticket ${t?.ticketNumber || id} removed from log!`);
  };

  const updateTicketStatus = (id: string, newStatus: ComplaintTicket['status']) => {
    setTickets(prev => prev.map(t => {
      if (t.id === id) {
        onNotify?.(`Ticket ${t.ticketNumber} marked as ${newStatus}!`);
        return { ...t, status: newStatus };
      }
      return t;
    }));
  };

  const filteredTickets = tickets.filter(t => {
    const matchSev = filterSeverity === 'All' || t.severity === filterSeverity;
    const matchSearch = t.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        t.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSev && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            Quality Assurance & Service Desk
          </div>
          <h1 className="text-2xl font-black">Complaints & Feedback</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Track host feedback, food quality logs, serving delays, and supervisor resolution actions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Log Client Complaint
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Tickets</span>
          <p className="text-2xl font-black text-gray-900 mt-1">{tickets.length}</p>
          <span className="text-[10px] text-purple-600 font-semibold">
            {tickets.length > 0
              ? `${Math.round((tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length / tickets.length) * 100)}% Resolution Rate`
              : '0% Resolution Rate'}
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-red-100 shadow-2xs">
          <span className="text-[11px] font-bold text-red-600 uppercase">Open / Investigating</span>
          <p className="text-2xl font-black text-red-600 mt-1">
            {tickets.filter(t => t.status === 'Open' || t.status === 'Investigating').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Under active review</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Resolved & Satisfied</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Customer signed off</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Avg Resolution Time</span>
          <p className="text-2xl font-black text-amber-600 mt-1">18 Mins</p>
          <span className="text-[10px] text-gray-500 font-medium">On-site rapid fix</span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {['All', 'Urgent', 'Moderate', 'Low'].map(sev => (
            <button
              key={sev}
              type="button"
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                filterSeverity === sev
                  ? 'bg-purple-900 text-white shadow-2xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search complaint description or host..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
          />
        </div>
      </div>

      {/* Complaints Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-gray-200">
              <th className="py-3 px-4">Ticket &amp; Event</th>
              <th className="py-3 px-4">Category &amp; Issue</th>
              <th className="py-3 px-4">Resolution &amp; Incharge</th>
              <th className="py-3 px-4">Client &amp; Phone</th>
              <th className="py-3 px-4">Severity &amp; Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filteredTickets.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  No complaints match your filter.
                </td>
              </tr>
            ) : (
              filteredTickets.map(ticket => (
                <tr key={ticket.id} className="hover:bg-purple-50/30 transition align-top">
                  <td className="py-3.5 px-4 max-w-[200px]">
                    <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-purple-100 text-purple-800">
                      {ticket.ticketNumber}
                    </span>
                    <p className="font-extrabold text-gray-900 mt-1">{ticket.eventName}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{ticket.reportedDate}</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[260px]">
                    <span className="inline-block px-2 py-0.5 bg-gray-100 rounded-md text-[10px] font-bold text-gray-600 mb-1">
                      {ticket.category}
                    </span>
                    <p className="text-gray-800 font-medium leading-relaxed">"{ticket.description}"</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[240px]">
                    <p className="text-purple-900 font-semibold">{ticket.resolutionNotes || 'Pending action'}</p>
                    <p className="text-[11px] text-gray-500 mt-1">Incharge: {ticket.assignedSupervisor}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-gray-800 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                      <span>{ticket.clientName}</span>
                    </p>
                    <a
                      href={`tel:${ticket.clientPhone}`}
                      className="text-purple-700 font-semibold hover:underline inline-flex items-center gap-0.5 text-[11px] mt-0.5"
                    >
                      <Phone className="w-3 h-3" />
                      {ticket.clientPhone}
                    </a>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap space-y-1.5">
                    <div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ticket.severity === 'Urgent'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : ticket.severity === 'Moderate'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {ticket.severity}
                      </span>
                    </div>
                    <select
                      value={ticket.status}
                      onChange={e => updateTicketStatus(ticket.id, e.target.value as ComplaintTicket['status'])}
                      className="px-2 py-1 rounded-lg text-[11px] font-bold border border-gray-200 bg-white cursor-pointer"
                    >
                      <option value="Open">Open</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedTicket(ticket)}
                        className="px-2.5 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-[11px] cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTicket(ticket)}
                        className="p-1.5 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#5B21B6] cursor-pointer"
                        title="Edit Complaint"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTicketId(ticket.id)}
                        className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                        title="Delete Complaint"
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

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-purple-700">{selectedTicket.ticketNumber}</span>
                <h3 className="font-extrabold text-base text-gray-900">{selectedTicket.eventName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-700">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="font-bold text-gray-500 uppercase text-[10px] block">Problem Type</span>
                  <p className="font-bold text-gray-900 mt-0.5">{selectedTicket.category}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="font-bold text-gray-500 uppercase text-[10px] block">Urgency & Status</span>
                  <p className="font-bold text-purple-800 mt-0.5">{selectedTicket.severity} • {selectedTicket.status}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <span className="font-bold text-gray-500 uppercase text-[10px]">Customer Name & Phone</span>
                  <p className="font-bold text-gray-900 mt-0.5">{selectedTicket.clientName} ({selectedTicket.clientPhone})</p>
                </div>
                <div>
                  <span className="font-bold text-gray-500 uppercase text-[10px]">Person In-Charge</span>
                  <p className="font-bold text-gray-900 mt-0.5">{selectedTicket.assignedSupervisor || 'Floor Incharge'}</p>
                </div>
              </div>

              <div>
                <span className="font-bold text-gray-500 uppercase text-[10px]">Reported Date & Time</span>
                <p className="font-semibold text-gray-700 mt-0.5">{selectedTicket.reportedDate}</p>
              </div>

              <div>
                <span className="font-bold text-gray-500 uppercase text-[10px]">What Happened (Problem)</span>
                <p className="mt-0.5 p-2.5 bg-gray-50 rounded-xl text-gray-800 border border-gray-100">
                  {selectedTicket.description}
                </p>
              </div>

              <div>
                <span className="font-bold text-gray-500 uppercase text-[10px]">Action Taken / Fix</span>
                <p className="mt-0.5 p-2.5 bg-purple-50 rounded-xl text-purple-900 font-medium">
                  {selectedTicket.resolutionNotes}
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingTicket({ ...selectedTicket });
                  setSelectedTicket(null);
                }}
                className="px-4 py-2 border border-purple-200 bg-purple-50 text-[#5B21B6] rounded-xl text-xs font-bold cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreateTicket} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Add New Complaint</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Event Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Srikanth Wedding Reception"
                  value={newTicket.eventName}
                  onChange={e => setNewTicket({ ...newTicket, eventName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Customer Name</label>
                  <input
                    type="text"
                    placeholder="e.g. M. Varma"
                    value={newTicket.clientName}
                    onChange={e => setNewTicket({ ...newTicket, clientName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={newTicket.clientPhone}
                    onChange={e => setNewTicket({ ...newTicket, clientPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Problem Type</label>
                  <select
                    value={newTicket.category}
                    onChange={e => setNewTicket({ ...newTicket, category: e.target.value as ComplaintTicket['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Food Quality">Food Quality</option>
                    <option value="Serving Delay">Serving Delay</option>
                    <option value="Shortage">Shortage</option>
                    <option value="Staff Behavior">Staff Behavior</option>
                    <option value="Equipment / Deg">Equipment / Deg</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Urgency</label>
                  <select
                    value={newTicket.severity}
                    onChange={e => setNewTicket({ ...newTicket, severity: e.target.value as ComplaintTicket['severity'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Problem Description</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Explain exact issue and kitchen station affected..."
                  value={newTicket.description}
                  onChange={e => setNewTicket({ ...newTicket, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Incharge Supervisor</label>
                  <input
                    type="text"
                    placeholder="e.g. Kalyan (Floor Manager)"
                    value={newTicket.assignedSupervisor}
                    onChange={e => setNewTicket({ ...newTicket, assignedSupervisor: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Reported Date</label>
                  <input
                    type="date"
                    value={newTicket.reportedDate || new Date().toISOString().split('T')[0]}
                    onChange={e => setNewTicket({ ...newTicket, reportedDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Action / Resolution Note</label>
                <input
                  type="text"
                  placeholder="e.g. Fresh hot batch dispatched within 12 mins"
                  value={newTicket.resolutionNotes}
                  onChange={e => setNewTicket({ ...newTicket, resolutionNotes: e.target.value })}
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
                Save Ticket
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Complaint Modal */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdateTicket} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-purple-700">{editingTicket.ticketNumber}</span>
                <h3 className="font-extrabold text-base text-gray-900">Edit Complaint Ticket</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingTicket(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Event Name</label>
                <input
                  type="text"
                  required
                  value={editingTicket.eventName}
                  onChange={e => setEditingTicket({ ...editingTicket, eventName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={editingTicket.clientName}
                    onChange={e => setEditingTicket({ ...editingTicket, clientName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={editingTicket.clientPhone}
                    onChange={e => setEditingTicket({ ...editingTicket, clientPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Problem Type</label>
                  <select
                    value={editingTicket.category}
                    onChange={e => setEditingTicket({ ...editingTicket, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Food Quality">Food Quality</option>
                    <option value="Serving Delay">Serving Delay</option>
                    <option value="Shortage">Shortage</option>
                    <option value="Staff Behavior">Staff Behavior</option>
                    <option value="Equipment / Deg">Equipment / Deg</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Urgency</label>
                  <select
                    value={editingTicket.severity}
                    onChange={e => setEditingTicket({ ...editingTicket, severity: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingTicket.status}
                    onChange={e => setEditingTicket({ ...editingTicket, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Open">Open</option>
                    <option value="Investigating">Investigating</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Person In-Charge</label>
                <input
                  type="text"
                  placeholder="e.g. Floor Incharge / Supervisor Name"
                  value={editingTicket.assignedSupervisor}
                  onChange={e => setEditingTicket({ ...editingTicket, assignedSupervisor: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">What Happened (Problem)</label>
                <textarea
                  rows={2}
                  required
                  value={editingTicket.description}
                  onChange={e => setEditingTicket({ ...editingTicket, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Action Taken / Fix</label>
                <textarea
                  rows={2}
                  value={editingTicket.resolutionNotes}
                  onChange={e => setEditingTicket({ ...editingTicket, resolutionNotes: e.target.value })}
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
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTicketId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-extrabold text-base text-gray-900">Confirm Deletion</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this complaint ticket from the service desk?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTicketId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteTicket(deleteTicketId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Delete Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
