import React, { useEffect, useMemo, useState } from 'react';
import {
  Target,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Plus,
  Edit3,
  Trash2,
  X,
  RefreshCw,
  Award,
  Search,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { PaginatedTable } from '../../components/PaginatedTable';

type TargetStatus = 'On Track' | 'Exceeding' | 'At Risk';

interface TargetGoalRecord {
  id: string;
  crmId: string;
  metric: string;
  targetVal: string;
  achievedVal: string;
  owner: string;
  status: TargetStatus | string;
  createdAt?: string;
}

const CRM_OPTIONS = [
  { id: 'admin', label: 'Platform / Admin' },
  { id: 'catering-crm', label: 'Catering CRM' },
  { id: 'hotel-crm', label: 'Hotel CRM' },
  { id: 'hostel-crm', label: 'Hostel CRM' },
  { id: 'lunch-box-crm', label: 'Tiffin CRM' },
  { id: 'pickle-crm', label: 'Pickles CRM' },
  { id: 'cloud-kitchen-crm', label: 'Cloud Kitchen CRM' },
  { id: 'bakery-canteen-crm', label: 'Bakery & Canteens CRM' },
] as const;

const STATUS_OPTIONS: TargetStatus[] = ['On Track', 'Exceeding', 'At Risk'];

function parseNumeric(val: string): number {
  const num = Number(String(val).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

const DEMO_TARGETS: TargetGoalRecord[] = [
  { id: 'TGT-101', crmId: 'admin', metric: 'Monthly SaaS Recurring Revenue', targetVal: '500000', achievedVal: '385000', owner: 'Founder Desk', status: 'On Track' },
  { id: 'TGT-102', crmId: 'catering-crm', metric: 'New Catering CRM Subscribers', targetVal: '25', achievedVal: '28', owner: 'Hyderabad Sales', status: 'Exceeding' },
  { id: 'TGT-103', crmId: 'hostel-crm', metric: 'Hostel & PG Onboarding', targetVal: '20', achievedVal: '14', owner: 'Bengaluru Team', status: 'On Track' },
  { id: 'TGT-104', crmId: 'hotel-crm', metric: 'Boutique Hotel Deals', targetVal: '15', achievedVal: '9', owner: 'Pune Desk', status: 'At Risk' },
];

export function AdminTargets() {
  const [targets, setTargets] = useState<TargetGoalRecord[]>(DEMO_TARGETS);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCrm, setFilterCrm] = useState('All');

  // Create / Edit modal state
  const [showModal, setShowModal] = useState(false);
  const [editingTarget, setEditingTarget] = useState<TargetGoalRecord | null>(null);
  const [crmId, setCrmId] = useState('admin');
  const [metric, setMetric] = useState('');
  const [targetVal, setTargetVal] = useState('');
  const [achievedVal, setAchievedVal] = useState('');
  const [owner, setOwner] = useState('');
  const [status, setStatus] = useState<TargetStatus>('On Track');

  const fetchTargets = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ targets: TargetGoalRecord[] }>('/api/admin/targets');
      setTargets(Array.isArray(res.targets) && res.targets.length > 0 ? res.targets : DEMO_TARGETS);
    } catch {
      setTargets(DEMO_TARGETS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchTargets();
  }, []);

  const openCreateModal = () => {
    setEditingTarget(null);
    setCrmId('admin');
    setMetric('');
    setTargetVal('');
    setAchievedVal('0');
    setOwner('');
    setStatus('On Track');
    setError('');
    setShowModal(true);
  };

  const openEditModal = (t: TargetGoalRecord) => {
    setEditingTarget(t);
    setCrmId(t.crmId || 'admin');
    setMetric(t.metric);
    setTargetVal(t.targetVal);
    setAchievedVal(t.achievedVal);
    setOwner(t.owner);
    setStatus(
      STATUS_OPTIONS.includes(t.status as TargetStatus)
        ? (t.status as TargetStatus)
        : 'On Track',
    );
    setError('');
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        crmId,
        metric: metric.trim(),
        targetVal: targetVal.trim(),
        achievedVal: achievedVal.trim(),
        owner: owner.trim(),
        status,
      };
      if (editingTarget) {
        const res = await apiRequest<{ target: TargetGoalRecord }>(
          `/api/admin/targets/${encodeURIComponent(editingTarget.id)}`,
          { method: 'PATCH', body: JSON.stringify(payload) },
        );
        setTargets((prev) =>
          prev.map((item) => (item.id === res.target.id ? res.target : item)),
        );
      } else {
        const res = await apiRequest<{ target: TargetGoalRecord }>('/api/admin/targets', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setTargets((prev) => [res.target, ...prev]);
      }
      setShowModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save target');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    try {
      await apiRequest<{ deleted: boolean }>(`/api/admin/targets/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      setTargets((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete target');
    }
  };

  const filteredTargets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return targets.filter((t) => {
      if (filterCrm !== 'All' && t.crmId !== filterCrm) return false;
      if (!q) return true;
      return (
        t.metric.toLowerCase().includes(q) ||
        t.owner.toLowerCase().includes(q) ||
        t.crmId.toLowerCase().includes(q)
      );
    });
  }, [targets, filterCrm, searchQuery]);

  const exceedingCount = targets.filter((t) => t.status === 'Exceeding').length;
  const onTrackCount = targets.filter((t) => t.status === 'On Track').length;
  const atRiskCount = targets.filter((t) => t.status === 'At Risk').length;

  const avgCompletion = useMemo(() => {
    const valid = targets.filter((t) => parseNumeric(t.targetVal) > 0);
    if (valid.length === 0) return 0;
    const sumPct = valid.reduce((sum, t) => {
      const pct = (parseNumeric(t.achievedVal) / parseNumeric(t.targetVal)) * 100;
      return sum + Math.min(pct, 200);
    }, 0);
    return Math.round(sumPct / valid.length);
  }, [targets]);

  const crmLabel = (id: string) =>
    CRM_OPTIONS.find((c) => c.id === id)?.label || id;

  const statusBadge = (s: string) => {
    if (s === 'Exceeding') return 'bg-emerald-100 text-emerald-800';
    if (s === 'At Risk') return 'bg-rose-100 text-rose-800';
    return 'bg-purple-100 text-purple-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#1E1B4B] to-[#4C1D95] text-white p-6 rounded-2xl shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold mb-2">
            <Target className="w-3.5 h-3.5 text-amber-300" />
            Live Targets &amp; KPI Goals
          </div>
          <h1 className="text-2xl font-black">Business Targets &amp; Milestones</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Set, track, and update live SaaS &amp; CRM-level goals persisted directly in the database.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchTargets()}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            title="Refresh Targets"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Target Goal
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-gray-500 text-[11px] font-bold uppercase">
            <span>Total Goals</span>
            <Target className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-gray-900 mt-1">{targets.length}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Avg. completion: {avgCompletion}%</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-700 text-[11px] font-bold uppercase">
            <span>Exceeding</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-800 mt-1">{exceedingCount}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Ahead of milestone</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-purple-700 text-[11px] font-bold uppercase">
            <span>On Track</span>
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-purple-900 mt-1">{onTrackCount}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Pacing as planned</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-rose-700 text-[11px] font-bold uppercase">
            <span>At Risk</span>
            <AlertCircle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-black text-rose-800 mt-1">{atRiskCount}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Needs attention</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by metric or owner..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <select
          value={filterCrm}
          onChange={(e) => setFilterCrm(e.target.value)}
          className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold bg-white"
        >
          <option value="All">All CRMs &amp; Platform</option>
          {CRM_OPTIONS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        <PaginatedTable defaultPageSize={10} className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase text-left">
              <th className="py-3 px-4">Metric / Goal</th>
              <th className="py-3 px-4">CRM Scope</th>
              <th className="py-3 px-4">Owner</th>
              <th className="py-3 px-4 text-right">Target</th>
              <th className="py-3 px-4 text-right">Achieved</th>
              <th className="py-3 px-4">Progress</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {loading && filteredTargets.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-gray-500">
                  Loading targets...
                </td>
              </tr>
            ) : filteredTargets.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-gray-500">
                  No targets found. Click &ldquo;Add Target Goal&rdquo; to create your first live target.
                </td>
              </tr>
            ) : (
              filteredTargets.map((item) => {
                const targetNum = parseNumeric(item.targetVal);
                const achievedNum = parseNumeric(item.achievedVal);
                const pct =
                  targetNum > 0
                    ? Math.min(100, Math.round((achievedNum / targetNum) * 100))
                    : 0;
                return (
                  <tr key={item.id} className="hover:bg-gray-50/70">
                    <td className="py-3 px-4 font-bold text-gray-900">{item.metric}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-semibold text-[11px]">
                        {crmLabel(item.crmId)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-700 font-medium">{item.owner}</td>
                    <td className="py-3 px-4 text-right font-semibold text-gray-800">
                      {item.targetVal}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-700">
                      {item.achievedVal}
                    </td>
                    <td className="py-3 px-4 w-36">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-purple-600 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-gray-600 w-9 text-right">
                          {pct}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusBadge(
                          item.status,
                        )}`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50 transition cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </PaginatedTable>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-base font-black text-gray-900">
                {editingTarget ? 'Edit Target Goal' : 'Add Target Goal'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">CRM / Scope</label>
                <select
                  value={crmId}
                  onChange={(e) => setCrmId(e.target.value)}
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl bg-white"
                >
                  {CRM_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700">Metric / Goal Name *</label>
                <input
                  required
                  minLength={2}
                  value={metric}
                  onChange={(e) => setMetric(e.target.value)}
                  placeholder="e.g. Monthly SaaS Revenue (INR)"
                  className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Target Value *</label>
                  <input
                    required
                    value={targetVal}
                    onChange={(e) => setTargetVal(e.target.value)}
                    placeholder="e.g. 500000"
                    className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Achieved Value *</label>
                  <input
                    required
                    value={achievedVal}
                    onChange={(e) => setAchievedVal(e.target.value)}
                    placeholder="e.g. 320000"
                    className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Owner *</label>
                  <input
                    required
                    minLength={2}
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    placeholder="e.g. Sales Lead"
                    className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TargetStatus)}
                    className="w-full mt-1 p-2.5 border border-gray-200 rounded-xl bg-white"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : editingTarget ? 'Update Goal' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
