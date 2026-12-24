import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Plus,
  RefreshCw,
  ShieldAlert,
  ArrowLeft,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';

interface OutsideFoodOrderRecord {
  id: string;
  code: string;
  vendor: string;
  itemName: string;
  variant: string;
  orderedQty: number;
  acceptedQty: number;
  unitRate: number;
  eventRef: string;
  status: string;
}

interface OutsideFoodModalProps {
  open: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

const STATUS_OPTIONS = ['Ordered', 'Delivered', 'Accepted', 'Rejected'] as const;

export function OutsideFoodModal({
  open,
  onClose,
  onNotify,
}: OutsideFoodModalProps) {
  const [orders, setOrders] = useState<OutsideFoodOrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Create form
  const [showCreate, setShowCreate] = useState(false);
  const [vendor, setVendor] = useState('');
  const [itemName, setItemName] = useState('');
  const [variant, setVariant] = useState('Standard');
  const [orderedQty, setOrderedQty] = useState('50');
  const [unitRate, setUnitRate] = useState('120');
  const [eventRef, setEventRef] = useState('');

  // Inline acceptance update
  const [editingOrder, setEditingOrder] = useState<OutsideFoodOrderRecord | null>(null);
  const [acceptedQtyInput, setAcceptedQtyInput] = useState('');
  const [statusInput, setStatusInput] = useState<string>('Accepted');

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ outsideOrders: OutsideFoodOrderRecord[] }>(
        '/api/admin/purchases/outside-food',
      );
      setOrders(res.outsideOrders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load outside food orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void fetchOrders();
    }
  }, [open]);

  if (!open) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ outsideOrder: OutsideFoodOrderRecord }>(
        '/api/admin/purchases/outside-food',
        {
          method: 'POST',
          body: JSON.stringify({
            vendor: vendor.trim(),
            itemName: itemName.trim(),
            variant: variant.trim() || 'Standard',
            orderedQty: Number(orderedQty),
            unitRate: Number(unitRate),
            eventRef: eventRef.trim(),
          }),
        },
      );
      setOrders((prev) => [res.outsideOrder, ...prev]);
      onNotify?.(`Outside Food Order ${res.outsideOrder.code} created`);
      setVendor('');
      setItemName('');
      setVariant('Standard');
      setOrderedQty('50');
      setUnitRate('120');
      setEventRef('');
      setShowCreate(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create outside food order');
    } finally {
      setSubmitting(false);
    }
  };

  const openAcceptModal = (order: OutsideFoodOrderRecord) => {
    setEditingOrder(order);
    setAcceptedQtyInput(String(order.acceptedQty || order.orderedQty));
    setStatusInput(order.status === 'Ordered' ? 'Accepted' : order.status);
    setError('');
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ outsideOrder: OutsideFoodOrderRecord }>(
        `/api/admin/purchases/outside-food/${encodeURIComponent(editingOrder.id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            acceptedQty: Number(acceptedQtyInput),
            status: statusInput,
          }),
        },
      );
      setOrders((prev) =>
        prev.map((o) => (o.id === res.outsideOrder.id ? res.outsideOrder : o)),
      );
      onNotify?.(`Updated ${res.outsideOrder.code} (${res.outsideOrder.status})`);
      setEditingOrder(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update outside food order');
    } finally {
      setSubmitting(false);
    }
  };

  const totalOrderedValue = orders.reduce(
    (sum, o) => sum + o.orderedQty * o.unitRate,
    0,
  );
  const totalAcceptedValue = orders.reduce(
    (sum, o) => sum + o.acceptedQty * o.unitRate,
    0,
  );

  const badgeClass = (status: string) => {
    if (status === 'Accepted') return 'bg-emerald-100 text-emerald-800';
    if (status === 'Rejected') return 'bg-rose-100 text-rose-800';
    if (status === 'Delivered') return 'bg-blue-100 text-blue-800';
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
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showCreate ? 'Close Form' : 'New Outside Order'}</span>
            </button>
            <button
              type="button"
              onClick={() => void fetchOrders()}
              className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
        <div className="rounded-2xl bg-gradient-to-r from-[#1E1B4B] to-[#4C1D95] text-white p-5 sm:p-6 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black">Outside Food Orders</h2>
            <p className="text-xs text-purple-200 mt-0.5">
              Track sweets, ice cream, snacks &amp; specialty items ordered from outside vendors.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-2xs space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Total Orders</span>
              <p className="text-lg font-black text-gray-900 mt-0.5">{orders.length}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Ordered Value</span>
              <p className="text-lg font-black text-purple-700 mt-0.5">
                ₹{totalOrderedValue.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Accepted Value</span>
              <p className="text-lg font-black text-emerald-700 mt-0.5">
                ₹{totalAcceptedValue.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Create Form */}
          {showCreate && (
            <form
              onSubmit={handleCreate}
              className="rounded-xl border border-purple-200 bg-purple-50/50 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-purple-900 text-sm">Add Outside Food Order</h4>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Vendor *</label>
                  <input
                    required
                    value={vendor}
                    onChange={(e) => setVendor(e.target.value)}
                    placeholder="e.g. Pulla Reddy Sweets"
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Item Name *</label>
                  <input
                    required
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="e.g. Kaju Katli / Ice Cream"
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Variant</label>
                  <input
                    value={variant}
                    onChange={(e) => setVariant(e.target.value)}
                    placeholder="e.g. Sugar-Free / 100ml Cup"
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Event Ref *</label>
                  <input
                    required
                    value={eventRef}
                    onChange={(e) => setEventRef(e.target.value)}
                    placeholder="e.g. EVT-204 / Sharma Wedding"
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Ordered Qty *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={orderedQty}
                    onChange={(e) => setOrderedQty(e.target.value)}
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Unit Rate (₹) *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    step="0.01"
                    value={unitRate}
                    onChange={(e) => setUnitRate(e.target.value)}
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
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
                  {submitting ? 'Saving...' : 'Save Order'}
                </button>
              </div>
            </form>
          )}

          {/* Update Accepted Qty / Status Form */}
          {editingOrder && (
            <form
              onSubmit={handleUpdateOrder}
              className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-emerald-900 text-sm">
                  Receive / Update {editingOrder.code} — {editingOrder.itemName} ({editingOrder.vendor})
                </h4>
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">
                    Accepted Qty (Ordered: {editingOrder.orderedQty})
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={acceptedQtyInput}
                    onChange={(e) => setAcceptedQtyInput(e.target.value)}
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                    className="w-full mt-1 p-2 border border-gray-200 rounded-lg bg-white"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-60"
                >
                  {submitting ? 'Updating...' : 'Save Delivery Update'}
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
                  <th className="py-2.5 px-3">Vendor</th>
                  <th className="py-2.5 px-3">Item &amp; Variant</th>
                  <th className="py-2.5 px-3">Event</th>
                  <th className="py-2.5 px-3 text-right">Ordered / Accepted</th>
                  <th className="py-2.5 px-3 text-right">Rate</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading && orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-500">
                      Loading outside food orders...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-500">
                      No outside food orders yet. Click &ldquo;New Outside Order&rdquo; to add one.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/70">
                      <td className="py-2.5 px-3 font-bold text-gray-900">{order.code}</td>
                      <td className="py-2.5 px-3 font-medium text-gray-800">{order.vendor}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-gray-900">{order.itemName}</div>
                        <div className="text-[11px] text-gray-500">{order.variant}</div>
                      </td>
                      <td className="py-2.5 px-3 text-gray-700">{order.eventRef}</td>
                      <td className="py-2.5 px-3 text-right font-semibold">
                        {order.orderedQty} /{' '}
                        <span className="text-emerald-700">{order.acceptedQty}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold">
                        ₹{order.unitRate.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeClass(
                            order.status,
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => openAcceptModal(order)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold transition cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Receive / Update
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
