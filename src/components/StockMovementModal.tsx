import React, { useEffect, useState } from 'react';
import {
  ArrowDownUp,
  History,
  PlusCircle,
  ArrowLeft,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { uploadMediaFile } from '../lib/mediaUpload';

export interface MovementItemOption {
  id: string;
  name: string;
  currentStock: number;
  unit: string;
  folder?: string;
}

interface StockMovementRow {
  id: string;
  type: string;
  qty: number;
  wasteReason?: string | null;
  reference: string;
  evidenceUrl?: string | null;
  createdBy: string;
  createdAt: string;
  item?: { name: string; code: string; baseUom: string };
}

const WASTE_REASONS = [
  'Spoilage / Expired',
  'Overcooked / Burnt',
  'Spillage in Kitchen',
  'Customer Leftover',
  'Prep Trim / Peel',
  'Pest / Contamination',
  'Cold Storage Failure',
  'Packaging Damage',
  'Quality Rejection',
  'Over-Production',
  'Return Unusable',
  'Measuring Error',
  'Transit Damage',
  'Other',
];

interface StockMovementModalProps {
  open: boolean;
  onClose: () => void;
  items: MovementItemOption[];
  onStockUpdated?: (itemId: string, newStock: number) => void;
  onNotify?: (msg: string) => void;
}

export function StockMovementModal({
  open,
  onClose,
  items,
  onStockUpdated,
  onNotify,
}: StockMovementModalProps) {
  const [tab, setTab] = useState<'record' | 'history'>('record');
  const [selectedItemId, setSelectedItemId] = useState<string>(items[0]?.id || '');
  const [type, setType] = useState<'GRN' | 'Issue' | 'Waste' | 'Return' | 'Adjust'>('GRN');
  const [qty, setQty] = useState<number>(1);
  const [wasteReason, setWasteReason] = useState<string>(WASTE_REASONS[0]);
  const [reference, setReference] = useState<string>('');
  const [evidenceUrl, setEvidenceUrl] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [movements, setMovements] = useState<StockMovementRow[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (open && items.length > 0 && !items.some((i) => i.id === selectedItemId)) {
      setSelectedItemId(items[0].id);
    }
  }, [open, items, selectedItemId]);

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await apiRequest<{ movements: StockMovementRow[] }>('/api/admin/items/movements');
      setMovements(res.movements || []);
    } catch {
      // keep existing rows if offline
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (open && tab === 'history') {
      void loadHistory();
    }
  }, [open, tab]);

  if (!open) return null;

  const selectedItem = items.find((i) => i.id === selectedItemId) || items[0];

  const handleEvidenceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadMediaFile(file, 'crm');
      setEvidenceUrl(res.publicUrl);
      onNotify?.('Photo proof attached');
    } catch {
      setError('Unable to upload photo right now');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    setError('');

    if (qty <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }
    if ((type === 'Issue' || type === 'Waste') && selectedItem.currentStock < qty) {
      setError(`Insufficient stock for ${selectedItem.name} (available: ${selectedItem.currentStock} ${selectedItem.unit})`);
      return;
    }

    setSubmitting(true);
    const delta = type === 'Issue' || type === 'Waste' ? -qty : qty;
    const optimisticNewStock = Math.max(0, selectedItem.currentStock + delta);

    try {
      const res = await apiRequest<{
        movement: StockMovementRow;
        updatedItem: { currentStock: number };
      }>('/api/admin/items/movements', {
        method: 'POST',
        body: JSON.stringify({
          itemId: selectedItem.id,
          itemName: selectedItem.name,
          unit: selectedItem.unit,
          folder: selectedItem.folder || 'General',
          initialStock: selectedItem.currentStock,
          type,
          qty: Number(qty),
          wasteReason: type === 'Waste' ? wasteReason : undefined,
          reference: reference.trim() || `${type} Entry`,
          evidenceUrl: evidenceUrl || undefined,
        }),
      });

      const finalStock = res.updatedItem?.currentStock ?? optimisticNewStock;
      onStockUpdated?.(selectedItem.id, finalStock);
      setMovements((prev) => [res.movement, ...prev]);
      onNotify?.(`${type} recorded for ${selectedItem.name} (${qty} ${selectedItem.unit})`);
      setReference('');
      setEvidenceUrl('');
      setTab('history');
    } catch (err) {
      if (err instanceof Error && err.message.includes('Failed to fetch')) {
        onStockUpdated?.(selectedItem.id, optimisticNewStock);
        setMovements((prev) => [
          {
            id: `MOV-${Date.now()}`,
            type,
            qty: Number(qty),
            wasteReason: type === 'Waste' ? wasteReason : undefined,
            reference: reference.trim() || `${type} Entry`,
            createdBy: 'Current User',
            createdAt: new Date().toISOString(),
            item: { name: selectedItem.name, code: selectedItem.id, baseUom: selectedItem.unit },
          },
          ...prev,
        ]);
        onNotify?.(`${type} recorded (${qty} ${selectedItem.unit})`);
        setReference('');
        setTab('history');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to record stock movement');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] overflow-y-auto">
      <div className="sticky top-0 z-10 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6 shadow-2xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-[#FAF8FF] px-3 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#EDE9FE] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <span className="text-xs font-bold text-[#5B21B6]">Stock In / Out &amp; Waste</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 sm:p-6">
        <div className="rounded-2xl border border-[#DDD6FE] bg-white p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="border-b border-[#EDE9FE] pb-3">
          <h2 className="text-lg font-extrabold text-[#1E1B4B] flex items-center gap-2">
            <ArrowDownUp className="h-5 w-5 text-[#5B21B6]" />
            <span>Stock Movements &amp; Waste Control</span>
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Record stock added, stock used in kitchen, or wasted items with reason.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('record')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
              tab === 'record'
                ? 'bg-[#5B21B6] text-white'
                : 'bg-[#FAF8FF] text-[#475569] hover:text-[#1E1B4B]'
            }`}
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Record Movement</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
              tab === 'history'
                ? 'bg-[#5B21B6] text-white'
                : 'bg-[#FAF8FF] text-[#475569] hover:text-[#1E1B4B]'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Movement History</span>
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {tab === 'record' ? (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-[#1E1B4B] mb-1">Select Item *</label>
              <select
                value={selectedItem?.id || ''}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="w-full rounded-xl border border-[#DDD6FE] px-3 py-2.5 bg-white text-sm"
              >
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.currentStock} {item.unit})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#1E1B4B] mb-1">Movement Type *</label>
                <select
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as 'GRN' | 'Issue' | 'Waste' | 'Return' | 'Adjust')
                  }
                  className="w-full rounded-xl border border-[#DDD6FE] px-3 py-2.5 bg-white text-sm"
                >
                  <option value="GRN">Add Stock (GRN / Purchase)</option>
                  <option value="Issue">Issue to Kitchen / Event</option>
                  <option value="Waste">Log Waste / Spoilage</option>
                  <option value="Return">Return to Store</option>
                  <option value="Adjust">Physical Count Adjust</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#1E1B4B] mb-1">
                  Quantity ({selectedItem?.unit || 'units'}) *
                </label>
                <input
                  type="number"
                  min={0.1}
                  step="any"
                  required
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#DDD6FE] px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            {type === 'Waste' && (
              <div>
                <label className="block font-bold text-[#1E1B4B] mb-1">
                  Waste Reason (Mandatory) *
                </label>
                <select
                  value={wasteReason}
                  onChange={(e) => setWasteReason(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD6FE] px-3 py-2.5 bg-white text-sm"
                >
                  {WASTE_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block font-bold text-[#1E1B4B] mb-1">Reference / Note *</label>
              <input
                type="text"
                required
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. Morning GRN, Event #104, Kitchen Shift"
                className="w-full rounded-xl border border-[#DDD6FE] px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block font-bold text-[#1E1B4B] mb-1">Attach Photo Proof</label>
              <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#DDD6FE] bg-[#FAF8FF] px-3.5 py-2 cursor-pointer font-semibold text-[#5B21B6]">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'Saving...' : evidenceUrl ? 'Photo Attached' : 'Upload Photo'}</span>
                <input type="file" accept="image/*,.pdf" onChange={handleEvidenceUpload} className="hidden" />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="w-full rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? 'Saving Movement...' : 'Save Stock Movement'}
            </button>
          </form>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#64748B]">Latest stock movements</span>
              <button
                type="button"
                onClick={() => void loadHistory()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] px-3 py-1.5 text-xs font-bold text-[#5B21B6]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {movements.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DDD6FE] bg-[#FAF8FF] p-6 text-center text-xs text-[#64748B]">
                No stock movements recorded yet.
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                {movements.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#1E1B4B]">
                        {m.item?.name || 'Inventory Item'} •{' '}
                        <span className="text-[#5B21B6]">{m.type}</span> ({m.qty}{' '}
                        {m.item?.baseUom || ''})
                      </p>
                      <p className="text-[#475569] mt-0.5">
                        {m.reference}
                        {m.wasteReason ? ` • Waste: ${m.wasteReason}` : ''} • By {m.createdBy}
                      </p>
                    </div>
                    <span className="text-[11px] text-[#64748B] shrink-0">
                      {String(m.createdAt || '').slice(0, 16).replace('T', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
