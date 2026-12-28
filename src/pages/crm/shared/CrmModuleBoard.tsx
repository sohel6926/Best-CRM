import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit3, Trash2, X, Sparkles, CheckCircle2, Clock, Layers, Upload } from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { apiRequest } from '../../../lib/api';
import { uploadMediaFile } from '../../../lib/mediaUpload';
import { StockMovementModal } from '../../../components/StockMovementModal';
import { PurchaseWorkflowModal } from '../../../components/PurchaseWorkflowModal';

export interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'select';
  options?: string[];
  required?: boolean;
}

export interface ModuleConfig {
  title: string;
  subtitle: string;
  addLabel: string;
  statusOptions: string[];
  fields: FieldDef[];
  initialRows: Record<string, any>[];
}

function getStatusBadgeClass(status: string): string {
  const s = status.toLowerCase();
  if (['live', 'active', 'paid', 'settled', 'delivered', 'served', 'passed', 'achieved', 'present', 'ready', 'fresh', 'healthy', 'resolved', 'grn verified'].includes(s)) {
    return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
  }
  if (['prep', 'packing', 'processing', 'pending', 'low stock', 'in transit', 'late', 'cooking', 'baking', 'icing ready', 'waiting rider', 'on track', 'po issued', 'billing due', 'fefo today', 'loading'].includes(s)) {
    return 'bg-amber-100 text-amber-800 border border-amber-200';
  }
  if (['cancelled', 'expired lock', 'quarantined', 'action needed', 'absent', 'disputed', 'open', 'behind', 'out of stock'].includes(s)) {
    return 'bg-rose-100 text-rose-800 border border-rose-200';
  }
  return 'bg-purple-100 text-[#5B21B6] border border-purple-200';
}

