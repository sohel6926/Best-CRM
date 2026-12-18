import React, { useState } from 'react';
import { 
  Smartphone, CreditCard, Download, Wrench, Utensils, Bell, 
  CheckCircle2, Clock, QrCode, FileText, Send, AlertTriangle, ShieldCheck, Edit3, Trash2, X
} from 'lucide-react';

interface TenantTicket {
  id: string;
  subject: string;
  date: string;
  status: 'In Progress' | 'Resolved';
}

interface TenantProfile {
  name: string;
  room: string;
  joined: string;
  depositPaid: number;
  monthlyRent: number;
  powerUnits: number;
  powerBill: number;
  messDues: number;
  totalDue: number;
  dueDate: string;
  status: string;
  tickets: TenantTicket[];
}

export const HostelTenantPortal: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [selectedResident, setSelectedResident] = useState<'rohan' | 'sneha' | 'karthik'>('rohan');
  const [activeTab, setActiveTab] = useState<'overview' | 'rent' | 'tickets' | 'mess'>('overview');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Plumbing / Bathroom');
  const [ticketDescription, setTicketDescription] = useState('');
  const [paymentDone, setPaymentDone] = useState(false);

  const [editingTicket, setEditingTicket] = useState<TenantTicket | null>(null);
  const [deleteTicketId, setDeleteTicketId] = useState<string | null>(null);

  // Resident profiles
  const [residents, setResidents] = useState<Record<'rohan' | 'sneha' | 'karthik', TenantProfile>>({
    rohan: {
      name: 'Rohan Sharma',
      room: 'Room 101 - Bed A (2-Sharing AC)',
      joined: '01 July 2026',
      depositPaid: 15000,
      monthlyRent: 8500,
      powerUnits: 45,
      powerBill: 495,
      messDues: 0,
      totalDue: 8995,
      dueDate: '05 Dec 2026',
      status: 'Rent Due',
      tickets: [
        { id: 'TKT-101', subject: 'Geyser thermostat auto-cutoff issue', date: '2026-11-20', status: 'Resolved' },
        { id: 'TKT-104', subject: 'Bedside reading lamp flickering', date: '2026-11-27', status: 'In Progress' }
      ]
    },
    sneha: {
      name: 'Sneha Patel',
      room: 'Room 202 - Bed A (3-Sharing Non-AC)',
      joined: '15 Aug 2026',
      depositPaid: 12000,
      monthlyRent: 6500,
      powerUnits: 28,
      powerBill: 308,
      messDues: 0,
      totalDue: 0,
      dueDate: '05 Dec 2026',
      status: 'Paid',
      tickets: [
        { id: 'TKT-098', subject: 'Almirah lock key duplicate request', date: '2026-11-15', status: 'Resolved' }
      ]
    },
    karthik: {
      name: 'Karthik Raja',
      room: 'Room 102 - Bed A (Single AC Premium)',
      joined: '10 Sept 2026',
      depositPaid: 20000,
      monthlyRent: 12000,
      powerUnits: 80,
      powerBill: 880,
      messDues: 500,
      totalDue: 13380,
      dueDate: '05 Nov 2026',
      status: 'Overdue (3 Weeks)',
      tickets: []
    }
  });

  const current = residents[selectedResident];

  const handlePayRent = () => {
    setPaymentDone(true);
    onNotify?.(`₹${current.totalDue} paid successfully via UPI QR simulation! Receipt generated.`);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    const newT: TenantTicket = {
      id: `TKT-${Math.floor(100 + Math.random() * 900)}`,
      subject: ticketSubject.trim(),
      date: new Date().toISOString().split('T')[0],
      status: 'In Progress'
    };
    setResidents({
      ...residents,
      [selectedResident]: {
        ...current,
        tickets: [newT, ...current.tickets]
      }
    });
    onNotify?.(`Maintenance ticket "${ticketSubject}" logged for ${current.room}! Warden alerted.`);
    setTicketSubject('');
    setTicketDescription('');
  };

  const handleSaveEditTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;
    setResidents({
      ...residents,
      [selectedResident]: {
        ...current,
        tickets: current.tickets.map(t => t.id === editingTicket.id ? editingTicket : t)
      }
    });
    setEditingTicket(null);
    onNotify?.(`Ticket #${editingTicket.id} updated!`);
  };

  const handleDeleteTicket = () => {
    if (!deleteTicketId) return;
    setResidents({
      ...residents,
      [selectedResident]: {
        ...current,
        tickets: current.tickets.filter(t => t.id !== deleteTicketId)
      }
    });
    setDeleteTicketId(null);
    onNotify?.('Ticket deleted.');
  };

  return (
    <div className="space-y-6">
      {/* Module Title Card */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Smartphone className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-extrabold text-gray-900">Tenant Mobile App Simulation</h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Simulate resident self-service: pay rent with UPI QR, raise maintenance tickets, and check mess menu.
          </p>
        </div>

        {/* Tenant Selector for Live Testing */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-600">Switch Resident:</span>
          <select
            value={selectedResident}
            onChange={(e) => {
              setSelectedResident(e.target.value as any);
              setPaymentDone(false);
            }}
            className="px-3 py-1.5 border border-purple-200 rounded-xl text-xs font-bold text-[#5B21B6] bg-purple-50/50 cursor-pointer"
          >
            <option value="rohan">Rohan Sharma (Room 101 - AC)</option>
            <option value="sneha">Sneha Patel (Room 202 - Non-AC)</option>
            <option value="karthik">Karthik Raja (Room 102 - Premium)</option>
          </select>
        </div>
      </div>

      {/* Mobile App Canvas Wrapper */}
      <div className="max-w-md mx-auto bg-gray-50 rounded-3xl border-8 border-gray-900 shadow-2xl overflow-hidden">
        {/* App Status Bar */}
        <div className="bg-gray-900 text-white px-5 py-2.5 flex justify-between items-center text-[11px] font-bold">
          <span>09:41</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>HostelOS Live</span>
          </div>
        </div>

        {/* Resident Header */}
        <div className="bg-[#5B21B6] text-white p-5 space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-purple-200 uppercase tracking-wider">Resident Pass</span>
              <h3 className="text-lg font-extrabold">{current.name}</h3>
              <p className="text-xs text-purple-200 mt-0.5">{current.room}</p>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
              current.status === 'Paid' ? 'bg-emerald-400 text-gray-900' : 'bg-amber-400 text-gray-900'
            }`}>
              {paymentDone ? 'Paid (Verified)' : current.status}
            </span>
          </div>

          <div className="flex justify-between text-xs pt-2 border-t border-purple-400/30">
            <span>Security Deposit: <b>₹{current.depositPaid.toLocaleString()}</b></span>
            <span>Stay Since: <b>{current.joined}</b></span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 bg-white text-xs font-bold text-gray-600">
          {(['overview', 'rent', 'tickets', 'mess'] as const).map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 text-center capitalize transition cursor-pointer ${
                activeTab === tab ? 'text-[#5B21B6] border-b-2 border-[#5B21B6] bg-purple-50/30' : 'hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-4 space-y-4 min-h-[380px]">
          {activeTab === 'overview' && (
            <div className="space-y-3 text-xs">
              <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                <span className="font-bold text-gray-500 uppercase text-[10px]">Monthly Summary</span>
                <div className="flex justify-between text-gray-800">
                  <span>Room Bed Rent:</span>
                  <span className="font-bold">₹{current.monthlyRent.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-800">
                  <span>Electricity Submeter:</span>
                  <span className="font-bold">₹{current.powerBill} ({current.powerUnits} units)</span>
                </div>
                <div className="pt-2 border-t border-gray-100 flex justify-between font-extrabold text-sm text-[#1E1B4B]">
                  <span>Total Payable:</span>
                  <span className={current.totalDue > 0 ? 'text-red-600' : 'text-emerald-600'}>
                    ₹{paymentDone ? 0 : current.totalDue.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rent' && (
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs text-center space-y-3 text-xs">
              <span className="font-bold text-gray-700">Scan UPI QR to Pay Rent</span>
              <div className="p-4 bg-gray-50 rounded-2xl inline-flex flex-col items-center">
                <QrCode className="w-24 h-24 text-[#5B21B6]" />
                <span className="text-[10px] font-extrabold text-gray-700 mt-2">bestcrm.hostel@icici</span>
              </div>

              <div className="text-base font-extrabold text-gray-900">
                Amount: ₹{paymentDone ? 0 : current.totalDue.toLocaleString('en-IN')}
              </div>

              <button
                type="button"
                onClick={handlePayRent}
                disabled={paymentDone || current.totalDue === 0}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                  paymentDone || current.totalDue === 0 
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-[#25D366] hover:bg-[#20ba59] text-white shadow-xs'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{paymentDone || current.totalDue === 0 ? 'Payment Verified' : 'Simulate Successful UPI Payment'}</span>
              </button>
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="space-y-3">
              {/* Active Tickets List */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-gray-700">My Maintenance Tickets ({current.tickets.length})</span>
                {current.tickets.length > 0 ? (
                  current.tickets.map(t => (
                    <div key={t.id} className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs text-xs space-y-1">
                      <div className="flex justify-between items-start">
                        <span className="font-extrabold text-gray-900">{t.subject}</span>
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                            t.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {t.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingTicket(t)}
                            className="p-1 text-gray-400 hover:text-[#5B21B6]"
                            title="Edit"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTicketId(t.id)}
                            className="p-1 text-gray-400 hover:text-red-600"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="text-[10px] text-gray-400">Ref #{t.id} • {t.date}</div>
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-white rounded-xl border border-gray-200 text-center text-xs text-gray-400">
                    No open complaints recorded.
                  </div>
                )}
              </div>

              {/* Raise New Ticket Form */}
              <form onSubmit={handleCreateTicket} className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5">
                <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-[#5B21B6]" />
                  Raise Maintenance Request
                </span>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                >
                  <option value="Plumbing / Bathroom">Plumbing / Bathroom</option>
                  <option value="Electrical / Fan / AC">Electrical / Fan / AC</option>
                  <option value="Carpentry / Bed / Almirah">Carpentry / Bed / Almirah</option>
                  <option value="Wi-Fi / Internet">Wi-Fi / Internet Connectivity</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Issue title (e.g. Tap leaking)"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-[#4C1D95] transition cursor-pointer"
                >
                  Submit Ticket
                </button>
              </form>
            </div>
          )}

          {activeTab === 'mess' && (
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-gray-900">
                <Utensils className="w-4 h-4 text-[#5B21B6]" />
                <span>Today's Dining Schedule</span>
              </div>
              <div className="space-y-2">
                <div className="p-2.5 bg-purple-50/50 rounded-xl border border-purple-100">
                  <div className="font-extrabold text-[#5B21B6] text-[11px]">Breakfast (07:30 AM - 09:30 AM)</div>
                  <div className="text-gray-700 text-xs mt-0.5">Idli, Vada, Sambar, Coconut Chutney & Tea/Coffee</div>
                </div>
                <div className="p-2.5 bg-purple-50/50 rounded-xl border border-purple-100">
                  <div className="font-extrabold text-[#5B21B6] text-[11px]">Lunch (12:30 PM - 02:30 PM)</div>
                  <div className="text-gray-700 text-xs mt-0.5">Steamed Sona Masoori, Tomato Dal, Palak Paneer, Curd & Papad</div>
                </div>
                <div className="p-2.5 bg-purple-50/50 rounded-xl border border-purple-100">
                  <div className="font-extrabold text-[#5B21B6] text-[11px]">Dinner (07:30 PM - 09:30 PM)</div>
                  <div className="text-gray-700 text-xs mt-0.5">Phulka Roti, Aloo Gobi Masala, Dal Tadka & Rasam</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Ticket Modal */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl space-y-3 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-sm text-gray-900">Edit Ticket</h3>
              <button onClick={() => setEditingTicket(null)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveEditTicket} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Subject</label>
                <input
                  type="text"
                  required
                  value={editingTicket.subject}
                  onChange={e => setEditingTicket({ ...editingTicket, subject: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Status</label>
                <select
                  value={editingTicket.status}
                  onChange={e => setEditingTicket({ ...editingTicket, status: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTicket(null)}
                  className="px-3 py-1.5 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Ticket Confirmation */}
      {deleteTicketId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-xs w-full p-5 shadow-xl space-y-3 text-xs">
            <h3 className="font-bold text-sm text-gray-900">Delete Ticket</h3>
            <p className="text-gray-600">Remove ticket <span className="font-bold text-gray-900">{deleteTicketId}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTicketId(null)}
                className="px-3 py-1.5 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteTicket}
                className="px-3 py-1.5 bg-red-600 text-white rounded-xl font-bold"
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
