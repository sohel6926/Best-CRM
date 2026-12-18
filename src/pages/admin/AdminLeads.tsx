import { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Send,
  Calendar,
  Sparkles,
  ArrowRight,
  Edit3,
  Trash2,
  X
} from 'lucide-react';
import { WhatsAppIcon } from '../../components/WhatsAppIcon';
import { LeadItem, useAdmin } from '../../context/AdminContext';
import { CRM_PRODUCTS } from '../../data/content';

export function AdminLeads() {
  const { leads, updateLeadStatus, addLeadNote, assignLead, addLead, updateLead, deleteLead } = useAdmin();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'contacted' | 'converted' | 'closed'>('all');
  const [activeLead, setActiveLead] = useState<LeadItem | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadItem | null>(null);
  const [deleteLeadId, setDeleteLeadId] = useState<string | null>(null);

  // Form state
  const [leadScores, setLeadScores] = useState<Record<string, 'HOT' | 'WARM' | 'COLD'>>({});
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    businessType: '',
    crmInterest: CRM_PRODUCTS[0].name,
    assignedTo: 'Kiran (Sales Lead)',
    source: 'Website Demo' as LeadItem['source'],
    status: 'new' as LeadItem['status'],
    score: 'HOT' as 'HOT' | 'WARM' | 'COLD',
    nextFollowUp: '2026-12-18',
    lostReason: '',
  });

  const duplicatePhoneLead = leads.find(
    (l) =>
      formData.phone.replace(/\D/g, '').length >= 8 &&
      l.phone.replace(/\D/g, '') === formData.phone.replace(/\D/g, '') &&
      l.id !== editingLead?.id
  );

  const filtered = leads.filter((l) => {
    const matchSearch =
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.businessType.toLowerCase().includes(search.toLowerCase()) ||
      l.phone.includes(search) ||
      l.crmInterest.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || l.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLead || !noteInput.trim()) return;
    addLeadNote(activeLead.id, `${new Date().toLocaleDateString('en-IN')}: ${noteInput.trim()}`);
    setNoteInput('');
  };

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      phone: '+91 ',
      businessType: '',
      crmInterest: CRM_PRODUCTS[0].name,
      assignedTo: 'Kiran (Sales Lead)',
      source: 'Website Demo',
      status: 'new',
      score: 'HOT',
      nextFollowUp: new Date().toISOString().slice(0, 10),
      lostReason: '',
    });
    setNewModalOpen(true);
  };

  const handleOpenEdit = (l: LeadItem) => {
    setEditingLead(l);
    setFormData({
      name: l.name,
      email: l.email,
      phone: l.phone,
      businessType: l.businessType,
      crmInterest: l.crmInterest,
      assignedTo: l.assignedTo,
      source: l.source,
      status: l.status,
      score: leadScores[l.id] || 'WARM',
      nextFollowUp: l.reminderDate || new Date().toISOString().slice(0, 10),
      lostReason: '',
    });
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;
    addLead({
      name: formData.name,
      email: formData.email || `${formData.name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      phone: formData.phone,
      businessType: formData.businessType || 'Food & Hospitality',
      crmInterest: formData.crmInterest,
      status: formData.status,
      assignedTo: formData.assignedTo,
      source: formData.source,
      reminderDate: formData.nextFollowUp,
      notes: [`${new Date().toLocaleDateString('en-IN')}: Score ${formData.score} • Next follow-up ${formData.nextFollowUp}`],
    });
    setNewModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLead || !formData.name) return;
    updateLead(editingLead.id, {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      businessType: formData.businessType,
      crmInterest: formData.crmInterest,
      assignedTo: formData.assignedTo,
      source: formData.source,
      status: formData.status,
      reminderDate: formData.nextFollowUp,
    });
    setLeadScores((prev) => ({ ...prev, [editingLead.id]: formData.score }));
    setEditingLead(null);
  };

  const handleDelete = () => {
    if (!deleteLeadId) return;
    deleteLead(deleteLeadId);
    setDeleteLeadId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E1B4B]">Leads & Sales Pipeline</h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Inquiries captured from public website forms, WhatsApp clicks, and phone calls.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#4C1D95] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Lead
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-4 shadow-2xs">
          <span className="text-xs font-medium text-[#64748B]">Total Pipeline Leads</span>
          <div className="mt-1 text-2xl font-black text-[#1E1B4B]">{leads.length}</div>
        </div>
        <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4 shadow-2xs">
          <span className="text-xs font-medium text-blue-700">New / Uncontacted</span>
          <div className="mt-1 text-2xl font-black text-blue-900">
            {leads.filter((l) => l.status === 'new').length}
          </div>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 shadow-2xs">
          <span className="text-xs font-medium text-emerald-700">Converted Clients</span>
          <div className="mt-1 text-2xl font-black text-emerald-900">
            {leads.filter((l) => l.status === 'converted').length}
          </div>
        </div>
        <div className="rounded-2xl border border-purple-100 bg-[#FAF8FF] p-4 shadow-2xs">
          <span className="text-xs font-medium text-[#5B21B6]">Conversion Rate</span>
          <div className="mt-1 text-2xl font-black text-[#5B21B6]">
            {Math.round((leads.filter((l) => l.status === 'converted').length / (leads.length || 1)) * 100)}%
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search leads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#EDE9FE] bg-white py-2 pl-9 pr-3 text-xs focus:border-[#7C3AED] focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'new', 'contacted', 'converted', 'closed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? 'bg-[#5B21B6] text-white shadow-xs'
                  : 'bg-white border border-[#EDE9FE] text-[#64748B] hover:bg-[#FAF8FF]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((lead) => (
          <div
            key={lead.id}
            className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-2xs space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
                  {lead.source}
                </span>
                <h3 className="text-sm font-extrabold text-[#1E1B4B]">{lead.name}</h3>
                <p className="text-xs text-[#64748B]">{lead.businessType}</p>
              </div>

              <select
                value={lead.status}
                onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadItem['status'])}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                  lead.status === 'new'
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : lead.status === 'contacted'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : lead.status === 'converted'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-gray-50 text-gray-700 border-gray-200'
                }`}
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="converted">Converted</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="rounded-xl bg-[#FAF8FF] p-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Interest:</span>
                <span className="font-bold text-[#5B21B6]">{lead.crmInterest}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Phone:</span>
                <span className="font-mono text-gray-800">{lead.phone}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#64748B]">Lead Score & SLA:</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                      (leadScores[lead.id] || 'HOT') === 'HOT'
                        ? 'bg-rose-100 text-rose-700'
                        : (leadScores[lead.id] || 'HOT') === 'WARM'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-sky-100 text-sky-700'
                    }`}
                  >
                    {leadScores[lead.id] || 'HOT'}
                  </span>
                  {lead.status === 'new' && (
                    <span className="rounded-md bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                      15m SLA
                    </span>
                  )}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Assigned To:</span>
                <span className="font-semibold text-gray-800">{lead.assignedTo}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
              <span className="text-[11px] text-[#94A3B8]">{lead.createdAt}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(lead)}
                  className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                  title="Edit Lead"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteLeadId(lead.id)}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  title="Delete Lead"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {(newModalOpen || editingLead) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingLead ? 'Edit Lead' : 'Create New Lead'}</h3>
              <button onClick={() => { setNewModalOpen(false); setEditingLead(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingLead ? handleSaveEdit : handleCreateLead} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Contact / Business Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramesh Naidu"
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
                  <label className="font-bold text-gray-700">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Business Type</label>
                <input
                  type="text"
                  value={formData.businessType}
                  onChange={e => setFormData({ ...formData, businessType: e.target.value })}
                  placeholder="e.g. 50-bed Student Hostel in Madhapur"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">CRM Interest</label>
                  <select
                    value={formData.crmInterest}
                    onChange={e => setFormData({ ...formData, crmInterest: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    {CRM_PRODUCTS.map(p => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Source</label>
                  <select
                    value={formData.source}
                    onChange={e => setFormData({ ...formData, source: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Website Demo">Website Demo</option>
                    <option value="Contact Form">Contact Form</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Consultation">Consultation</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Score (HOT / WARM / COLD)</label>
                  <select
                    value={formData.score}
                    onChange={e => setFormData({ ...formData, score: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="HOT">HOT</option>
                    <option value="WARM">WARM</option>
                    <option value="COLD">COLD</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Next Follow-up Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.nextFollowUp}
                    onChange={e => setFormData({ ...formData, nextFollowUp: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              {duplicatePhoneLead && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[11px] font-bold text-amber-800">
                  Duplicate Phone Warning: Matches existing lead "{duplicatePhoneLead.name}"
                </div>
              )}
              <div>
                <label className="font-bold text-gray-700">Status</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="converted">Converted</option>
                  <option value="closed">Closed / Lost</option>
                </select>
              </div>
              {formData.status === 'closed' && (
                <div>
                  <label className="font-bold text-rose-700">Mandatory Lost Reason *</label>
                  <input
                    type="text"
                    required
                    value={formData.lostReason}
                    onChange={e => setFormData({ ...formData, lostReason: e.target.value })}
                    placeholder="e.g. Price too high / Date unavailable"
                    className="w-full mt-1 p-2 border border-rose-200 rounded-xl"
                  />
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setNewModalOpen(false); setEditingLead(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteLeadId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Lead</h3>
            <p className="text-gray-600">Remove lead <span className="font-bold text-gray-900">{leads.find(l => l.id === deleteLeadId)?.name}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteLeadId(null)}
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
}
