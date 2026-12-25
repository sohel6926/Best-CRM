import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import {
  Flame,
  Users,
  CheckCircle2,
  Plus,
  AlertTriangle,
  ClipboardCheck,
  Calendar,
} from 'lucide-react';

interface CounterBoardItem {
  id: string;
  counterName: string;
  kitchenSection: 'Veg Kitchen' | 'Non-Veg Kitchen' | 'Sweets & Chaat';
  openingQty: number;
  refillQty: number;
  servedQty: number;
  remainingQty: number;
}

interface GuestCountLog {
  id: string;
  time: string;
  count: number;
  recordedBy: string;
  reason: string;
}

export function CateringEventControl({ onNotify }: { onNotify?: (msg: string) => void }) {
  const [tab, setTab] = useState<'counters' | 'guests' | 'lifecycle'>('counters');

  const [counters, setCounters] = useSyncedCrmState<CounterBoardItem>('catering-crm', 'event-control-counters', [
    { id: 'CNT-1', counterName: 'Mutton Dum Biryani Handi', kitchenSection: 'Non-Veg Kitchen', openingQty: 400, refillQty: 150, servedQty: 420, remainingQty: 130 },
    { id: 'CNT-2', counterName: 'Paneer Butter Masala', kitchenSection: 'Veg Kitchen', openingQty: 300, refillQty: 50, servedQty: 260, remainingQty: 90 },
    { id: 'CNT-3', counterName: 'Live Bobbatlu & Jalebi', kitchenSection: 'Sweets & Chaat', openingQty: 500, refillQty: 200, servedQty: 580, remainingQty: 120 },
  ]);

  const [guestLogs, setGuestLogs] = useSyncedCrmState<GuestCountLog>('catering-crm', 'event-control-guestlogs', [
    { id: 'G-1', time: '12:30 PM', count: 420, recordedBy: 'Event Captain', reason: 'First Batch Lunch' },
    { id: 'G-2', time: '01:45 PM', count: 890, recordedBy: 'Event Captain', reason: 'Peak Muhurtham Rush (+90 extra)' },
  ]);

  const [eventStage, setEventStage] = useState<number>(7);
  const stages12 = [
    '1. Enquiry',
    '2. Quote Sent',
    '3. Tentative Hold',
    '4. Advance Pending',
    '5. Confirmed',
    '6. Menu Freeze',
    '7. Prep & BEO',
    '8. Live Execution',
    '9. Dispatched',
    '10. Completed',
    '11. Settled',
    '12. Financially Closed',
  ];

  const [checklist, setChecklist] = useState([
    { id: 'CHK-1', label: 'Venue Power & Generator Backup Verified', done: true },
    { id: 'CHK-2', label: 'Drinking Water & Handwash Station Ready', done: true },
    { id: 'CHK-3', label: 'Chafing Dish Fuel & Serving Spoons Placed', done: false },
    { id: 'CHK-4', label: 'Food Safety Sample Jar Sealed (FSSAI)', done: true },
  ]);

  const handleRefill = (id: string) => {
    setCounters(
      counters.map((c) =>
        c.id === id ? { ...c, refillQty: c.refillQty + 50, remainingQty: c.remainingQty + 50 } : c
      )
    );
    onNotify?.('Added +50 plate refill to live counter!');
  };

  const handleAddGuestLog = () => {
    const next = (guestLogs[guestLogs.length - 1]?.count || 500) + 75;
    setGuestLogs([
      ...guestLogs,
      {
        id: `G-${guestLogs.length + 1}`,
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        count: next,
        recordedBy: 'Event Captain',
        reason: 'Live Plate Count Update',
      },
    ]);
    onNotify?.(`Recorded live guest count: ${next}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">
            Point 7 & 13 — 12-Stage Lifecycle & Live Event-Day Board
          </span>
          <h2 className="text-xl font-black text-[#1E1B4B]">Live Event-Day & Counter Control</h2>
          <p className="text-xs text-[#64748B]">
            Multi-kitchen live counters, guest count log, venue checklist, and 12-stage event lifecycle.
          </p>
        </div>

        <div className="flex gap-2">
          {(['counters', 'guests', 'lifecycle'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                tab === t ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'counters' && (
        <div className="bg-white rounded-2xl border border-[#EDE9FE] shadow-xs overflow-x-auto">
          <PaginatedTable
            defaultPageSize={5}
            filterOptions={['Veg Kitchen', 'Non-Veg Kitchen', 'Sweets & Chaat']}
            filterPlaceholder="Filter counters..."
            className="w-full text-left border-collapse min-w-[720px]"
          >
            <thead>
              <tr className="bg-[#FAF8FF] text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-[#EDE9FE]">
                <th className="py-3 px-4">Counter Name</th>
                <th className="py-3 px-4">Kitchen Section</th>
                <th className="py-3 px-4">Opening</th>
                <th className="py-3 px-4">Refill</th>
                <th className="py-3 px-4">Served</th>
                <th className="py-3 px-4">Remaining</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE9FE]/60 text-xs">
              {counters.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF8FF]/60 transition">
                  <td className="py-3.5 px-4 font-bold text-[#1E1B4B]">{c.counterName}</td>
                  <td className="py-3.5 px-4">
                    <span className="rounded-md bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                      {c.kitchenSection}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold">{c.openingQty}</td>
                  <td className="py-3.5 px-4 font-bold text-emerald-600">+{c.refillQty}</td>
                  <td className="py-3.5 px-4 font-bold">{c.servedQty}</td>
                  <td className="py-3.5 px-4 font-black text-[#5B21B6]">{c.remainingQty}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleRefill(c.id)}
                      className="rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      +50 Refill
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </PaginatedTable>
        </div>
      )}

      {tab === 'guests' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#1E1B4B] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#7C3AED]" />
                <span>Live Guest Count Log</span>
              </h3>
              <button
                type="button"
                onClick={handleAddGuestLog}
                className="inline-flex items-center gap-1 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Count</span>
              </button>
            </div>
            <div className="overflow-x-auto rounded-xl border border-[#EDE9FE]">
              <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF8FF] text-[10px] font-extrabold text-[#5B21B6] uppercase border-b border-[#EDE9FE]">
                    <th className="py-2.5 px-3">Time</th>
                    <th className="py-2.5 px-3">Plates</th>
                    <th className="py-2.5 px-3">Reason &amp; By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE9FE]/50 text-xs">
                  {guestLogs.map((g) => (
                    <tr key={g.id}>
                      <td className="py-2.5 px-3 font-bold text-[#1E1B4B] whitespace-nowrap">{g.time}</td>
                      <td className="py-2.5 px-3 font-extrabold text-[#5B21B6]">{g.count}</td>
                      <td className="py-2.5 px-3 text-gray-600">{g.reason} ({g.recordedBy})</td>
                    </tr>
                  ))}
                </tbody>
              </PaginatedTable>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-[#1E1B4B] flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[#7C3AED]" />
              <span>Venue Checklist</span>
            </h3>
            <div className="space-y-2 text-xs">
              {checklist.map((item) => (
                <label
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-[#EDE9FE] p-3 cursor-pointer hover:bg-[#FAF8FF]"
                >
                  <span className={item.done ? 'line-through text-gray-400' : 'font-semibold text-[#1E1B4B]'}>
                    {item.label}
                  </span>
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() =>
                      setChecklist(checklist.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))
                    }
                    className="accent-[#7C3AED]"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'lifecycle' && (
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#1E1B4B] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#7C3AED]" />
              <span>12-Stage Event Lifecycle & Date Clash Protection</span>
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
              <AlertTriangle className="w-3 h-3" /> 0 Kitchen / Vehicle Clashes
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 text-xs">
            {stages12.map((st, idx) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setEventStage(idx);
                  onNotify?.(`Event moved to stage: ${st}`);
                }}
                className={`p-3 rounded-xl border text-left font-bold transition cursor-pointer ${
                  idx === eventStage
                    ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                    : idx < eventStage
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-[#FAF8FF] text-gray-600 border-[#EDE9FE]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
