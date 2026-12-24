import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  ShieldCheck, AlertTriangle, CheckCircle2, Thermometer, 
  Droplets, FileCheck, Check, Sparkles,
  Plus, Edit3, Trash2, X, Save, Eye, ArrowLeft
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface AuditItem {
  id: string;
  parameter: string;
  category: 'Temperature Control' | 'Water & Hygiene' | 'Oil & Cooking Quality' | 'Staff Medical & Pest Control';
  benchmark: string;
  currentReading: string;
  inspector: string;
  lastChecked: string;
  status: 'Compliant' | 'Action Needed';
}

const INITIAL_AUDITS: AuditItem[] = [
  {
    id: 'SAF-01',
    parameter: 'Dairy & Paneer Walk-in Chiller Temp',
    category: 'Temperature Control',
    benchmark: '< 4.0 °C',
    currentReading: '2.8 °C (Digital Thermometer)',
    inspector: 'Safety Lead Anji Reddy',
    lastChecked: 'Today 06:00 AM',
    status: 'Compliant',
  },
  {
    id: 'SAF-02',
    parameter: 'Deep Fry Sunflower Oil TPM (Total Polar Materials)',
    category: 'Oil & Cooking Quality',
    benchmark: '< 25% TPM (FSSAI Rule)',
    currentReading: '14.2% TPM (Fresh Oil Batch)',
    inspector: 'Sous Chef Raju',
    lastChecked: 'Today 08:30 AM',
    status: 'Compliant',
  },
  {
    id: 'SAF-03',
    parameter: 'Hot Holding Buffet Gravy Temperature',
    category: 'Temperature Control',
    benchmark: '> 65.0 °C',
    currentReading: '72.4 °C (Bain-marie holding)',
    inspector: 'Service Supervisor Srinivas',
    lastChecked: 'Today 12:00 PM',
    status: 'Compliant',
  },
  {
    id: 'SAF-04',
    parameter: 'RO Purified Cooking Water TDS & Purity',
    category: 'Water & Hygiene',
    benchmark: '50 - 150 PPM',
    currentReading: '88 PPM (Safe for Cooking)',
    inspector: 'Lab Tech M. Rao',
    lastChecked: 'Yesterday 04:00 PM',
    status: 'Compliant',
  },
  {
    id: 'SAF-05',
    parameter: 'Headcaps, Aprons & Nail Hygiene Check',
    category: 'Staff Medical & Pest Control',
    benchmark: '100% Chef & Helper Staff',
    currentReading: '34/34 Staff Passed Morning Inspection',
    inspector: 'Master Chef Venkatesh',
    lastChecked: 'Today 07:15 AM',
    status: 'Compliant',
  },
];

