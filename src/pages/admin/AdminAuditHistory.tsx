import React, { useState } from 'react';
import { 
  History, User, Clock, ShieldCheck, Filter, 
  FileEdit, AlertTriangle, ArrowRight, Search, Plus, Trash2, X, Edit2
} from 'lucide-react';
import { PaginatedTable } from '../../components/PaginatedTable';

interface AuditLog {
  id: string;
  action: string;
  category: 'Price Override' | 'Menu Edit' | 'Invoice Generated' | 'User Role Changed' | 'Discount Applied';
  performedBy: string;
  role: string;
  timestamp: string;
  ipAddress: string;
  details: string;
}

export function AdminAuditHistory() {
  const [logs, setLogs] = useState<AuditLog[]>([
    {
      id: 'AUD-901',
      action: 'Plate Price Override Approved',
      category: 'Price Override',
      performedBy: 'Srikanth Varma (Director)',
      role: 'Super Admin',
      timestamp: 'Today 02:40 PM',
      ipAddress: '182.74.192.4',
      details: 'Overrode standard Platinum buffet rate from ₹950 to ₹880 for Reddy Family 1,200 plate wedding.',
    },
    {
      id: 'AUD-902',
      action: 'Updated Begum Bazar Oil Mandi Rate',
      category: 'Price Override',
      performedBy: 'Naresh Goud (Procurement)',
      role: 'Procurement Officer',
      timestamp: 'Today 11:15 AM',
      ipAddress: '182.74.192.4',
      details: 'Updated Freedom Sunflower Oil wholesale benchmark from ₹135/L to ₹138/L.',
    },
    {
      id: 'AUD-903',
      action: 'GST Tax Invoice Dispatched',
      category: 'Invoice Generated',
      performedBy: 'Pooja Reddy (Accounts)',
      role: 'Accountant',
      timestamp: 'Today 09:30 AM',
      ipAddress: '182.74.192.12',
      details: 'Issued Invoice #INV-2026-0304 for ₹8,80,000 to Srikanth & Deepthi Wedding.',
    },
    {
      id: 'AUD-904',
      action: 'New Kitchen Staff Role Assigned',
      category: 'User Role Changed',
      performedBy: 'System Security Master',
      role: 'System Security',
      timestamp: 'Yesterday 05:20 PM',
      ipAddress: 'Internal System',
      details: 'Granted "Chef Manifest Read-Only" permission to tablet station #04.',
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingLog, setEditingLog] = useState<AuditLog | null>(null);
  const [deleteLogId, setDeleteLogId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<AuditLog, 'id' | 'timestamp' | 'ipAddress'>>({
    action: '',
    category: 'Price Override',
    performedBy: 'Super Admin',
    role: 'Super Admin',
    details: ''
  });

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.action.trim()) return;
    const newLog: AuditLog = {
      id: `AUD-${Math.floor(900 + Math.random() * 100)}`,
      ...formData,
      timestamp: 'Just now',
      ipAddress: '182.74.192.4'
    };
    setLogs([newLog, ...logs]);
    setShowAddModal(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLog || !editingLog.action.trim()) return;
    setLogs(logs.map(l => l.id === editingLog.id ? editingLog : l));
    setEditingLog(null);
  };

  const handleDelete = () => {
    if (!deleteLogId) return;
    setLogs(logs.filter(l => l.id !== deleteLogId));
    setDeleteLogId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Security & Audit Trail</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Change History & System Audit Ledger</h2>
          <p className="text-xs text-[#64748B]">
            Immutable log of price changes, contract discounts, menu alterations, invoice deletions & staff logins.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFormData({
                action: '',
                category: 'Price Override',
                performedBy: 'Super Admin',
                role: 'Super Admin',
                details: ''
              });
              setShowAddModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Audit Event</span>
          </button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-[#1E1B4B]">Recent Admin Activity Logs ({logs.length})</h3>
          <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
            Audit Retention: 7 Years
          </span>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Log ID</th>
                <th className="p-3 font-bold">Action & Category</th>
                <th className="p-3 font-bold">User & Role</th>
                <th className="p-3 font-bold">Timestamp</th>
                <th className="p-3 font-bold">IP Address</th>
                <th className="p-3 font-bold">Audit Details</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/60 transition">
                  <td className="p-3 font-mono font-bold text-[#5B21B6]">{l.id}</td>
                  <td className="p-3">
                    <p className="font-bold text-[#1E1B4B]">{l.action}</p>
                    <span className="text-[10px] font-bold text-gray-500">{l.category}</span>
                  </td>
                  <td className="p-3">
                    <p className="font-bold text-gray-800">{l.performedBy}</p>
                    <p className="text-[10px] text-[#5B21B6] font-semibold">{l.role}</p>
                  </td>
                  <td className="p-3 text-gray-600">{l.timestamp}</td>
                  <td className="p-3 font-mono text-gray-500">{l.ipAddress}</td>
                  <td className="p-3 text-gray-700 max-w-xs">{l.details}</td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingLog(l)}
                        className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                        title="Edit Entry"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteLogId(l.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Delete Entry"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Record Audit Event</h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Action Name</label>
                <input
                  type="text"
                  required
                  value={formData.action}
                  onChange={e => setFormData({ ...formData, action: e.target.value })}
                  placeholder="e.g. Tariff Revision Approved"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Category</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Price Override">Price Override</option>
                    <option value="Menu Edit">Menu Edit</option>
                    <option value="Invoice Generated">Invoice Generated</option>
                    <option value="User Role Changed">User Role Changed</option>
                    <option value="Discount Applied">Discount Applied</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Performed By</label>
                  <input
                    type="text"
                    required
                    value={formData.performedBy}
                    onChange={e => setFormData({ ...formData, performedBy: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Details</label>
                <textarea
                  rows={2}
                  required
                  value={formData.details}
                  onChange={e => setFormData({ ...formData, details: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Edit Audit Entry</h3>
              <button onClick={() => setEditingLog(null)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Action Name</label>
                <input
                  type="text"
                  required
                  value={editingLog.action}
                  onChange={e => setEditingLog({ ...editingLog, action: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Category</label>
                  <select
                    value={editingLog.category}
                    onChange={e => setEditingLog({ ...editingLog, category: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Price Override">Price Override</option>
                    <option value="Menu Edit">Menu Edit</option>
                    <option value="Invoice Generated">Invoice Generated</option>
                    <option value="User Role Changed">User Role Changed</option>
                    <option value="Discount Applied">Discount Applied</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Performed By</label>
                  <input
                    type="text"
                    required
                    value={editingLog.performedBy}
                    onChange={e => setEditingLog({ ...editingLog, performedBy: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Details</label>
                <textarea
                  rows={2}
                  required
                  value={editingLog.details}
                  onChange={e => setEditingLog({ ...editingLog, details: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLog(null)}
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

      {/* Delete Confirmation */}
      {deleteLogId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Audit Entry</h3>
            <p className="text-gray-600">Remove entry <span className="font-bold text-gray-900">{deleteLogId}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteLogId(null)}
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
