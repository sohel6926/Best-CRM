import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Plus,
  RefreshCw,
  ShieldAlert,
  ArrowLeft,
  ShoppingCart,
  Upload,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { uploadMediaFile } from '../lib/mediaUpload';

interface PurchaseOrderRecord {
  id: string;
  code: string;
  eventRef: string;
  vendor: string;
  itemSummary: string;
  orderedQty: number;
  deliveredQty: number;
  acceptedQty: number;
  rejectedQty: number;
  poAmount: number;
  billAmount: number;
  billPhotoUrl?: string | null;
  stage: string;
  emergencyReason?: string | null;
}

interface PurchaseWorkflowModalProps {
  open: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

export function PurchaseWorkflowModal({
  open,
  onClose,
  onNotify,
}: PurchaseWorkflowModalProps) {
  const [orders, setOrders] = useState<PurchaseOrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [activeAction, setActiveAction] = useState<{
    po: PurchaseOrderRecord;
    mode: 'grn' | 'bill';
  } | null>(null);

  // Create PO form
  const [eventRef, setEventRef] = useState('');
  const [vendor, setVendor] = useState('');
  const [itemSummary, setItemSummary] = useState('');
  const [orderedQty, setOrderedQty] = useState(50);
  const [poAmount, setPoAmount] = useState(10000);
  const [emergencyReason, setEmergencyReason] = useState('');

  // GRN form
  const [deliveredQty, setDeliveredQty] = useState(50);
  const [acceptedQty, setAcceptedQty] = useState(50);
  const [rejectedQty, setRejectedQty] = useState(0);

  // Bill form
  const [billAmount, setBillAmount] = useState(10000);
  const [billPhotoUrl, setBillPhotoUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ purchaseOrders: PurchaseOrderRecord[] }>(
        '/api/admin/purchases'
      );
      setOrders(res.purchaseOrders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load purchase orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void loadOrders();
    }
  }, [open]);

  if (!open) return null;

  const handleCreatePo = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiRequest<{ purchaseOrder: PurchaseOrderRecord }>(
        '/api/admin/purchases',
        {
          method: 'POST',
          body: JSON.stringify({
            eventRef: eventRef.trim() || 'General Kitchen',
            vendor: vendor.trim(),
            itemSummary: itemSummary.trim(),
            orderedQty: Number(orderedQty),
            poAmount: Number(poAmount),
            emergencyReason: emergencyReason.trim() || undefined,
          }),
        }
      );
      setOrders((prev) => [res.purchaseOrder, ...prev]);
      setShowCreate(false);
      setEventRef('');
      setVendor('');
      setItemSummary('');
      setEmergencyReason('');
      onNotify?.(`PO ${res.purchaseOrder.code} issued`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to issue PO');
    }
  };

  const handleRecordGrn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAction) return;
    setError('');
    try {
      const res = await apiRequest<{ purchaseOrder: PurchaseOrderRecord }>(
        `/api/admin/purchases/${encodeURIComponent(activeAction.po.id)}/grn`,
        {
          method: 'POST',
          body: JSON.stringify({
            deliveredQty: Number(deliveredQty),
            acceptedQty: Number(acceptedQty),
            rejectedQty: Number(rejectedQty),
          }),
        }
      );
      setOrders((prev) =>
        prev.map((o) => (o.id === res.purchaseOrder.id ? res.purchaseOrder : o))
      );
      setActiveAction(null);
      onNotify?.(`GRN verified for ${res.purchaseOrder.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'GRN verification failed');
    }
  };

  const handleBillUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadMediaFile(file, 'invoices');
      setBillPhotoUrl(uploaded.publicUrl);
    } catch {
      setError('Unable to attach bill photo');
    } finally {
      setUploading(false);
    }
  };

  const handlePostBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAction) return;
    setError('');
    try {
      const res = await apiRequest<{
        purchaseOrder: PurchaseOrderRecord;
        mismatch: boolean;
      }>(`/api/admin/purchases/${encodeURIComponent(activeAction.po.id)}/bill`, {
        method: 'POST',
        body: JSON.stringify({
          billAmount: Number(billAmount),
          billPhotoUrl: billPhotoUrl || undefined,
        }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === res.purchaseOrder.id ? res.purchaseOrder : o))
      );
      setActiveAction(null);
      setBillPhotoUrl('');
      onNotify?.(
        res.mismatch
          ? `${res.purchaseOrder.code} placed on Hold - Variance (Approval required)`
          : `${res.purchaseOrder.code} 3-Way Matched & Ready for payment`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post vendor bill');
    }
  };

  const handlePayPo = async (po: PurchaseOrderRecord) => {
    setError('');
    try {
      const res = await apiRequest<{ purchaseOrder: PurchaseOrderRecord }>(
        `/api/admin/purchases/${encodeURIComponent(po.id)}/pay`,
        {
          method: 'POST',
          idempotencyKey: `pay-po-${po.id}`,
        }
      );
      setOrders((prev) =>
        prev.map((o) => (o.id === res.purchaseOrder.id ? res.purchaseOrder : o))
      );
      onNotify?.(`Payment released for ${res.purchaseOrder.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment blocked by 3-Way Match / SoD');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] overflow-y-auto">
      <div className="sticky top-0 z-10 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6 shadow-2xs">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-[#FAF8FF] px-3 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#EDE9FE] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <span className="text-xs font-bold text-[#5B21B6]">Purchase &amp; Bill Matching</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 sm:p-6">
        <div className="rounded-2xl border border-[#DDD6FE] bg-white p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="border-b border-[#EDE9FE] pb-3">
          <h2 className="text-lg font-extrabold text-[#1E1B4B] flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 shrink-0 text-[#5B21B6]" />
            <span>Purchase Steps (Order → Receive → Bill → Pay)</span>
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Make sure the order, delivered items, and supplier bill match before paying.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white hover:bg-[#4C1D95] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showCreate ? 'Close Form' : 'New Order'}</span>
          </button>
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] px-3 py-2 text-xs font-bold text-[#5B21B6]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {showCreate && (
          <form
            onSubmit={handleCreatePo}
            className="rounded-2xl border border-[#EDE9FE] bg-[#FAF8FF] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs"
          >
            <div>
              <label className="block font-bold text-[#1E1B4B] mb-1">Supplier / Shop Name *</label>
              <input
                type="text"
                required
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                placeholder="e.g. Gowtham Traders"
                className="w-full rounded-xl border border-[#DDD6FE] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-[#1E1B4B] mb-1">Items Ordered *</label>
              <input
                type="text"
                required
                value={itemSummary}
                onChange={(e) => setItemSummary(e.target.value)}
                placeholder="e.g. Rice 200kg, Ghee 30kg"
                className="w-full rounded-xl border border-[#DDD6FE] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-[#1E1B4B] mb-1">For Event / Purpose *</label>
              <input
                type="text"
                required
                value={eventRef}
                onChange={(e) => setEventRef(e.target.value)}
                placeholder="e.g. Srikanth Wedding or Stock"
                className="w-full rounded-xl border border-[#DDD6FE] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-[#1E1B4B] mb-1">Total Quantity Ordered *</label>
              <input
                type="number"
                min={1}
                required
                value={orderedQty}
                onChange={(e) => setOrderedQty(Number(e.target.value))}
                placeholder="e.g. 50"
                className="w-full rounded-xl border border-[#DDD6FE] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-[#1E1B4B] mb-1">Order Amount (₹) *</label>
              <input
                type="number"
                min={1}
                required
                value={poAmount}
                onChange={(e) => setPoAmount(Number(e.target.value))}
                placeholder="e.g. 25000"
                className="w-full rounded-xl border border-[#DDD6FE] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-[#1E1B4B] mb-1">Urgent / Special Note (Optional)</label>
              <input
                type="text"
                value={emergencyReason}
                onChange={(e) => setEmergencyReason(e.target.value)}
                placeholder="Optional note"
                className="w-full rounded-xl border border-[#DDD6FE] bg-white px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="sm:col-span-2 lg:col-span-3 rounded-xl bg-[#5B21B6] py-2.5 text-xs font-bold text-white hover:bg-[#4C1D95] cursor-pointer"
            >
              Save & Create Order
            </button>
          </form>
        )}

        {activeAction && (
          <form
            onSubmit={activeAction.mode === 'grn' ? handleRecordGrn : handlePostBill}
            className="rounded-2xl border border-[#DDD6FE] bg-[#FAF8FF] p-4 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-[#1E1B4B]">
                {activeAction.mode === 'grn'
                  ? `Check Delivered Items for ${activeAction.po.code} (Ordered: ${activeAction.po.orderedQty})`
                  : `Enter Supplier Bill for ${activeAction.po.code} (Order: ₹${activeAction.po.poAmount})`}
              </strong>
              <button
                type="button"
                onClick={() => setActiveAction(null)}
                className="text-[#64748B] hover:text-[#1E1B4B]"
              >
                Cancel
              </button>
            </div>

            {activeAction.mode === 'grn' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">Delivered Qty</label>
                  <input
                    type="number"
                    min={0}
                    value={deliveredQty}
                    onChange={(e) => setDeliveredQty(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DDD6FE] bg-white px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Accepted Qty</label>
                  <input
                    type="number"
                    min={0}
                    value={acceptedQty}
                    onChange={(e) => setAcceptedQty(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DDD6FE] bg-white px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Rejected Qty</label>
                  <input
                    type="number"
                    min={0}
                    value={rejectedQty}
                    onChange={(e) => setRejectedQty(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DDD6FE] bg-white px-3 py-2"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Vendor Bill Amount (₹)</label>
                  <input
                    type="number"
                    min={1}
                    value={billAmount}
                    onChange={(e) => setBillAmount(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DDD6FE] bg-white px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Bill Photo</label>
                  <label className="flex items-center gap-2 rounded-xl border border-dashed border-[#DDD6FE] bg-white px-3 py-2 cursor-pointer font-semibold text-[#5B21B6]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? 'Saving...' : billPhotoUrl ? 'Bill Attached' : 'Upload Bill Photo'}</span>
                    <input type="file" accept="image/*,.pdf" onChange={handleBillUpload} className="hidden" />
                  </label>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              {activeAction.mode === 'grn' ? 'Confirm Delivery' : 'Check Match & Save Bill'}
            </button>
          </form>
        )}

        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDD6FE] bg-[#FAF8FF] p-6 text-center text-xs text-[#64748B]">
              No orders yet. Click &quot;New Order&quot; above to create one.
            </div>
          ) : (
            orders.map((po) => (
              <div
                key={po.id}
                className="rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[#5B21B6]">{po.code}</span>
                    <span className="font-bold text-[#1E1B4B]">{po.vendor}</span>
                    <span className="rounded-full bg-white border border-[#DDD6FE] px-2.5 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                      {po.stage}
                    </span>
                  </div>
                  <p className="text-[#475569] mt-0.5">
                    {po.itemSummary} • Event: {po.eventRef} • Ordered {po.orderedQty} (Accepted:{' '}
                    {po.acceptedQty}) • PO ₹{po.poAmount.toLocaleString('en-IN')}
                    {po.billAmount ? ` / Bill ₹${po.billAmount.toLocaleString('en-IN')}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 shrink-0">
                  {po.stage === 'PO Issued' && (
                    <button
                      type="button"
                      onClick={() => {
                        setDeliveredQty(po.orderedQty);
                        setAcceptedQty(po.orderedQty);
                        setRejectedQty(0);
                        setActiveAction({ po, mode: 'grn' });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#DDD6FE] px-2.5 py-1.5 font-bold text-[#5B21B6] hover:bg-[#F3EEFF]"
                    >
                      <FileCheck2 className="h-3.5 w-3.5" />
                      <span>Record GRN</span>
                    </button>
                  )}
                  {(po.stage === 'GRN Verified' || po.stage === 'Hold - Variance') && (
                    <button
                      type="button"
                      onClick={() => {
                        setBillAmount(po.poAmount);
                        setActiveAction({ po, mode: 'bill' });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#DDD6FE] px-2.5 py-1.5 font-bold text-[#5B21B6] hover:bg-[#F3EEFF]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Post Bill</span>
                    </button>
                  )}
                  {po.stage === 'Matched & Ready' && (
                    <button
                      type="button"
                      onClick={() => void handlePayPo(po)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 font-bold text-white hover:bg-emerald-700"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      <span>Release Payment</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