export const CateringFoodSafety: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [audits, setAudits] = useSyncedCrmState<AuditItem>('catering-crm', 'food-safety', INITIAL_AUDITS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAudit, setEditingAudit] = useState<AuditItem | null>(null);
  const [viewingAuditId, setViewingAuditId] = useState<string | null>(null);
  const [deleteAuditId, setDeleteAuditId] = useState<string | null>(null);

  const [newAudit, setNewAudit] = useState({
    parameter: '',
    category: 'Temperature Control' as AuditItem['category'],
    benchmark: '',
    currentReading: '',
    inspector: 'Safety Supervisor',
    status: 'Compliant' as AuditItem['status'],
  });

  const handleAddAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAudit.parameter.trim()) return;

    const created: AuditItem = {
      id: `SAF-0${audits.length + 1}`,
      parameter: newAudit.parameter,
      category: newAudit.category,
      benchmark: newAudit.benchmark || 'FSSAI Pass Benchmark',
      currentReading: newAudit.currentReading || 'Pass Verified',
      inspector: newAudit.inspector || 'Duty Officer',
      lastChecked: 'Just now',
      status: newAudit.status,
    };

    setAudits(prev => [created, ...prev]);
    setShowAddModal(false);
    setNewAudit({
      parameter: '',
      category: 'Temperature Control',
      benchmark: '',
      currentReading: '',
      inspector: 'Safety Supervisor',
      status: 'Compliant',
    });
    onNotify?.(`Safety inspection logged for "${created.parameter}"!`);
  };

  const handleUpdateAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAudit) return;

    setAudits(prev => prev.map(a => a.id === editingAudit.id ? editingAudit : a));
    setEditingAudit(null);
    onNotify?.(`Inspection "${editingAudit.parameter}" updated!`);
  };

  const handleDeleteAudit = (id: string) => {
    const a = audits.find(item => item.id === id);
    setAudits(prev => prev.filter(item => item.id !== id));
    setDeleteAuditId(null);
    onNotify?.(`Inspection record for "${a?.parameter || id}" removed.`);
  };

  const viewingAudit = viewingAuditId ? audits.find((a) => a.id === viewingAuditId) || null : null;

  if (viewingAudit && !editingAudit) {
    return (
      <div className="space-y-5">
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => setViewingAuditId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B21B6] hover:underline cursor-pointer mb-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Safety Checks</span>
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-black text-[#1E1B4B]">{viewingAudit.parameter}</h2>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                viewingAudit.status === 'Compliant'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {viewingAudit.status}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">{viewingAudit.category}</p>
          </div>
          <button
            type="button"
            onClick={() => setEditingAudit(viewingAudit)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Check</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-gray-500">FSSAI Benchmark</span>
            <p className="text-sm font-extrabold text-gray-900 mt-1">{viewingAudit.benchmark}</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-gray-500">Current Reading</span>
            <p className="text-sm font-extrabold text-[#5B21B6] mt-1">{viewingAudit.currentReading}</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-gray-500">Checked By</span>
            <p className="text-sm font-extrabold text-gray-900 mt-1">{viewingAudit.inspector}</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-gray-500">Last Checked</span>
            <p className="text-sm font-extrabold text-gray-900 mt-1">{viewingAudit.lastChecked}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Hygiene & FSSAI Standards</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Food Safety & Kitchen Quality Audit</h2>
          <p className="text-xs text-[#64748B]">
            FSSAI compliance logs, walk-in cold room temps, cooking oil TPM tests, and water purity verification.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>+ Log Inspection</span>
          </button>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>FSSAI Certified 100%</span>
          </span>
        </div>
      </div>

      {/* Safety Scores */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Hygiene Audit Score</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">99.4%</p>
          <span className="text-[11px] text-gray-500">Gold Standard Kitchen</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Cooking Oil Freshness</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">14.2% TPM</p>
          <span className="text-[11px] text-emerald-600 font-semibold">Strictly well below 25% max</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Walk-in Chiller Temp</span>
          <p className="text-2xl font-black text-blue-600 mt-1">2.8 °C</p>
          <span className="text-[11px] text-gray-500">Target below 4.0 °C</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Staff Medical Certs</span>
          <p className="text-2xl font-black text-gray-800 mt-1">34/34 Staff</p>
          <span className="text-[11px] text-gray-500">Annual fitness tests current</span>
        </div>
      </div>

      {/* Audit Checklist */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs space-y-4">
        <h3 className="font-extrabold text-sm text-[#1E1B4B]">Daily Station-Wise Safety Inspection</h3>

        {/* Mobile Card View */}
        <div className="lg:hidden space-y-3">
          {audits.map((a) => (
            <div key={a.id} className="rounded-2xl border border-gray-200 bg-gray-50/50 p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-purple-50 text-[#5B21B6] text-[10px] font-bold mb-1">
                    {a.category}
                  </span>
                  <h4 className="font-extrabold text-sm text-[#1E1B4B]">{a.parameter}</h4>
                </div>
                <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  a.status === 'Compliant'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {a.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-white border border-gray-100 p-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">Benchmark</span>
                  <span className="font-bold text-gray-800">{a.benchmark}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">Reading</span>
                  <span className="font-bold text-[#5B21B6]">{a.currentReading}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">Checked By</span>
                  <span className="font-bold text-gray-800">{a.inspector}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">Time</span>
                  <span className="font-semibold text-gray-600">{a.lastChecked}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setViewingAuditId(a.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 text-[#5B21B6] border border-purple-200 text-[11px] font-bold cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingAudit(a)}
                  className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6] cursor-pointer"
                  title="Edit Audit"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteAuditId(a.id)}
                  className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600 cursor-pointer"
                  title="Delete Audit"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden lg:block overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Safety Parameter</th>
                <th className="p-3 font-bold">Category</th>
                <th className="p-3 font-bold">FSSAI Benchmark</th>
                <th className="p-3 font-bold">Current Log Reading</th>
                <th className="p-3 font-bold">Checked By</th>
                <th className="p-3 font-bold">Timestamp</th>
                <th className="p-3 font-bold text-center">Status</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {audits.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/60 transition">
                  <td className="p-3 font-bold text-[#1E1B4B]">{a.parameter}</td>
                  <td className="p-3 text-gray-600">{a.category}</td>
                  <td className="p-3 font-mono text-gray-700">{a.benchmark}</td>
                  <td className="p-3 font-bold text-[#5B21B6]">{a.currentReading}</td>
                  <td className="p-3 text-gray-700">{a.inspector}</td>
                  <td className="p-3 text-gray-500 text-[11px]">{a.lastChecked}</td>
                  <td className="p-3 text-center">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                      {a.status}
                    </span>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingAuditId(a.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-purple-50 text-[#5B21B6] hover:bg-purple-100 border border-purple-200 text-[11px] font-bold cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingAudit(a)}
                        className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6]"
                        title="Edit Audit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteAuditId(a.id)}
                        className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"
                        title="Delete Audit"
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

      {/* Add Audit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddAudit} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Log Safety Inspection</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Safety Parameter</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Free-flow Chilled Dairy Holding Temp"
                  value={newAudit.parameter}
                  onChange={e => setNewAudit({ ...newAudit, parameter: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Category</label>
                <select
                  value={newAudit.category}
                  onChange={e => setNewAudit({ ...newAudit, category: e.target.value as AuditItem['category'] })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                >
                  <option value="Temperature Control">Temperature Control</option>
                  <option value="Water & Hygiene">Water & Hygiene</option>
                  <option value="Oil & Cooking Quality">Oil & Cooking Quality</option>
                  <option value="Staff Medical & Pest Control">Staff Medical & Pest Control</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">FSSAI Benchmark</label>
                  <input
                    type="text"
                    placeholder="e.g. < 4.0 °C"
                    value={newAudit.benchmark}
                    onChange={e => setNewAudit({ ...newAudit, benchmark: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Current Reading</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 3.2 °C"
                    value={newAudit.currentReading}
                    onChange={e => setNewAudit({ ...newAudit, currentReading: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Inspector</label>
                  <input
                    type="text"
                    value={newAudit.inspector}
                    onChange={e => setNewAudit({ ...newAudit, inspector: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={newAudit.status}
                    onChange={e => setNewAudit({ ...newAudit, status: e.target.value as AuditItem['status'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Compliant">Compliant</option>
                    <option value="Action Needed">Action Needed</option>
                  </select>
                </div>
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
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Log Entry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Audit Modal */}
      {editingAudit && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdateAudit} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Safety Inspection ({editingAudit.id})</h3>
              <button
                type="button"
                onClick={() => setEditingAudit(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Safety Parameter</label>
                <input
                  type="text"
                  required
                  value={editingAudit.parameter}
                  onChange={e => setEditingAudit({ ...editingAudit, parameter: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Category</label>
                <select
                  value={editingAudit.category}
                  onChange={e => setEditingAudit({ ...editingAudit, category: e.target.value as AuditItem['category'] })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                >
                  <option value="Temperature Control">Temperature Control</option>
                  <option value="Water & Hygiene">Water & Hygiene</option>
                  <option value="Oil & Cooking Quality">Oil & Cooking Quality</option>
                  <option value="Staff Medical & Pest Control">Staff Medical & Pest Control</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Benchmark</label>
                  <input
                    type="text"
                    value={editingAudit.benchmark}
                    onChange={e => setEditingAudit({ ...editingAudit, benchmark: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Reading</label>
                  <input
                    type="text"
                    required
                    value={editingAudit.currentReading}
                    onChange={e => setEditingAudit({ ...editingAudit, currentReading: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Inspector</label>
                  <input
                    type="text"
                    value={editingAudit.inspector}
                    onChange={e => setEditingAudit({ ...editingAudit, inspector: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingAudit.status}
                    onChange={e => setEditingAudit({ ...editingAudit, status: e.target.value as AuditItem['status'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Compliant">Compliant</option>
                    <option value="Action Needed">Action Needed</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingAudit(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Inspection
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteAuditId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Delete Safety Log?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this safety audit record? This will be removed from your FSSAI audit trail.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteAuditId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteAudit(deleteAuditId)}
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
