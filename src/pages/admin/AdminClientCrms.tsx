import { useEffect, useState } from 'react';
import { Database, RefreshCw, Search } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { CRM_PRODUCTS } from '../../data/content';
import { getModulesForCrm } from '../../data/crmModules';
import { PaginatedTable } from '../../components/PaginatedTable';

interface TenantSummary {
  id: string;
  name: string;
  slug: string;
  planId: string;
  active: boolean;
}

interface AdminCrmRecord {
  id: string;
  tenantId: string;
  crmId: string;
  moduleKey: string;
  code: string;
  status: string;
  data: Record<string, unknown>;
  mediaUrls?: string[];
  updatedAt: string;
  tenant?: { name: string; slug: string };
}

export function AdminClientCrms() {
  const [tenants, setTenants] = useState<TenantSummary[]>([]);
  const [records, setRecords] = useState<AdminCrmRecord[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<string>('all');
  const [selectedCrm, setSelectedCrm] = useState<string>('all');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        tenantId: selectedTenant,
        crmId: selectedCrm,
        moduleKey: selectedModule,
      });
      const res = await apiRequest<{
        tenants: TenantSummary[];
        records: AdminCrmRecord[];
      }>(`/api/admin/crm-records?${qs.toString()}`);
      setTenants(res.tenants || []);
      setRecords(res.records || []);
    } catch {
      // keep existing state on transient failure
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRecords();
  }, [selectedTenant, selectedCrm, selectedModule]);

  const moduleOptions =
    selectedCrm !== 'all' ? getModulesForCrm(selectedCrm) : [];

  const filtered = records.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      r.code.toLowerCase().includes(q) ||
      r.crmId.toLowerCase().includes(q) ||
      r.moduleKey.toLowerCase().includes(q) ||
      (r.tenant?.name || '').toLowerCase().includes(q) ||
      JSON.stringify(r.data).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E1B4B] flex items-center gap-2">
            <Database className="h-6 w-6 text-[#5B21B6]" />
            <span>Client CRM Data Explorer</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Inspect live operational data created and updated by subscribed customers across their CRMs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadRecords()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#DDD6FE] bg-white px-4 py-2 text-xs font-bold text-[#5B21B6] hover:bg-[#FAF8FF]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Refreshing...' : 'Refresh Live Data'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 rounded-2xl border border-[#EDE9FE] bg-white p-4 shadow-xs">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search code, client, data..."
            className="w-full rounded-xl border border-[#E2E8F0] pl-9 pr-3 py-2 text-xs"
          />
        </div>

        <select
          value={selectedTenant}
          onChange={(e) => setSelectedTenant(e.target.value)}
          className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs bg-white"
        >
          <option value="all">All Client Workspaces ({tenants.length})</option>
          {tenants.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          value={selectedCrm}
          onChange={(e) => {
            setSelectedCrm(e.target.value);
            setSelectedModule('all');
          }}
          className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs bg-white"
        >
          <option value="all">All CRMs</option>
          {CRM_PRODUCTS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={selectedModule}
          onChange={(e) => setSelectedModule(e.target.value)}
          disabled={selectedCrm === 'all'}
          className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs bg-white disabled:opacity-50"
        >
          <option value="all">All Modules</option>
          {moduleOptions.map((m) => (
            <option key={m.key} value={m.key}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#EDE9FE] bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <PaginatedTable defaultPageSize={10} className="w-full">
            <thead>
              <tr className="border-b border-[#EDE9FE] bg-[#FAF8FF] text-left text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Client Workspace</th>
                <th className="px-4 py-3">CRM & Module</th>
                <th className="px-4 py-3">Record Details</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EEFF] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#64748B]">
                    No live CRM records found for the selected filter yet.
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => {
                  const crmName = CRM_PRODUCTS.find((c) => c.id === rec.crmId)?.name || rec.crmId;
                  const summary = Object.entries(rec.data || {})
                    .slice(0, 4)
                    .map(([k, v]) => {
                      const formatted = Array.isArray(v)
                        ? `${v.length} items`
                        : typeof v === 'object' && v !== null
                        ? Object.entries(v as Record<string, unknown>)
                            .map(([subK, subV]) => `${subK}: ${String(subV)}`)
                            .join(', ')
                        : String(v);
                      return `${k}: ${formatted}`;
                    })
                    .join(' • ');
                  return (
                    <tr key={rec.id} className="hover:bg-[#FAF8FF]">
                      <td className="px-4 py-3 font-bold text-[#5B21B6]">{rec.code}</td>
                      <td className="px-4 py-3 font-semibold text-[#1E1B4B]">
                        {rec.tenant?.name || rec.tenantId}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#1E1B4B]">{crmName}</div>
                        <div className="text-[11px] text-[#64748B] capitalize">{rec.moduleKey}</div>
                      </td>
                      <td className="px-4 py-3 max-w-md truncate text-[#475569]" title={summary}>
                        {summary || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                          {rec.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">
                        {String(rec.updatedAt || '').slice(0, 16).replace('T', ' ')}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </PaginatedTable>
        </div>
      </div>
    </div>
  );
}
