import React, { useState } from 'react';
import {
  ShoppingCart,
  Plus,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Utensils,
  X,
  Lock,
} from 'lucide-react';
import { useRbac } from '../../context/RbacContext';
import { PaginatedTable } from '../../components/PaginatedTable';

interface PurchaseOrder {
  id: string;
  eventRef: string;
  vendor: string;
  itemSummary: string;
  orderedQty: number;
  deliveredQty: number;
  acceptedQty: number;
  rejectedQty: number;
  poAmount: number;
  billAmount: number;
  stage: 'Request' | 'RFQ' | 'PO Issued' | 'GRN Received' | '3-Way Matched' | 'Payment Hold';
  emergencyReason?: string;
  createdBy: string;
  receivedBy?: string;
  paidBy?: string;
}

interface OutsideFoodOrder {
  id: string;
  vendor: string;
  itemName: string;
  variant: 'Small Pulka' | 'Big Pulka' | 'Paneer Tray' | 'Sweet Box';
  orderedQty: number;
  acceptedQty: number;
  unitRate: number;
  eventRef: string;
  status: 'Ordered' | 'Accepted' | 'Paid';
}

export function AdminPurchaseWorkflow() {
  const { currentRole, segregationOfDuties, maskAmount } = useRbac();
  const [tab, setTab] = useState<'po' | 'outside'>('po');
  const [toast, setToast] = useState<string | null>(null);
  const [showAddPo, setShowAddPo] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const [orders, setOrders] = useState<PurchaseOrder[]>([
    {
      id: 'PO-2026-081',
      eventRef: 'EVT-0014 (Verma Wedding)',
      vendor: 'Sri Balaji Kirana Mandi',
      itemSummary: 'Kandi Pappu (4 Bags) + Sona Rice (10 Bags)',
      orderedQty: 350,
      deliveredQty: 350,
      acceptedQty: 350,
      rejectedQty: 0,
      poAmount: 42500,
      billAmount: 42500,
      stage: '3-Way Matched',
      createdBy: 'Purchase Officer',
      receivedBy: 'Receiver (GRN)',
      paidBy: 'Cashier / Payer',
    },
    {
      id: 'PO-2026-082',
      eventRef: 'EVT-0015 (Tech Park Lunch)',
      vendor: 'Begum Bazar Oils',
      itemSummary: 'Sunflower Oil (20 Tins)',
      orderedQty: 20,
      deliveredQty: 18,
      acceptedQty: 18,
      rejectedQty: 0,
      poAmount: 44000,
      billAmount: 44000,
      stage: 'Payment Hold',
      createdBy: 'Purchase Officer',
      receivedBy: 'Receiver (GRN)',
    },
    {
      id: 'PO-2026-083',
      eventRef: 'OVERHEAD-KITCHEN',
      vendor: 'Guntur Spice Traders',
      itemSummary: 'Emergency Red Chilli & Turmeric',
      orderedQty: 40,
      deliveredQty: 0,
      acceptedQty: 0,
      rejectedQty: 0,
      poAmount: 11200,
      billAmount: 11200,
      stage: 'PO Issued',
      emergencyReason: 'Sudden +150 guest headcount spike',
      createdBy: 'Purchase Officer',
    },
  ]);

  const [outsideOrders, setOutsideOrders] = useState<OutsideFoodOrder[]>([
    {
      id: 'OUT-401',
      vendor: 'Annapurna Pulka House',
      itemName: 'Phulka / Roti',
      variant: 'Big Pulka',
      orderedQty: 1200,
      acceptedQty: 1180,
      unitRate: 6,
      eventRef: 'EVT-0014',
      status: 'Accepted',
    },
    {
      id: 'OUT-402',
      vendor: 'Annapurna Pulka House',
      itemName: 'Phulka / Roti',
      variant: 'Small Pulka',
      orderedQty: 800,
      acceptedQty: 800,
      unitRate: 4.5,
      eventRef: 'EVT-0015',
      status: 'Paid',
    },
  ]);

  const [poForm, setPoForm] = useState({
    eventRef: 'EVT-0016',
    vendor: 'Sri Balaji Kirana Mandi',
    itemSummary: '',
    orderedQty: 50,
    poAmount: 15000,
    emergencyReason: '',
  });

  const handleCreatePo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!poForm.itemSummary.trim()) return;
    const newPo: PurchaseOrder = {
      id: `PO-2026-${Math.floor(100 + Math.random() * 899)}`,
      eventRef: poForm.eventRef,
      vendor: poForm.vendor,
      itemSummary: poForm.itemSummary,
      orderedQty: poForm.orderedQty,
      deliveredQty: 0,
      acceptedQty: 0,
      rejectedQty: 0,
      poAmount: poForm.poAmount,
      billAmount: poForm.poAmount,
      stage: 'PO Issued',
      emergencyReason: poForm.emergencyReason || undefined,
      createdBy: currentRole,
    };
    setOrders([newPo, ...orders]);
    setShowAddPo(false);
    notify(`Created ${newPo.id} linked to ${newPo.eventRef}`);
  };

  const handleReceiveGrn = (po: PurchaseOrder) => {
    if (segregationOfDuties && po.createdBy === currentRole && currentRole !== 'Super Admin' && currentRole !== 'Owner') {
      notify('Segregation Block: Buyer cannot receive their own PO!');
      return;
    }
    const mismatch = po.billAmount !== po.poAmount;
    setOrders(
      orders.map((o) =>
        o.id === po.id
          ? {
              ...o,
              deliveredQty: o.orderedQty,
              acceptedQty: o.orderedQty,
              receivedBy: currentRole,
              stage: mismatch ? 'Payment Hold' : '3-Way Matched',
            }
          : o
      )
    );
    notify(`GRN posted by ${currentRole} for ${po.id}`);
  };

  const handlePayOutside = (id: string) => {
    setOutsideOrders(outsideOrders.map((o) => (o.id === id ? { ...o, status: 'Paid' } : o)));
    notify('Paid strictly for accepted quantity!');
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
            Point 11 & 12 — 3-Way Match & Outside Orders
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-[#1E1B4B]">
            Purchasing, GRN & Outside Food Orders
          </h1>
          <p className="text-xs text-[#64748B]">
            Request → RFQ → PO → GRN → 3-Way Match (auto-holds payment on qty/rate mismatch).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('po')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'po' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5 inline mr-1.5" />
            <span>3-Way POs</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('outside')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'outside' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <Utensils className="w-3.5 h-3.5 inline mr-1.5" />
            <span>Outside Orders</span>
          </button>
        </div>
      </div>

      {/* Segregation of Duties Banner */}
      <div className="flex items-center justify-between rounded-2xl border border-purple-200 bg-[#FAF8FF] px-4 py-3 text-xs text-[#1E1B4B]">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-[#7C3AED]" />
          <span>
            <strong>Segregation of Duties ({segregationOfDuties ? 'Enforced' : 'Off'}):</strong> Buyer ≠ Receiver ≠ Payer • Active Role:{' '}
            <strong className="text-[#5B21B6]">{currentRole}</strong>
          </span>
        </div>
      </div>

      {tab === 'po' && (
        <div className="rounded-2xl border border-[#EDE9FE] bg-white shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#EDE9FE] flex justify-between items-center bg-[#FAF8FF]/60">
            <h2 className="text-sm font-bold text-[#1E1B4B]">Purchase Orders & 3-Way Match</h2>
            <button
              type="button"
              onClick={() => setShowAddPo(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Purchase Order</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <PaginatedTable className="w-full text-left text-xs">
              <thead className="bg-[#FAF8FF] border-b border-[#EDE9FE] text-[10px] font-bold uppercase text-gray-600">
                <tr>
                  <th className="p-3.5">PO & Event Link</th>
                  <th className="p-3.5">Vendor & Items</th>
                  <th className="p-3.5 text-center">Ordered / Accepted</th>
                  <th className="p-3.5 text-right">PO vs Bill</th>
                  <th className="p-3.5 text-center">3-Way Status</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE9FE]">
                {orders.map((po) => (
                  <tr key={po.id} className="hover:bg-[#FAF8FF]/60">
                    <td className="p-3.5">
                      <span className="font-mono font-bold text-[#5B21B6]">{po.id}</span>
                      <div className="text-[11px] font-semibold text-gray-700">{po.eventRef}</div>
                      {po.emergencyReason && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-amber-700 font-bold mt-0.5">
                          <AlertTriangle className="w-3 h-3" /> Emergency: {po.emergencyReason}
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-[#1E1B4B]">{po.vendor}</div>
                      <div className="text-[11px] text-gray-500">{po.itemSummary}</div>
                    </td>
                    <td className="p-3.5 text-center font-bold">
                      {po.acceptedQty} / {po.orderedQty}
                    </td>
                    <td className="p-3.5 text-right font-bold text-[#1E1B4B]">
                      {maskAmount(po.poAmount)}
                    </td>
                    <td className="p-3.5 text-center">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          po.stage === '3-Way Matched'
                            ? 'bg-emerald-100 text-emerald-800'
                            : po.stage === 'Payment Hold'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {po.stage}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {po.stage === 'PO Issued' && (
                        <button
                          type="button"
                          onClick={() => handleReceiveGrn(po)}
                          className="rounded-lg bg-[#7C3AED] px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                        >
                          Receive GRN
                        </button>
                      )}
                      {po.stage === 'Payment Hold' && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600">
                          <ShieldAlert className="w-3.5 h-3.5" /> Short Qty Hold
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </PaginatedTable>
          </div>
        </div>
      )}

      {tab === 'outside' && (
        <div className="rounded-2xl border border-[#EDE9FE] bg-white shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#EDE9FE] bg-[#FAF8FF]/60">
            <h2 className="text-sm font-bold text-[#1E1B4B]">
              Outside Food Orders (Paid Only for Accepted Items)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <PaginatedTable className="w-full text-left text-xs">
              <thead className="bg-[#FAF8FF] border-b border-[#EDE9FE] text-[10px] font-bold uppercase text-gray-600">
                <tr>
                  <th className="p-3.5">Order</th>
                  <th className="p-3.5">Vendor</th>
                  <th className="p-3.5">Variant</th>
                  <th className="p-3.5 text-center">Ordered vs Accepted</th>
                  <th className="p-3.5 text-right">Payable (Accepted Only)</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE9FE]">
                {outsideOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-3.5 font-mono font-bold text-[#5B21B6]">{o.id}</td>
                    <td className="p-3.5 font-bold text-[#1E1B4B]">{o.vendor}</td>
                    <td className="p-3.5">{o.itemName} — <strong>{o.variant}</strong></td>
                    <td className="p-3.5 text-center font-bold">
                      {o.acceptedQty} / {o.orderedQty}
                    </td>
                    <td className="p-3.5 text-right font-black text-[#1E1B4B]">
                      {maskAmount(Math.round(o.acceptedQty * o.unitRate))}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${o.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {o.status !== 'Paid' && (
                        <button
                          type="button"
                          onClick={() => handlePayOutside(o.id)}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                        >
                          Pay Accepted
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </PaginatedTable>
          </div>
        </div>
      )}

      {showAddPo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-[#1E1B4B]">New Purchase Order</h3>
              <button onClick={() => setShowAddPo(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleCreatePo} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Linked Event / Overhead *</label>
                <input
                  type="text"
                  required
                  value={poForm.eventRef}
                  onChange={(e) => setPoForm({ ...poForm, eventRef: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Vendor</label>
                <input
                  type="text"
                  required
                  value={poForm.vendor}
                  onChange={(e) => setPoForm({ ...poForm, vendor: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Items Summary *</label>
                <input
                  type="text"
                  required
                  value={poForm.itemSummary}
                  onChange={(e) => setPoForm({ ...poForm, itemSummary: e.target.value })}
                  placeholder="e.g. Basmati Rice (5 Bags)"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Ordered Qty</label>
                  <input
                    type="number"
                    value={poForm.orderedQty}
                    onChange={(e) => setPoForm({ ...poForm, orderedQty: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">PO Amount (₹)</label>
                  <input
                    type="number"
                    value={poForm.poAmount}
                    onChange={(e) => setPoForm({ ...poForm, poAmount: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Emergency Reason (optional)</label>
                <input
                  type="text"
                  value={poForm.emergencyReason}
                  onChange={(e) => setPoForm({ ...poForm, emergencyReason: e.target.value })}
                  placeholder="Leave blank for standard PO"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={() => setShowAddPo(false)} className="px-4 py-2 border rounded-xl font-bold text-gray-600">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold">
                  Issue PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
