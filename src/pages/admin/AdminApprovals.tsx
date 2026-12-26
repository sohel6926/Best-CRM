import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';
import {
  CheckCircle2,
  Lock,
  Unlock,
  FileSpreadsheet,
  Receipt,
  Split,
  ShieldCheck,
  AlertCircle,
  Plus,
  X,
} from 'lucide-react';
import { useRbac } from '../../context/RbacContext';

interface ApprovalRequest {
  id: string;
  type: 'Low Margin Quote' | 'Refund' | 'Credit Note' | 'Emergency PO' | 'Vendor Recovery';
  reference: string;
  amount: number;
  requestedBy: string;
  backupApprover: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

interface MonthPeriod {
  month: string;
  locked: boolean;
  gstSales: number;
  gstr1Ready: boolean;
}

const DEMO_APPROVALS: ApprovalRequest[] = [
  { id: 'APR-101', type: 'Low Margin Quote', reference: 'QT-2026-089', amount: 185000, requestedBy: 'Sales Manager', backupApprover: 'Founder / Owner', reason: '1,200-pax repeat corporate wedding discount (12% off rack)', status: 'Pending' },
  { id: 'APR-102', type: 'Emergency PO', reference: 'PO-2026-412', amount: 34200, requestedBy: 'Kitchen Store', backupApprover: 'Finance Head', reason: 'Urgent pure desi ghee & saffron lot for weekend muhurtham', status: 'Pending' },
  { id: 'APR-103', type: 'Credit Note', reference: 'CN-2026-019', amount: 6500, requestedBy: 'Accounts Desk', backupApprover: 'Owner', reason: '50 plates reduced in final headcount confirmation', status: 'Approved' },
];

const DEMO_PERIODS: MonthPeriod[] = [
  { month: 'October 2026', locked: true, gstSales: 412000, gstr1Ready: true },
  { month: 'November 2026', locked: true, gstSales: 486000, gstr1Ready: true },
  { month: 'December 2026', locked: false, gstSales: 244260, gstr1Ready: false },
];

export function AdminApprovals() {
  const { currentRole, canPerformAction, maskAmount } = useRbac();
  const [tab, setTab] = useState<'inbox' | 'closing' | 'split'>('inbox');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const [requests, setRequests] = useState<ApprovalRequest[]>(DEMO_APPROVALS);

  useEffect(() => {
    void Promise.all([
      apiRequest<{ approvals: Array<Record<string, unknown>> }>('/api/admin/approvals'),
      apiRequest<{ periods: Array<Record<string, unknown>> }>('/api/admin/approvals/periods'),
    ])
      .then(([aprRes, perRes]) => {
        if (Array.isArray(aprRes.approvals) && aprRes.approvals.length > 0) {
          setRequests(
            aprRes.approvals.map((a) => ({
              id: String(a.id),
              type: (a.type as ApprovalRequest['type']) || 'Low Margin Quote',
              reference: String(a.reference || ''),
              amount: Number(a.amount || 0),
              requestedBy: String(a.requestedBy || ''),
              backupApprover: String(a.backupApprover || 'Owner'),
              reason: String(a.reason || ''),
              status: (a.status as ApprovalRequest['status']) || 'Pending',
            }))
          );
        }
        if (Array.isArray(perRes.periods) && perRes.periods.length > 0) {
          setPeriods(
            perRes.periods.map((p) => ({
              month: String(p.month || ''),
              locked: Boolean(p.locked),
              gstSales: Number(p.gstSales || 0),
              gstr1Ready: Boolean(p.gstr1Ready ?? true),
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const [periods, setPeriods] = useState<MonthPeriod[]>(DEMO_PERIODS);

  const [splitBillTotal, setSplitBillTotal] = useState(10000);
  const [splitA, setSplitA] = useState(40);
  const [splitB, setSplitB] = useState(35);
  const [splitC, setSplitC] = useState(25);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newReq, setNewReq] = useState({
    type: 'Credit Note' as ApprovalRequest['type'],
    reference: '',
    amount: 5000,
    reason: '',
  });

  const handleDecision = (id: string, decision: 'Approved' | 'Rejected') => {
    if (!canPerformAction('Approve')) {
      notify(`Role "${currentRole}" does not have Approve permission!`);
      return;
    }
    setRequests(requests.map((r) => (r.id === id ? { ...r, status: decision } : r)));
    void apiRequest(`/api/admin/approvals/${encodeURIComponent(id)}/decide`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    }).catch(() => {});
    notify(`Request ${id} marked ${decision} by ${currentRole}`);
  };

  const togglePeriodLock = (month: string) => {
    if (!canPerformAction('Approve')) {
      notify('Only Owner / Super Admin / Accounts Manager can lock or reopen periods.');
      return;
    }
    const target = periods.find((p) => p.month === month);
    const nextLocked = target ? !target.locked : true;
    setPeriods(periods.map((p) => (p.month === month ? { ...p, locked: nextLocked } : p)));
    void apiRequest(
      `/api/admin/approvals/periods/${encodeURIComponent(month)}/${nextLocked ? 'lock' : 'reopen'}`,
      {
        method: 'POST',
        body: JSON.stringify({ reason: 'Admin period status update' }),
      }
    ).catch(() => {});
    notify(`Updated period lock for ${month}`);
  };

  const exportGstr1 = (month: string) => {
    const csv = `Month,GST Sales,Status\n${month},${periods.find((p) => p.month === month)?.gstSales || 0},GSTR-1 Ready`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GSTR1-${month.replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported GSTR-1 CSV for ${month}`);
  };

  const handleAddRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReq.reference.trim()) return;
    const tempId = `APR-${Math.floor(200 + Math.random() * 799)}`;
    setRequests([
      {
        id: tempId,
        ...newReq,
        requestedBy: currentRole,
        backupApprover: 'Owner',
        status: 'Pending',
      },
      ...requests,
    ]);
    void apiRequest<{ approval: { id: string } }>('/api/admin/approvals', {
      method: 'POST',
      body: JSON.stringify({
        type: newReq.type,
        reference: newReq.reference,
        amount: Number(newReq.amount),
        reason: newReq.reason,
      }),
    })
      .then((res) => {
        if (res.approval?.id) {
          setRequests((prev) =>
            prev.map((r) => (r.id === tempId ? { ...r, id: res.approval.id } : r))
          );
        }
      })
      .catch(() => {});
    setShowAddModal(false);
    notify('Submitted to Approvals Inbox');
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#1E1B4B] px-4 py-2.5 text-xs font-bold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">
            Point 16, 17 & 18 — Approvals, Month Lock & GST
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-[#1E1B4B]">
            Approvals Inbox, Period Lock & Bill Splits
          </h1>
          <p className="text-xs text-[#64748B]">
            Centralized approvals with backup approver, credit notes, refunds, bill splitting, and GSTR-1 export.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('inbox')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'inbox' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 inline mr-1.5" />
            <span>Inbox ({requests.filter((r) => r.status === 'Pending').length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('closing')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'closing' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <Lock className="w-3.5 h-3.5 inline mr-1.5" />
            <span>Period Lock</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('split')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'split' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <Split className="w-3.5 h-3.5 inline mr-1.5" />
            <span>Bill Split</span>
          </button>
        </div>
      </div>

      {/* Approvals Inbox */}
      {tab === 'inbox' && (
        <div className="rounded-2xl border border-[#EDE9FE] bg-white shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#EDE9FE] flex justify-between items-center bg-[#FAF8FF]/60">
            <h2 className="text-sm font-bold text-[#1E1B4B]">Pending & Resolved Approvals</h2>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Raise Credit / Refund</span>
            </button>
          </div>
          <div className="divide-y divide-[#EDE9FE]">
            {requests.map((r) => (
              <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF8FF]/50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#5B21B6]">{r.id}</span>
                    <span className="rounded-md bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800">
                      {r.type}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        r.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-[#1E1B4B]">{r.reference}</div>
                  <div className="text-xs text-gray-600">{r.reason}</div>
                  <div className="text-[10px] text-gray-400">
                    Requested by: {r.requestedBy} • Backup Approver: {r.backupApprover}
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="text-right">
                    <div className="text-[10px] text-gray-400 uppercase font-bold">Amount</div>
                    <div className="text-sm font-black text-[#1E1B4B]">{maskAmount(r.amount)}</div>
                  </div>
                  {r.status === 'Pending' && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDecision(r.id, 'Approved')}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecision(r.id, 'Rejected')}
                        className="rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-700 cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Month Lock & GSTR-1 */}
      {tab === 'closing' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {periods.map((p) => (
            <div key={p.month} className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#1E1B4B]">{p.month}</h3>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                    p.locked ? 'bg-slate-100 text-slate-800' : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {p.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  <span>{p.locked ? 'Locked' : 'Open'}</span>
                </span>
              </div>
              <div className="text-xs text-gray-500">
                Taxable Turnover: <strong className="text-[#1E1B4B]">{maskAmount(p.gstSales)}</strong>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => togglePeriodLock(p.month)}
                  className="flex-1 rounded-xl border border-[#EDE9FE] py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#FAF8FF] cursor-pointer"
                >
                  {p.locked ? 'Reopen Month' : 'Lock Month'}
                </button>
                <button
                  type="button"
                  onClick={() => exportGstr1(p.month)}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#7C3AED] py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>GSTR-1</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bill Split Calculator (40 / 35 / 25%) */}
      {tab === 'split' && (
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-6 shadow-xs space-y-4 max-w-2xl">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
            <Receipt className="w-4 h-4 text-[#7C3AED]" />
            <span>Split One Expense Bill Across Multiple Events</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="font-bold text-gray-700">Total Bill (₹)</label>
              <input
                type="number"
                value={splitBillTotal}
                onChange={(e) => setSplitBillTotal(Number(e.target.value))}
                className="w-full mt-1 p-2 border rounded-xl font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700">EVT-0014 (%)</label>
              <input
                type="number"
                value={splitA}
                onChange={(e) => setSplitA(Number(e.target.value))}
                className="w-full mt-1 p-2 border rounded-xl"
              />
              <div className="mt-1 font-bold text-[#5B21B6]">₹{Math.round((splitBillTotal * splitA) / 100).toLocaleString('en-IN')}</div>
            </div>
            <div>
              <label className="font-bold text-gray-700">EVT-0015 (%)</label>
              <input
                type="number"
                value={splitB}
                onChange={(e) => setSplitB(Number(e.target.value))}
                className="w-full mt-1 p-2 border rounded-xl"
              />
              <div className="mt-1 font-bold text-[#5B21B6]">₹{Math.round((splitBillTotal * splitB) / 100).toLocaleString('en-IN')}</div>
            </div>
            <div>
              <label className="font-bold text-gray-700">EVT-0016 (%)</label>
              <input
                type="number"
                value={splitC}
                onChange={(e) => setSplitC(Number(e.target.value))}
                className="w-full mt-1 p-2 border rounded-xl"
              />
              <div className="mt-1 font-bold text-[#5B21B6]">₹{Math.round((splitBillTotal * splitC) / 100).toLocaleString('en-IN')}</div>
            </div>
          </div>
          {splitA + splitB + splitC !== 100 && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600">
              <AlertCircle className="w-4 h-4" />
              <span>Split percentages must equal 100% (currently {splitA + splitB + splitC}%).</span>
            </div>
          )}
          <button
            type="button"
            disabled={splitA + splitB + splitC !== 100}
            onClick={() => notify('Bill split posted across 3 events!')}
            className="rounded-xl bg-[#7C3AED] disabled:opacity-50 px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Post Split to Event P&L
          </button>
        </div>
      )}

      {/* Raise Request Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-[#1E1B4B]">Raise Credit Note / Refund</h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleAddRequest} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Type</label>
                <select
                  value={newReq.type}
                  onChange={(e) => setNewReq({ ...newReq, type: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="Credit Note">Credit Note</option>
                  <option value="Refund">Refund</option>
                  <option value="Vendor Recovery">Vendor Recovery</option>
                  <option value="Low Margin Quote">Low Margin Quote</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700">Reference *</label>
                <input
                  type="text"
                  required
                  value={newReq.reference}
                  onChange={(e) => setNewReq({ ...newReq, reference: e.target.value })}
                  placeholder="e.g. INV-2026-099"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={newReq.amount}
                  onChange={(e) => setNewReq({ ...newReq, amount: Number(e.target.value) })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Reason *</label>
                <textarea
                  rows={2}
                  required
                  value={newReq.reason}
                  onChange={(e) => setNewReq({ ...newReq, reason: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded-xl font-bold text-gray-600">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold">
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