export const CrmModuleBoard: React.FC<{
  config: ModuleConfig;
  crmId?: string;
  moduleKey?: string;
  onNotify?: (msg: string) => void;
}> = ({ config, crmId, moduleKey, onNotify }) => {
  const [rows, setRows] = useState<Record<string, any>[]>(config.initialRows);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingRow, setEditingRow] = useState<Record<string, any> | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  useEffect(() => {
    if (!crmId || !moduleKey) return;
    let active = true;
    void apiRequest<{
      records: Array<{ id: string; code: string; status: string; data: Record<string, any>; mediaUrls?: string[] }>;
    }>(`/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}`)
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res.records) && res.records.length > 0) {
          setRows(
            res.records.map((r) => ({
              ...r.data,
              id: r.id,
              code: r.code,
              status: r.status,
              mediaUrls: r.mediaUrls || [],
            }))
          );
        }
      })
      .catch(() => {
        // Keep initial state when backend is offline in preview mode
      });
    return () => {
      active = false;
    };
  }, [crmId, moduleKey]);

  const openAdd = () => {
    const initial: Record<string, any> = { status: config.statusOptions[0] || 'Active' };
    config.fields.forEach((f) => {
      initial[f.key] = f.type === 'number' ? 0 : f.options?.[0] || '';
    });
    setEditingRow(null);
    setForm(initial);
    setShowModal(true);
  };

  const openEdit = (row: Record<string, any>) => {
    setEditingRow(row);
    setForm({ ...row });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const { id: _id, code: _code, status, mediaUrls, ...dataFields } = form;

    if (editingRow) {
      setRows(rows.map((r) => (r.id === editingRow.id ? { ...editingRow, ...form } : r)));
      if (crmId && moduleKey && !String(editingRow.id).includes('-')) {
        void apiRequest(`/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}/${encodeURIComponent(editingRow.id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status, data: dataFields, mediaUrls: Array.isArray(mediaUrls) ? mediaUrls : [] }),
        }).catch(() => {});
      }
      onNotify?.(`Updated ${editingRow.id}`);
    } else {
      const tempId = `REC-${Math.floor(100 + Math.random() * 899)}`;
      const next = { id: tempId, ...form };
      setRows([next, ...rows]);
      if (crmId && moduleKey) {
        try {
          const res = await apiRequest<{ record: { id: string; code: string; status: string; data: Record<string, any>; mediaUrls?: string[] } }>(
            `/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}`,
            {
              method: 'POST',
              body: JSON.stringify({
                status: status || config.statusOptions[0] || 'Active',
                data: dataFields,
                mediaUrls: Array.isArray(mediaUrls) ? mediaUrls : [],
              }),
            }
          );
          setRows((prev) =>
            prev.map((r) =>
              r.id === tempId
                ? { ...res.record.data, id: res.record.id, code: res.record.code, status: res.record.status }
                : r
            )
          );
        } catch {
          // Keep optimistic record if backend is offline
        }
      }
      onNotify?.(`Added new record (${next.id})`);
    }
    setShowModal(false);
    setEditingRow(null);
  };

  const handleDelete = (id: string) => {
    setRows(rows.filter((r) => r.id !== id));
    if (crmId && moduleKey) {
      void apiRequest(`/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }).catch(() => {});
    }
    onNotify?.(`Removed ${id}`);
  };

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      const uploaded = await uploadMediaFile(file, 'crm');
      setForm((prev) => ({
        ...prev,
        mediaUrls: [...(Array.isArray(prev.mediaUrls) ? prev.mediaUrls : []), uploaded.publicUrl],
      }));
      onNotify?.('Attachment saved');
    } catch {
      onNotify?.('Unable to upload attachment right now');
    } finally {
      setUploadingMedia(false);
    }
  };

  const filtered = rows.filter((r) => {
    const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      Object.values(r).some((v) => String(v).toLowerCase().includes(q));
    return matchStatus && matchSearch;
  });

  const primaryStatus = config.statusOptions[0] || 'Active';
  const primaryCount = rows.filter((r) => r.status === primaryStatus).length;
  const attentionCount = rows.filter((r) =>
    ['pending', 'low stock', 'action needed', 'open', 'disputed', 'billing due', 'fefo today', 'late'].includes(
      String(r.status).toLowerCase()
    )
  ).length;

  return (
    <div className="space-y-5">
      {/* Rich Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EDE9FE] shadow-xs">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#4C1D95] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#1E1B4B]">{config.title}</h2>
            <p className="text-xs text-[#64748B] mt-0.5">{config.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {moduleKey === 'purchases' && (
            <button
              type="button"
              onClick={() => setShowPurchaseModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-white hover:bg-[#FAF8FF] px-3.5 py-2.5 text-xs font-bold text-[#5B21B6] shadow-xs cursor-pointer transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>3-Way Match (GRN / Bill / Pay)</span>
            </button>
          )}
          {moduleKey === 'inventory' && (
            <button
              type="button"
              onClick={() => setShowMovementModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-white hover:bg-[#FAF8FF] px-3.5 py-2.5 text-xs font-bold text-[#5B21B6] shadow-xs cursor-pointer transition"
            >
              <span>Stock In / Issue / Waste</span>
            </button>
          )}
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] px-4 py-2.5 text-xs font-bold text-white shadow-xs cursor-pointer transition"
          >
            <Plus className="w-4 h-4" />
            <span>{config.addLabel}</span>
          </button>
        </div>
      </div>

      {moduleKey === 'purchases' && (
        <PurchaseWorkflowModal
          open={showPurchaseModal}
          onClose={() => setShowPurchaseModal(false)}
          onNotify={onNotify}
        />
      )}

      {moduleKey === 'inventory' && (
        <StockMovementModal
          open={showMovementModal}
          onClose={() => setShowMovementModal(false)}
          items={rows.map((r) => ({
            id: String(r.id),
            name: String(r.item || r.name || r.id),
            currentStock: Number(r.stock ?? r.currentStock ?? 0),
            unit: String(r.unit || 'units'),
            folder: crmId || 'General',
          }))}
          onStockUpdated={(itemId, newStock) => {
            setRows((prev) =>
              prev.map((r) =>
                String(r.id) === itemId
                  ? { ...r, stock: newStock, currentStock: newStock }
                  : r
              )
            );
          }}
          onNotify={onNotify}
        />
      )}

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-gray-500">Total Records</span>
            <p className="text-xl font-black text-[#1E1B4B] mt-0.5">{rows.length}</p>
          </div>
          <Layers className="w-5 h-5 text-[#7C3AED]" />
        </div>
        <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-gray-500">{primaryStatus}</span>
            <p className="text-xl font-black text-emerald-600 mt-0.5">{primaryCount}</p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
        </div>
        <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-gray-500">Pending / Check</span>
            <p className="text-xl font-black text-amber-600 mt-0.5">{attentionCount}</p>
          </div>
          <Clock className="w-5 h-5 text-amber-500" />
        </div>
      </div>

      {/* Table Card */}
      <div className="rounded-2xl border border-[#EDE9FE] bg-white overflow-hidden shadow-xs">
        <div className="p-4 border-b border-[#EDE9FE] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAF8FF]/60">
          <div className="relative w-full sm:w-auto sm:min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search records..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#EDE9FE] bg-white"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['ALL', ...config.statusOptions].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                  statusFilter === st
                    ? 'bg-[#7C3AED] text-white shadow-2xs'
                    : 'bg-white border border-[#EDE9FE] text-gray-600 hover:bg-[#FAF8FF]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#FAF8FF] border-b border-[#EDE9FE] text-[10px] font-bold uppercase text-gray-600">
              <tr>
                <th className="p-3.5">ID</th>
                {config.fields.map((f) => (
                  <th key={f.key} className="p-3.5">{f.label}</th>
                ))}
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE9FE]">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-[#FAF8FF]/70 transition">
                  <td className="p-3.5 font-mono font-bold text-[#5B21B6]">
                    {row.code && !/^c[a-z0-9]{20,}$/i.test(String(row.code))
                      ? row.code
                      : /^c[a-z0-9]{20,}$/i.test(String(row.id))
                      ? `#${String(row.id).slice(-4).toUpperCase()}`
                      : row.id}
                  </td>
                  {config.fields.map((f, idx) => (
                    <td
                      key={f.key}
                      className={`p-3.5 ${idx === 0 ? 'font-bold text-[#1E1B4B]' : 'font-medium text-gray-700'}`}
                    >
                      {f.type === 'number' && String(f.label).includes('₹')
                        ? `₹${Number(row[f.key]).toLocaleString('en-IN')}`
                        : row[f.key]}
                    </td>
                  ))}
                  <td className="p-3.5 text-center">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${getStatusBadgeClass(String(row.status))}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(row.id)}
                      className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </PaginatedTable>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-[#1E1B4B]">
                {editingRow ? `Edit ${editingRow.id}` : config.addLabel}
              </h3>
              <button onClick={() => setShowModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              {config.fields.map((f) => {
                const isPhoneField =
                  /^(phone|mobile|whatsapp|contactPhone)$/i.test(f.key) ||
                  (/phone|mobile/i.test(f.label) && !/customer|name|&|\//i.test(f.label));
                return (
                  <div key={f.key}>
                    <label className="font-bold text-gray-700">{f.label}</label>
                    {f.type === 'select' && f.options ? (
                      <select
                        value={form[f.key] || ''}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                        className="w-full mt-1 p-2 border rounded-xl"
                      >
                        {f.options.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={isPhoneField ? 'tel' : f.type || 'text'}
                        inputMode={isPhoneField ? 'numeric' : undefined}
                        maxLength={isPhoneField ? 10 : undefined}
                        required={f.required !== false}
                        value={form[f.key] ?? ''}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            [f.key]: isPhoneField
                              ? e.target.value.replace(/\D/g, '').slice(0, 10)
                              : f.type === 'number'
                              ? Number(e.target.value)
                              : e.target.value,
                          })
                        }
                        className="w-full mt-1 p-2 border rounded-xl"
                      />
                    )}
                  </div>
                );
              })}
              <div>
                <label className="font-bold text-gray-700">Attach Photo / Document</label>
                <label className="mt-1 flex items-center gap-2 rounded-xl border border-dashed border-[#DDD6FE] bg-[#FAF8FF] px-3 py-2 cursor-pointer text-xs font-semibold text-[#5B21B6]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingMedia ? 'Saving...' : 'Upload File'}</span>
                  <input type="file" accept="image/*,.pdf" onChange={handleFileAttach} className="hidden" />
                </label>
                {Array.isArray(form.mediaUrls) && form.mediaUrls.length > 0 && (
                  <p className="mt-1 text-[11px] text-emerald-700 font-semibold">
                    {form.mediaUrls.length} file(s) attached
                  </p>
                )}
              </div>
              <div>
                <label className="font-bold text-gray-700">Status</label>
                <select
                  value={form.status || ''}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  {config.statusOptions.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-xl font-bold text-gray-600">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
