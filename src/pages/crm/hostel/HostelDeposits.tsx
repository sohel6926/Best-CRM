import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  ShieldCheck, AlertCircle, CheckCircle2, Clock, 
  FileText, Download, DollarSign, ArrowRight, Printer,
  Plus, Edit3, Trash2, X, Save
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface DepositCheckout {
  id: string;
  residentName: string;
  roomBed: string;
  joiningDate: string;
  noticeGivenDate: string;
  vacatingDate: string;
  initialDepositPaid: number;
  unpaidPowerDeduction: number;
  damageDeduction: number;
  damageNotes: string;
  netRefundPayable: number;
  status: 'Serving Notice (30 Days)' | 'Inspection Done' | 'Refund Settled & Cleared';
  noDuesIssued: boolean;
}

export const HostelDeposits: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [checkouts, setCheckouts] = useSyncedCrmState<DepositCheckout>('hostel-crm', 'deposits', [
    {
      id: 'dep-1',
      residentName: 'Saurabh Jha',
      roomBed: 'Room 102 - Bed C',
      joiningDate: '01 Jan 2025',
      noticeGivenDate: '01 Nov 2026',
      vacatingDate: '30 Nov 2026',
      initialDepositPaid: 17000, // 2 months rent
      unpaidPowerDeduction: 650,
      damageDeduction: 500,
      damageNotes: 'Lost room wardrobe brass key',
      netRefundPayable: 15850,
      status: 'Inspection Done',
      noDuesIssued: false
    },
    {
      id: 'dep-2',
      residentName: 'Megha Reddy',
      roomBed: 'Room 202 - Bed C',
      joiningDate: '15 Mar 2025',
      noticeGivenDate: '10 Nov 2026',
      vacatingDate: '10 Dec 2026',
      initialDepositPaid: 18000,
      unpaidPowerDeduction: 0,
      damageDeduction: 0,
      damageNotes: 'None, room in perfect order',
      netRefundPayable: 18000,
      status: 'Serving Notice (30 Days)',
      noDuesIssued: false
    },
    {
      id: 'dep-3',
      residentName: 'Anil Deshmukh',
      roomBed: 'Room 104 - Bed B',
      joiningDate: '10 Aug 2024',
      noticeGivenDate: '15 Oct 2026',
      vacatingDate: '15 Nov 2026',
      initialDepositPaid: 16000,
      unpaidPowerDeduction: 820,
      damageDeduction: 0,
      damageNotes: 'Checked out cleanly',
      netRefundPayable: 15180,
      status: 'Refund Settled & Cleared',
      noDuesIssued: true
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCheckout, setEditingCheckout] = useState<DepositCheckout | null>(null);
  const [deleteCheckoutId, setDeleteCheckoutId] = useState<string | null>(null);

  const [newNotice, setNewNotice] = useState({
    residentName: '',
    roomBed: 'Room 101 - Bed A',
    joiningDate: '01 Jan 2025',
    noticeGivenDate: 'Today',
    vacatingDate: '30 Days Later',
    initialDepositPaid: 16000,
    unpaidPowerDeduction: 0,
    damageDeduction: 0,
    damageNotes: 'Standard room handover',
    status: 'Serving Notice (30 Days)' as DepositCheckout['status'],
  });

  const handleAddNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotice.residentName.trim()) return;

    const net = Number(newNotice.initialDepositPaid) - Number(newNotice.unpaidPowerDeduction) - Number(newNotice.damageDeduction);

    const created: DepositCheckout = {
      id: `dep-${Date.now()}`,
      residentName: newNotice.residentName,
      roomBed: newNotice.roomBed || 'Room 101 - Bed A',
      joiningDate: newNotice.joiningDate,
      noticeGivenDate: newNotice.noticeGivenDate,
      vacatingDate: newNotice.vacatingDate,
      initialDepositPaid: Number(newNotice.initialDepositPaid) || 16000,
      unpaidPowerDeduction: Number(newNotice.unpaidPowerDeduction) || 0,
      damageDeduction: Number(newNotice.damageDeduction) || 0,
      damageNotes: newNotice.damageNotes,
      netRefundPayable: Math.max(0, net),
      status: newNotice.status,
      noDuesIssued: false,
    };

    setCheckouts(prev => [created, ...prev]);
    setShowAddModal(false);
    setNewNotice({
      residentName: '',
      roomBed: 'Room 101 - Bed A',
      joiningDate: '01 Jan 2025',
      noticeGivenDate: 'Today',
      vacatingDate: '30 Days Later',
      initialDepositPaid: 16000,
      unpaidPowerDeduction: 0,
      damageDeduction: 0,
      damageNotes: 'Standard room handover',
      status: 'Serving Notice (30 Days)',
    });
    onNotify?.(`30-day move-out notice logged for ${created.residentName}!`);
  };

  const handleUpdateCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCheckout) return;

    const net = Number(editingCheckout.initialDepositPaid) - Number(editingCheckout.unpaidPowerDeduction) - Number(editingCheckout.damageDeduction);
    const updated = { ...editingCheckout, netRefundPayable: Math.max(0, net) };

    setCheckouts(prev => prev.map(c => c.id === updated.id ? updated : c));
    setEditingCheckout(null);
    onNotify?.(`Move-out clearance for ${updated.residentName} updated!`);
  };

  const handleDeleteCheckout = (id: string) => {
    const c = checkouts.find(item => item.id === id);
    setCheckouts(prev => prev.filter(item => item.id !== id));
    setDeleteCheckoutId(null);
    onNotify?.(`Deposit checkout record for ${c?.residentName || id} removed.`);
  };

  const settleRefund = (id: string) => {
    setCheckouts(prev => 
      prev.map(c => c.id === id ? { ...c, status: 'Refund Settled & Cleared', noDuesIssued: true } : c)
    );
    onNotify?.("Deposit refund processed via UPI & No-Dues Certificate generated!");
  };

  const totalHeldDeposits = 120 * 16000; // ≈ ₹19.2 Lakhs in total deposit reserve

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Security Deposit Ledger & Move-Out Clearance</h2>
            <p className="text-sm text-gray-500">Track 30-day notice periods, audit room damages/meter dues, and issue official No-Dues Certificates</p>
          </div>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold shadow-sm"
        >
          + Log 30-Day Vacating Notice
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Total Security Deposit Reserve</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">₹{totalHeldDeposits.toLocaleString()}</div>
          <div className="text-[11px] text-purple-600 mt-0.5">2 months rent advance reserve</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Beds on 30-Day Notice</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">
            {checkouts.filter(c => c.status !== 'Refund Settled & Cleared').length} Beds
          </div>
          <div className="text-[11px] text-amber-700 mt-0.5 font-medium">Available for next month pre-booking</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Pending Refund Outflows</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            ₹{checkouts.filter(c => c.status !== 'Refund Settled & Cleared').reduce((s, c) => s + c.netRefundPayable, 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-gray-500 mt-0.5">Post damage & power audit</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Dispute Resolution Rate</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">99.4%</div>
          <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">Transparent itemized deductions</div>
        </div>
      </div>

      {/* Checkout Ledger */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-purple-50">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
            Vacating Residents & No-Dues Audits ({checkouts.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-purple-50/70 text-purple-900 font-semibold border-b border-purple-100">
              <tr>
                <th className="py-3 px-4">Resident</th>
                <th className="py-3 px-4">Room & Bed</th>
                <th className="py-3 px-4">Notice Date</th>
                <th className="py-3 px-4">Vacating Date</th>
                <th className="py-3 px-4 text-right">Initial Deposit</th>
                <th className="py-3 px-4 text-right">Deductions</th>
                <th className="py-3 px-4 text-right">Net Refund Due</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Settlement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {checkouts.map(c => {
                const totalDeductions = c.unpaidPowerDeduction + c.damageDeduction;
                return (
                  <tr key={c.id} className="hover:bg-purple-50/30 transition-all">
                    <td className="py-3.5 px-4 font-bold text-gray-900">{c.residentName}</td>
                    <td className="py-3.5 px-4 font-semibold text-purple-900">{c.roomBed}</td>
                    <td className="py-3.5 px-4 text-gray-500">{c.noticeGivenDate}</td>
                    <td className="py-3.5 px-4 text-gray-900 font-bold">{c.vacatingDate}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-gray-800">₹{c.initialDepositPaid.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-right">
                      {totalDeductions > 0 ? (
                        <div>
                          <span className="font-bold text-red-600">- ₹{totalDeductions}</span>
                          <div className="text-[10px] text-gray-400">{c.damageNotes}</div>
                        </div>
                      ) : (
                        <span className="text-emerald-600 font-medium">₹0</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-extrabold text-purple-950">
                      ₹{c.netRefundPayable.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        c.status === 'Refund Settled & Cleared' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        c.status === 'Inspection Done' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                        'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {!c.noDuesIssued ? (
                          <button 
                            onClick={() => settleRefund(c.id)}
                            className="px-2.5 py-1 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-[11px] font-bold shadow-sm"
                          >
                            Clear & Settle
                          </button>
                        ) : (
                          <button 
                            onClick={() => { window.print(); onNotify?.(`Printed No-Dues Certificate for ${c.residentName}`); }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
                          >
                            <FileText className="w-3.5 h-3.5" /> No-Dues
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setEditingCheckout(c)}
                          className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6]"
                          title="Edit Clearance"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteCheckoutId(c.id)}
                          className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </PaginatedTable>
        </div>
      </div>

      {/* Add Move-Out Notice Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddNotice} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Log 30-Day Move-Out Notice</h3>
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
                  <label className="font-bold text-gray-700 block mb-1">Resident Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Saurabh Jha"
                    value={newNotice.residentName}
                    onChange={e => setNewNotice({ ...newNotice, residentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Room & Bed</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Room 102 - Bed C"
                    value={newNotice.roomBed}
                    onChange={e => setNewNotice({ ...newNotice, roomBed: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Notice Date</label>
                  <input
                    type="text"
                    placeholder="Today"
                    value={newNotice.noticeGivenDate}
                    onChange={e => setNewNotice({ ...newNotice, noticeGivenDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Vacating Date</label>
                  <input
                    type="text"
                    placeholder="30 Dec 2026"
                    value={newNotice.vacatingDate}
                    onChange={e => setNewNotice({ ...newNotice, vacatingDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Deposit (₹)</label>
                  <input
                    type="number"
                    value={newNotice.initialDepositPaid}
                    onChange={e => setNewNotice({ ...newNotice, initialDepositPaid: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Power Due (₹)</label>
                  <input
                    type="number"
                    value={newNotice.unpaidPowerDeduction}
                    onChange={e => setNewNotice({ ...newNotice, unpaidPowerDeduction: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Damage (₹)</label>
                  <input
                    type="number"
                    value={newNotice.damageDeduction}
                    onChange={e => setNewNotice({ ...newNotice, damageDeduction: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Damage / Handover Audit Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Wardrobe key handover, wall paint inspection"
                  value={newNotice.damageNotes}
                  onChange={e => setNewNotice({ ...newNotice, damageNotes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Notice Status</label>
                <select
                  value={newNotice.status}
                  onChange={e => setNewNotice({ ...newNotice, status: e.target.value as DepositCheckout['status'] })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                >
                  <option value="Serving Notice (30 Days)">Serving Notice (30 Days)</option>
                  <option value="Inspection Done">Inspection Done</option>
                  <option value="Refund Settled & Cleared">Refund Settled & Cleared</option>
                </select>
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
                Log Notice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Move-Out Notice Modal */}
      {editingCheckout && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdateCheckout} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Move-Out Audit</h3>
              <button
                type="button"
                onClick={() => setEditingCheckout(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Resident</label>
                  <input
                    type="text"
                    required
                    value={editingCheckout.residentName}
                    onChange={e => setEditingCheckout({ ...editingCheckout, residentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Room & Bed</label>
                  <input
                    type="text"
                    required
                    value={editingCheckout.roomBed}
                    onChange={e => setEditingCheckout({ ...editingCheckout, roomBed: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Initial Deposit (₹)</label>
                  <input
                    type="number"
                    value={editingCheckout.initialDepositPaid}
                    onChange={e => setEditingCheckout({ ...editingCheckout, initialDepositPaid: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Power Deduct (₹)</label>
                  <input
                    type="number"
                    value={editingCheckout.unpaidPowerDeduction}
                    onChange={e => setEditingCheckout({ ...editingCheckout, unpaidPowerDeduction: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Damage Deduct (₹)</label>
                  <input
                    type="number"
                    value={editingCheckout.damageDeduction}
                    onChange={e => setEditingCheckout({ ...editingCheckout, damageDeduction: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Damage Audit Notes</label>
                <input
                  type="text"
                  value={editingCheckout.damageNotes}
                  onChange={e => setEditingCheckout({ ...editingCheckout, damageNotes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Status</label>
                <select
                  value={editingCheckout.status}
                  onChange={e => setEditingCheckout({ ...editingCheckout, status: e.target.value as DepositCheckout['status'] })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                >
                  <option value="Serving Notice (30 Days)">Serving Notice (30 Days)</option>
                  <option value="Inspection Done">Inspection Done</option>
                  <option value="Refund Settled & Cleared">Refund Settled & Cleared</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCheckout(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Clearance
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteCheckoutId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Delete Move-Out Record?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to remove this move-out checkout ledger entry?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCheckoutId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteCheckout(deleteCheckoutId)}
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
