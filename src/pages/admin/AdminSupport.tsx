import { useState } from 'react';
import {
  LifeBuoy,
  MessageSquare,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  User,
  Plus,
  HelpCircle,
  Edit3,
  Trash2,
  X
} from 'lucide-react';
import { SupportTicket, useAdmin } from '../../context/AdminContext';

export function AdminSupport() {
  const { tickets, updateTicketStatus, assignTicket, addTicketReply, addTicket, deleteTicket } = useAdmin();
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket>(tickets[0]);
  const [replyText, setReplyText] = useState('');
  const [activeTab, setActiveTab] = useState<'tickets' | 'faqs'>('tickets');

  // FAQ Manager state
  const [faqs, setFaqs] = useState([
    { id: 'faq-1', q: 'How does WhatsApp automation work for catering invoices?', a: 'Once an order is confirmed, our automated API dispatches PDF bills with UPI payment links directly to the customer’s phone.' },
    { id: 'faq-2', q: 'Can multiple branches of a hostel be managed from one account?', a: 'Yes, with our Professional and Enterprise plans, you can add unlimited buildings and branches under a single master dashboard.' },
    { id: 'faq-3', q: 'Is GST invoice auto-calculated for retail spice sales?', a: 'Yes! Karam Podi and Pickles CRM automatically split CGST and SGST on retail receipts and wholesale orders.' },
  ]);
  const [editingFaq, setEditingFaq] = useState<{ id: string; q: string; a: string } | null>(null);
  const [deleteFaqId, setDeleteFaqId] = useState<string | null>(null);
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  // Ticket add/edit modal state
  const [showAddTicket, setShowAddTicket] = useState(false);
  const [deleteTicketId, setDeleteTicketId] = useState<string | null>(null);
  const [ticketForm, setTicketForm] = useState({
    ticketNo: '',
    userName: '',
    userEmail: '',
    crmName: 'Catering CRM',
    subject: '',
    priority: 'medium' as SupportTicket['priority'],
    status: 'open' as SupportTicket['status'],
    assignedTo: 'Vikram (Tech Support)'
  });

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;
    addTicketReply(selectedTicket.id, replyText.trim());
    setReplyText('');
  };

  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQ || !newFaqA) return;
    setFaqs((prev) => [...prev, { id: `faq-${Date.now()}`, q: newFaqQ, a: newFaqA }]);
    setNewFaqQ('');
    setNewFaqA('');
  };

  const handleSaveEditFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq || !editingFaq.q || !editingFaq.a) return;
    setFaqs(faqs.map(f => f.id === editingFaq.id ? editingFaq : f));
    setEditingFaq(null);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketForm.userName || !ticketForm.subject) return;
    addTicket({
      ticketNo: ticketForm.ticketNo || `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      userName: ticketForm.userName,
      userEmail: ticketForm.userEmail || `${ticketForm.userName.toLowerCase().replace(/\s+/g, '')}@example.com`,
      crmName: ticketForm.crmName,
      subject: ticketForm.subject,
      priority: ticketForm.priority,
      status: ticketForm.status,
      assignedTo: ticketForm.assignedTo
    });
    setShowAddTicket(false);
  };

  const handleDeleteTicket = () => {
    if (!deleteTicketId) return;
    deleteTicket(deleteTicketId);
    if (selectedTicket?.id === deleteTicketId) {
      setSelectedTicket(tickets.find(t => t.id !== deleteTicketId) || tickets[0]);
    }
    setDeleteTicketId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E1B4B]">Support & Help Desk Management</h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Resolve client issues, assign engineers, and manage knowledge base FAQs shown on bestcrm.in.
          </p>
        </div>

        {/* Tab Switcher & New Ticket */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#F3EEFF] p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('tickets')}
              className={`rounded-lg px-3 py-1.5 font-bold transition ${
                activeTab === 'tickets' ? 'bg-[#5B21B6] text-white shadow-xs' : 'text-[#64748B] hover:text-[#1E1B4B]'
              }`}
            >
              Tickets ({tickets.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('faqs')}
              className={`rounded-lg px-3 py-1.5 font-bold transition ${
                activeTab === 'faqs' ? 'bg-[#5B21B6] text-white shadow-xs' : 'text-[#64748B] hover:text-[#1E1B4B]'
              }`}
            >
              Public FAQs ({faqs.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setTicketForm({
                ticketNo: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
                userName: '',
                userEmail: '',
                crmName: 'Catering CRM',
                subject: '',
                priority: 'medium',
                status: 'open',
                assignedTo: 'Vikram (Tech Support)'
              });
              setShowAddTicket(true);
            }}
            className="px-3 py-1.5 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Ticket</span>
          </button>
        </div>
      </div>

      {activeTab === 'tickets' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Ticket List */}
          <div className="space-y-3">
            {tickets.map((t) => (
              <div
                key={t.id}
                onClick={() => setSelectedTicket(t)}
                className={`w-full rounded-2xl border p-4 text-left transition cursor-pointer relative ${
                  selectedTicket?.id === t.id
                    ? 'border-[#7C3AED] bg-[#FAF8FF] shadow-xs'
                    : 'border-[#EDE9FE] bg-white hover:border-[#DDD6FE]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase text-[#7C3AED]">{t.ticketNo}</span>
                  <div className="flex items-center gap-1">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        t.priority === 'high'
                          ? 'bg-red-50 text-red-600'
                          : t.priority === 'medium'
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      {t.priority}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTicketId(t.id);
                      }}
                      className="p-1 text-gray-400 hover:text-red-600 rounded transition"
                      title="Delete Ticket"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h4 className="mt-2 text-xs font-bold text-[#1E1B4B] line-clamp-1">{t.subject}</h4>
                <div className="mt-1 flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>{t.userName}</span>
                  <span className="font-semibold text-[#5B21B6]">{t.crmName}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Ticket Conversation View */}
          {selectedTicket && (
            <div className="flex flex-col rounded-2xl border border-[#EDE9FE] bg-white shadow-2xs lg:col-span-2">
              <div className="border-b border-[#EDE9FE] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold text-[#7C3AED]">{selectedTicket.ticketNo}</span>
                    <h3 className="text-sm font-extrabold text-[#1E1B4B]">{selectedTicket.subject}</h3>
                    <p className="text-xs text-[#64748B]">
                      From: {selectedTicket.userName} ({selectedTicket.userEmail}) • CRM: {selectedTicket.crmName}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={selectedTicket.status}
                      onChange={(e) => updateTicketStatus(selectedTicket.id, e.target.value as SupportTicket['status'])}
                      className="rounded-lg border border-[#EDE9FE] bg-white px-2.5 py-1 text-xs font-semibold text-[#1E1B4B]"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Message thread */}
              <div className="flex-1 space-y-3 p-4 overflow-y-auto max-h-96">
                {selectedTicket.messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${m.sender === 'admin' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs ${
                        m.sender === 'admin'
                          ? 'bg-[#5B21B6] text-white'
                          : 'bg-[#F3EEFF] text-[#1E1B4B]'
                      }`}
                    >
                      <p>{m.text}</p>
                    </div>
                    <span className="mt-1 text-[10px] text-[#94A3B8]">
                      {m.sender === 'admin' ? 'You' : selectedTicket.userName} • {m.time}
                    </span>
                  </div>
                ))}
              </div>

              {/* Reply Form */}
              <form onSubmit={handleSendReply} className="border-t border-[#EDE9FE] p-3 flex gap-2">
                <input
                  type="text"
                  placeholder="Type official reply to client..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="flex-1 rounded-xl border border-[#EDE9FE] px-3 py-2 text-xs focus:border-[#7C3AED] focus:outline-hidden"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white hover:bg-[#4C1D95]"
                >
                  Send
                </button>
              </form>
            </div>
          )}
        </div>
      ) : (
        /* FAQ Tab */
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-extrabold text-[#1E1B4B]">Knowledge Base & Website FAQs</h3>
            <div className="divide-y divide-gray-100">
              {faqs.map(f => (
                <div key={f.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-xs text-gray-900">{f.q}</h4>
                    <p className="text-xs text-gray-600 mt-1">{f.a}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingFaq(f)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFaqs(faqs.filter(x => x.id !== f.id))}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddFaq} className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-extrabold text-[#1E1B4B]">Add New FAQ Question</h3>
            <div>
              <label className="font-bold text-xs text-gray-700">Question</label>
              <input
                type="text"
                required
                value={newFaqQ}
                onChange={e => setNewFaqQ(e.target.value)}
                placeholder="e.g. Can we issue GST tax invoices on mobile phones?"
                className="w-full mt-1 p-2 border rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="font-bold text-xs text-gray-700">Answer</label>
              <textarea
                rows={2}
                required
                value={newFaqA}
                onChange={e => setNewFaqA(e.target.value)}
                placeholder="e.g. Yes, all CRM modules support one-click PDF generation with QR codes."
                className="w-full mt-1 p-2 border rounded-xl text-xs"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold"
            >
              Publish FAQ
            </button>
          </form>
        </div>
      )}

      {/* Add Ticket Modal */}
      {showAddTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">New Support Ticket</h3>
              <button onClick={() => setShowAddTicket(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleCreateTicket} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Customer Name</label>
                <input
                  type="text"
                  required
                  value={ticketForm.userName}
                  onChange={e => setTicketForm({ ...ticketForm, userName: e.target.value })}
                  placeholder="e.g. Srinivas Rao"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Email</label>
                  <input
                    type="email"
                    value={ticketForm.userEmail}
                    onChange={e => setTicketForm({ ...ticketForm, userEmail: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">CRM Module</label>
                  <select
                    value={ticketForm.crmName}
                    onChange={e => setTicketForm({ ...ticketForm, crmName: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Catering CRM">Catering CRM</option>
                    <option value="Hostel CRM">Hostel CRM</option>
                    <option value="Hotel CRM">Hotel CRM</option>
                    <option value="Lunch Boxes CRM">Lunch Boxes CRM</option>
                    <option value="Karam Podi CRM">Karam Podi CRM</option>
                    <option value="Pickles Sales CRM">Pickles Sales CRM</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Subject / Issue Summary</label>
                <input
                  type="text"
                  required
                  value={ticketForm.subject}
                  onChange={e => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  placeholder="e.g. Need assistance with biometric integration"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Priority</label>
                  <select
                    value={ticketForm.priority}
                    onChange={e => setTicketForm({ ...ticketForm, priority: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Assigned Engineer</label>
                  <input
                    type="text"
                    value={ticketForm.assignedTo}
                    onChange={e => setTicketForm({ ...ticketForm, assignedTo: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTicket(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Ticket Confirmation */}
      {deleteTicketId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Ticket</h3>
            <p className="text-gray-600">Remove support ticket <span className="font-bold text-gray-900">{tickets.find(t => t.id === deleteTicketId)?.ticketNo}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTicketId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteTicket}
                className="px-4 py-2 bg-red-600 text-white rounded-xl font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit FAQ Modal */}
      {editingFaq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Edit FAQ</h3>
              <button onClick={() => setEditingFaq(null)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveEditFaq} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Question</label>
                <input
                  type="text"
                  required
                  value={editingFaq.q}
                  onChange={e => setEditingFaq({ ...editingFaq, q: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Answer</label>
                <textarea
                  rows={3}
                  required
                  value={editingFaq.a}
                  onChange={e => setEditingFaq({ ...editingFaq, a: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingFaq(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
