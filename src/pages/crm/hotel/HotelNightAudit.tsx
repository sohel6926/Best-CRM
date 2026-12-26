import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Moon, TrendingUp, CheckCircle2, DollarSign, 
  BarChart3, RefreshCw, Printer, ShieldCheck, ArrowRight, Plus, Edit3, Trash2, X
} from 'lucide-react';

export const HotelNightAudit: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [auditDate, setAuditDate] = useState('26 Nov 2026 (Day Close)');
  const [auditStatus, setAuditStatus] = useState<'Pending Midnight Run' | 'Audit Completed & Locked'>('Pending Midnight Run');
  const [checklist, setChecklist] = useSyncedCrmState('hotel-crm', 'night-audit', [
    { id: 'aud-1', title: 'Room Tariff Auto-Posting', desc: 'Post room charges and 12%/18% GST to 34 active guest room folios', status: 'Verified & Ready' },
    { id: 'aud-2', title: 'In-Room Dining KOT Balancing', desc: 'Match all kitchen orders with room charge slips and restaurant POS drawer', status: 'Balanced (₹32,450)' },
    { id: 'aud-3', title: 'Front Desk Cashier Drawer Reconciliation', desc: 'Cash in drawer matches UPI & Card swipe settlement receipts', status: 'Zero Variance' },
    { id: 'aud-4', title: 'No-Show & Cancellation Charge Posting', desc: 'Identify 2 guaranteed OTA no-shows and apply 1-night cancellation tariff', status: 'Executed' },
    { id: 'aud-5', title: 'Police / CID Form C Guest Submissions', desc: 'Sync international traveler register with government portal for foreign guests', status: 'Submitted & Cleared' },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  const [newItem, setNewItem] = useState({ title: '', desc: '', status: 'Pending Verification' });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.title) return;
    setChecklist([...checklist, { id: `aud-${Date.now()}`, ...newItem }]);
    setShowAddModal(false);
    onNotify?.("Audit checklist item added!");
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setChecklist(prev => prev.map(c => c.id === editingItem.id ? editingItem : c));
    setEditingItem(null);
    onNotify?.("Audit item updated!");
  };

  const handleDelete = () => {
    if (!deleteItemId) return;
    setChecklist(prev => prev.filter(c => c.id !== deleteItemId));
    setDeleteItemId(null);
    onNotify?.("Audit item removed!");
  };

  // Key hospitality metrics
  const totalRooms = 40;
  const occupiedRooms = 34;
  const occupancyPercent = 85;
  const totalRoomRevenue = 138600;
  const totalFoodBeverageRevenue = 32450;
  const totalLaundryOtherRevenue = 8400;
  const totalGrossDayRevenue = totalRoomRevenue + totalFoodBeverageRevenue + totalLaundryOtherRevenue;

  const adr = Math.round(totalRoomRevenue / occupiedRooms); // Average Daily Rate: ₹4,076
  const revPar = Math.round(totalRoomRevenue / totalRooms); // RevPAR: ₹3,465

  const runMidnightRollover = () => {
    setAuditStatus('Audit Completed & Locked');
    onNotify?.("Midnight Room Posting & Flash Financial Audit successfully locked & archived!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Moon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Day-End Closing & Daily Earnings Report</h2>
            <p className="text-sm text-gray-500">Daily cash collection summary, room earnings, average room rates, and tax totals</p>
          </div>
        </div>

        <div className="flex gap-2">
          {auditStatus === 'Pending Midnight Run' ? (
            <button 
              onClick={runMidnightRollover}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <RefreshCw className="w-4 h-4" /> Close Day & Generate Report
            </button>
          ) : (
            <span className="px-3 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Day Book Closed & Balanced
            </span>
          )}

          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Audit Step
          </button>
          <button 
            onClick={() => { window.print(); onNotify?.("Manager Daily Flash Revenue Summary Printed"); }}
            className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-[#5B21B6] border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Print Summary
          </button>
        </div>
      </div>

      {/* KPI Headline Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Occupancy Rate</div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-1">{occupancyPercent}%</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">{occupiedRooms} of {totalRooms} rooms occupied</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Average Daily Rate (ADR)</div>
          <div className="text-3xl font-extrabold text-[#5B21B6] mt-1">₹{adr.toLocaleString()}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">Average revenue per occupied room</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">RevPAR (Rev Per Available Room)</div>
          <div className="text-3xl font-extrabold text-purple-950 mt-1">₹{revPar.toLocaleString()}</div>
          <div className="text-[11px] text-purple-600 mt-0.5 font-medium">+14.2% vs last week benchmark</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Total Daily Gross Inflow</div>
          <div className="text-3xl font-extrabold text-gray-900 mt-1">₹{totalGrossDayRevenue.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">Rooms + Dining + Cabs</div>
        </div>
      </div>

      {/* Night Audit Verification Checklist */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-purple-100">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
            Automated Night Audit Verification Checklist ({auditDate})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[650px]">
            <thead>
              <tr className="bg-purple-50/70 text-[10px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
                <th className="py-2.5 px-3">Audit Step</th>
                <th className="py-2.5 px-3">Verification Details</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50 text-xs">
              {checklist.map((step) => (
                <tr key={step.id} className="hover:bg-purple-50/30 transition">
                  <td className="py-3 px-3 font-bold text-gray-900">{step.title}</td>
                  <td className="py-3 px-3 text-[11px] text-gray-600">{step.desc}</td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-lg border border-emerald-200">
                      {step.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingItem(step)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                        title="Edit Step"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteItemId(step.id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                        title="Delete Step"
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Add Night Audit Step</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Checklist Title</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={newItem.title} onChange={e => setNewItem({ ...newItem, title: e.target.value })} placeholder="e.g. Minibar Consumption Ledger" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Description</label>
                <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={newItem.desc} onChange={e => setNewItem({ ...newItem, desc: e.target.value })} placeholder="Details on verification..." />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Status</label>
                <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={newItem.status} onChange={e => setNewItem({ ...newItem, status: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Add Step</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Edit Audit Step</h3>
              <button onClick={() => setEditingItem(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Title</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingItem.title} onChange={e => setEditingItem({ ...editingItem, title: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Description</label>
                <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingItem.desc} onChange={e => setEditingItem({ ...editingItem, desc: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Status</label>
                <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingItem.status} onChange={e => setEditingItem({ ...editingItem, status: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingItem(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteItemId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Remove Checklist Item?</h3>
            <p className="text-xs text-gray-500 mt-1">This item will be removed from the daily audit sheet.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteItemId(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};