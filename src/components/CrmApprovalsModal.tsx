import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  ArrowLeft,
  Unlock,
  X,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/api';

interface ApprovalRequestRecord {
  id: string;
  code: string;
  type: string;
  reference: string;
  amount: number;
  requestedBy: string;
  backupApprover: string;
  reason: string;
  status: string;
  decidedBy?: string | null;
  createdAt?: string;
}

interface AccountingPeriodRecord {
  id: string;
  month: string;
  locked: boolean;
  gstSales: number;
  gstr1Ready: boolean;
  updatedAt?: string;
}

interface CrmApprovalsModalProps {
  open: boolean;
  onClose: () => void;
  canApprove: boolean;
  onNotify?: (msg: string) => void;
}

const APPROVAL_TYPES = [
  'Discount Override',
  'Emergency Purchase',
  'Customer Refund',
  'Credit Limit Override',
  'Write-Off / Wastage',
] as const;

export function CrmApprovalsModal({
  open,
  onClose,
  canApprove,
  onNotify,
}: CrmApprovalsModalProps) {
  const [approvals, setApprovals] = useState<ApprovalRequestRecord[]>([]);
  const [periods, setPeriods] = useState<AccountingPeriodRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'approvals' | 'periods'>('approvals');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Month lock form
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [lockMonthInput, setLockMonthInput] = useState(currentMonth);
  const [reopenTargetMonth, setReopenTargetMonth] = useState<string | null>(null);
  const [reopenReason, setReopenReason] = useState('');

  // Create form
  const [showCreate, setShowCreate] = useState(false);
  const [type, setType] = useState<string>(APPROVAL_TYPES[0]);
  const [reference, setReference] = useState('');
  const [amount, setAmount] = useState('1500');
  const [backupApprover, setBackupApprover] = useState('Owner');
  const [reason, setReason] = useState('');

  const fetchApprovals = async () => {
    setLoading(true);
    setError('');
    try {
      const [approvalsRes, periodsRes] = await Promise.all([
        apiRequest<{ approvals: ApprovalRequestRecord[] }>('/api/admin/approvals'),
        apiRequest<{ periods: AccountingPeriodRecord[] }>('/api/admin/approvals/periods'),
      ]);
      setApprovals(approvalsRes.approvals || []);
      setPeriods(periodsRes.periods || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load approvals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void fetchApprovals();
    }
  }, [open]);

  if (!open) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ approval: ApprovalRequestRecord }>(
        '/api/admin/approvals',
        {
          method: 'POST',
          body: JSON.stringify({
            type,
            reference: reference.trim(),
            amount: Number(amount),
            backupApprover: backupApprover.trim() || 'Owner',
            reason: reason.trim(),
          }),
        },
      );
      setApprovals((prev) => [res.approval, ...prev]);
      onNotify?.(`Approval request ${res.approval.code} submitted`);
      setReference('');
      setAmount('1500');
      setBackupApprover('Owner');
      setReason('');
      setShowCreate(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit approval request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecide = async (id: string, decision: 'Approved' | 'Rejected') => {
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ approval: ApprovalRequestRecord }>(
        `/api/admin/approvals/${encodeURIComponent(id)}/decide`,
        {
          method: 'POST',
          body: JSON.stringify({ decision }),
        },
      );
      setApprovals((prev) =>
        prev.map((a) => (a.id === res.approval.id ? res.approval : a)),
      );
      onNotify?.(`${res.approval.code} marked ${decision}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record decision');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLockMonth = async (monthToLock: string) => {
    if (!/^\d{4}-\d{2}$/.test(monthToLock)) {
      setError('Month must be in YYYY-MM format');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ period: AccountingPeriodRecord }>(
        `/api/admin/approvals/periods/${encodeURIComponent(monthToLock)}/lock`,
        { method: 'POST' },
      );
      setPeriods((prev) => {
        const exists = prev.some((p) => p.month === res.period.month);
        return exists
          ? prev.map((p) => (p.month === res.period.month ? res.period : p))
          : [res.period, ...prev];
      });
      onNotify?.(`Accounting period ${res.period.month} locked`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to lock period');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReopenMonth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenTargetMonth) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ period: AccountingPeriodRecord }>(
        `/api/admin/approvals/periods/${encodeURIComponent(reopenTargetMonth)}/reopen`,
        {
          method: 'POST',
          body: JSON.stringify({ reason: reopenReason.trim() }),
        },
      );
      setPeriods((prev) =>
        prev.map((p) => (p.month === res.period.month ? res.period : p)),
      );
      onNotify?.(`Accounting period ${res.period.month} reopened`);
      setReopenTargetMonth(null);
      setReopenReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reopen period');
    } finally {
      setSubmitting(false);
    }
  };

  const pendingCount = approvals.filter((a) => a.status === 'Pending').length;
  const approvedCount = approvals.filter((a) => a.status === 'Approved').length;
  const rejectedCount = approvals.filter((a) => a.status === 'Rejected').length;

  const badgeClass = (status: string) => {
    if (status === 'Approved') return 'bg-emerald-100 text-emerald-800';
    if (status === 'Rejected') return 'bg-rose-100 text-rose-800';
    return 'bg-amber-100 text-amber-800';
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] overflow-y-auto">
      <div className="sticky top-0 z-10 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6 shadow-2xs">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-[#FAF8FF] px-3 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#EDE9FE] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div className="flex items-center gap-2">
            {activeTab === 'approvals' && (
              <button
                type="button"
                onClick={() => setShowCreate((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showCreate ? 'Close Form' : 'Request Approval'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void fetchApprovals()}
              className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
        <div className="rounded-2xl bg-gradient-to-r from-[#1E1B4B] to-[#5B21B6] text-white p-5 sm:p-6 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black">Approvals &amp; Month Locks</h2>
            <p className="text-xs text-purple-200 mt-0.5">
              Request or approve discounts, urgent purchases, refunds, and month locks.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 px-4 sm:px-6 pt-3 border-b border-gray-200 bg-gray-50/60 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('approvals')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'approvals'
                ? 'border-purple-700 text-purple-800'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            Approval Requests ({pendingCount} Pending)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('periods')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'periods'
                ? 'border-purple-700 text-purple-800'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Month Lock &amp; Periods ({periods.filter((p) => p.locked).length} Locked)
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'approvals' ? (
            <>

          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
              <span className="text-[11px] font-bold text-amber-700 uppercase">Pending</span>
              <p className="text-lg font-black text-amber-900 mt-0.5">{pendingCount}</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
              <span className="text-[11px] font-bold text-emerald-700 uppercase">Approved</span>
              <p className="text-lg font-black text-emerald-900 mt-0.5">{approvedCount}</p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
              <span className="text-[11px] font-bold text-rose-700 uppercase">Rejected</span>
              <p className="text-lg font-black text-rose-900 mt-0.5">{rejectedCount}</p>
            </div>
          </div>

          {/* Create Request Form */}
          {showCreate && (
            <form
              onSubmit={handleCreate}
              className="rounded-xl border border-purple-200 bg-purple-50/50 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-purple-900 text-sm">New Approval Request</h4>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Request Type *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  >
                    {APPROVAL_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Reference (PO / Booking / Bill) *</label>
                  <input
                    required
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="e.g. PO-104 or EVT-209"
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Amount (₹) *</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Backup Approver</label>
                  <input
                    value={backupApprover}
                    onChange={(e) => setBackupApprover(e.target.value)}
                    placeholder="Owner / General Manager"
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-gray-700">Reason *</label>
                  <input
                    required
                    minLength={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Explain why approval is needed..."
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white font-bold disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          )}

          {/* Table */}
          <div className="rounded-xl border border-gray-200 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase">
                  <th className="py-2.5 px-3">Code</th>
                  <th className="py-2.5 px-3">Type &amp; Ref</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3">Requested By</th>
                  <th className="py-2.5 px-3">Reason</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading && approvals.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
                      Loading approval requests...
                    </td>
                  </tr>
                ) : approvals.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
                      No approval requests yet. Click &ldquo;Request Approval&rdquo; to submit one.
                    </td>
                  </tr>
                ) : (
                  approvals.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/70">
                      <td className="py-2.5 px-3 font-bold text-gray-900">{item.code}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-gray-900">{item.type}</div>
                        <div className="text-[11px] text-gray-500">{item.reference}</div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-gray-900">
                        ₹{Number(item.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-gray-800">{item.requestedBy}</div>
                        <div className="text-[11px] text-gray-500">
                          Backup: {item.backupApprover}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-gray-700 max-w-[220px] truncate" title={item.reason}>
                        {item.reason}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeClass(
                            item.status,
                          )}`}
                        >
                          {item.status}
                        </span>
                        {item.decidedBy && (
                          <div className="text-[10px] text-gray-500 mt-0.5">
                            by {item.decidedBy}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {item.status === 'Pending' && canApprove ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => void handleDecide(item.id, 'Approved')}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold transition cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => void handleDecide(item.id, 'Rejected')}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold transition cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-gray-400">
                            {item.status === 'Pending' ? 'Awaiting Owner' : 'Decided'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
            </>
          ) : (
            <div className="space-y-4">
              {canApprove && (
                <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-purple-900 text-sm">Lock Accounting Month</h4>
                    <p className="text-[11px] text-gray-600 mt-0.5">
                      Prevent backdated edits after GST / month-end closing.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="month"
                      value={lockMonthInput}
                      onChange={(e) => setLockMonthInput(e.target.value)}
                      className="p-2 border border-gray-200 rounded-lg bg-white text-xs font-semibold"
                    />
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleLockMonth(lockMonthInput)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-purple-700 hover:bg-purple-800 text-white font-bold disabled:opacity-60 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Lock Month
                    </button>
                  </div>
                </div>
              )}

              {reopenTargetMonth && (
                <form
                  onSubmit={handleReopenMonth}
                  className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-amber-900 text-sm">
                      Reopen Locked Period: {reopenTargetMonth}
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        setReopenTargetMonth(null);
                        setReopenReason('');
                      }}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <label className="font-bold text-gray-700">
                      Audit Reason (min 5 characters) *
                    </label>
                    <input
                      required
                      minLength={5}
                      value={reopenReason}
                      onChange={(e) => setReopenReason(e.target.value)}
                      placeholder="e.g. Late vendor GST credit note adjustment"
                      className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReopenTargetMonth(null);
                        setReopenReason('');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white font-bold text-gray-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold disabled:opacity-60"
                    >
                      {submitting ? 'Reopening...' : 'Confirm Reopen'}
                    </button>
                  </div>
                </form>
              )}

              <div className="rounded-xl border border-gray-200 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase">
                      <th className="py-2.5 px-3">Month</th>
                      <th className="py-2.5 px-3 text-right">GST Sales</th>
                      <th className="py-2.5 px-3">GSTR-1 Ready</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loading && periods.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-gray-500">
                          Loading accounting periods...
                        </td>
                      </tr>
                    ) : periods.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-gray-500">
                          No accounting periods recorded yet. Lock a month above to initialize.
                        </td>
                      </tr>
                    ) : (
                      periods.map((period) => (
                        <tr key={period.id} className="hover:bg-gray-50/70">
                          <td className="py-2.5 px-3 font-bold text-gray-900">{period.month}</td>
                          <td className="py-2.5 px-3 text-right font-semibold text-gray-800">
                            ₹{Number(period.gstSales || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                period.gstr1Ready
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {period.gstr1Ready ? 'Ready' : 'Pending'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                period.locked
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {period.locked ? (
                                <>
                                  <Lock className="w-3 h-3" />
                                  Locked
                                </>
                              ) : (
                                <>
                                  <Unlock className="w-3 h-3" />
                                  Open
                                </>
                              )}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {canApprove ? (
                              period.locked ? (
                                <button
                                  type="button"
                                  disabled={submitting}
                                  onClick={() => {
                                    setReopenTargetMonth(period.month);
                                    setReopenReason('');
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold transition cursor-pointer"
                                >
                                  <Unlock className="w-3.5 h-3.5" />
                                  Reopen
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={submitting}
                                  onClick={() => void handleLockMonth(period.month)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold transition cursor-pointer"
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                  Lock
                                </button>
                              )
                            ) : (
                              <span className="text-[11px] text-gray-400">Owner Only</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
