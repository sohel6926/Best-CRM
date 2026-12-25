import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { Clock, Plus, Edit3, Trash2, X, Utensils } from 'lucide-react';

interface TiffinSlot {
  id: string;
  slotName: 'Morning Tiffin' | 'Afternoon Meals' | 'Evening Snacks' | 'Night Tiffin';
  timing: string;
  cutoffTime: string;
  featuredItems: string;
  ordersCount: number;
  status: 'Active' | 'Cutoff Locked' | 'Scheduled';
}

export const TiffinSlots: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [slots, setSlots] = useSyncedCrmState<TiffinSlot>('lunch-box-crm', 'slots', [
    {
      id: 'TS-01',
      slotName: 'Morning Tiffin',
      timing: '06:30 AM - 10:30 AM',
      cutoffTime: '06:00 AM',
      featuredItems: 'Ghee Idli, Pesarattu, Mysore Bonda, Masala Dosa, Sambar & Chutney',
      ordersCount: 245,
      status: 'Active',
    },
    {
      id: 'TS-02',
      slotName: 'Afternoon Meals',
      timing: '12:00 PM - 03:00 PM',
      cutoffTime: '10:30 AM',
      featuredItems: 'Mini Tiffin Thali, Curd Rice, Chapati & Curry',
      ordersCount: 180,
      status: 'Cutoff Locked',
    },
    {
      id: 'TS-03',
      slotName: 'Evening Snacks',
      timing: '04:30 PM - 07:00 PM',
      cutoffTime: '04:00 PM',
      featuredItems: 'Punugulu, Mirchi Bajji, Onion Pakoda, Filter Coffee',
      ordersCount: 135,
      status: 'Scheduled',
    },
    {
      id: 'TS-04',
      slotName: 'Night Tiffin',
      timing: '07:30 PM - 10:30 PM',
      cutoffTime: '07:00 PM',
      featuredItems: 'Soft Phulka, Veg Korma, Rava Dosa, Uttapam',
      ordersCount: 192,
      status: 'Scheduled',
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<TiffinSlot | null>(null);
  const [form, setForm] = useState<Omit<TiffinSlot, 'id'>>({
    slotName: 'Morning Tiffin',
    timing: '07:00 AM - 10:00 AM',
    cutoffTime: '06:30 AM',
    featuredItems: '',
    ordersCount: 100,
    status: 'Active',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.featuredItems.trim()) return;
    if (editing) {
      setSlots(slots.map((s) => (s.id === editing.id ? { ...editing, ...form } : s)));
      onNotify?.(`Updated ${form.slotName} slot`);
    } else {
      const next: TiffinSlot = { id: `TS-${Math.floor(10 + Math.random() * 89)}`, ...form };
      setSlots([...slots, next]);
      onNotify?.(`Added ${form.slotName} slot`);
    }
    setShowModal(false);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EDE9FE] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">
            Tiffin CRM — Slot Management
          </span>
          <h2 className="text-xl font-black text-[#1E1B4B]">Tiffin Meal Slots & Cutoff Timings</h2>
          <p className="text-xs text-[#64748B]">
            Manage Morning, Afternoon, Evening, and Night tiffin batches, cutoff locks, and daily prep counts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setForm({
              slotName: 'Morning Tiffin',
              timing: '07:00 AM - 10:00 AM',
              cutoffTime: '06:30 AM',
              featuredItems: '',
              ordersCount: 100,
              status: 'Active',
            });
            setShowModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Slot</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#EDE9FE] shadow-xs overflow-x-auto">
        <PaginatedTable
          defaultPageSize={5}
          filterOptions={['Active', 'Cutoff Locked', 'Scheduled']}
          filterPlaceholder="Filter slots, items..."
          className="w-full text-left border-collapse min-w-[850px]"
        >
          <thead>
            <tr className="bg-[#FAF8FF] text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-[#EDE9FE]">
              <th className="py-3 px-4">Slot Name</th>
              <th className="py-3 px-4">Timing &amp; Cutoff</th>
              <th className="py-3 px-4">Featured Items</th>
              <th className="py-3 px-4">Orders Queued</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE9FE]/60 text-xs">
            {slots.map((s) => (
              <tr key={s.id} className="hover:bg-[#FAF8FF]/60 transition align-top">
                <td className="py-3.5 px-4 whitespace-nowrap font-bold text-[#1E1B4B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-[#7C3AED]" />
                    {s.slotName}
                  </span>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-semibold text-gray-800">{s.timing}</p>
                  <p className="text-[11px] text-gray-500">Cutoff: {s.cutoffTime}</p>
                </td>
                <td className="py-3.5 px-4 max-w-[280px] text-gray-700">{s.featuredItems}</td>
                <td className="py-3.5 px-4 whitespace-nowrap font-extrabold text-[#1E1B4B]">
                  {s.ordersCount} Tiffins
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      s.status === 'Active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : s.status === 'Cutoff Locked'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-purple-100 text-[#5B21B6]'
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(s);
                        setForm(s);
                        setShowModal(true);
                      }}
                      className="p-1.5 text-gray-500 hover:text-purple-600 rounded-lg cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSlots(slots.filter((x) => x.id !== s.id));
                        onNotify?.(`Removed ${s.slotName}`);
                      }}
                      className="p-1.5 text-gray-500 hover:text-rose-600 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </PaginatedTable>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-[#1E1B4B]">
                {editing ? 'Edit Tiffin Slot' : 'New Tiffin Slot'}
              </h3>
              <button onClick={() => setShowModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Slot Name</label>
                <select
                  value={form.slotName}
                  onChange={(e) => setForm({ ...form, slotName: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="Morning Tiffin">Morning Tiffin</option>
                  <option value="Afternoon Meals">Afternoon Meals</option>
                  <option value="Evening Snacks">Evening Snacks</option>
                  <option value="Night Tiffin">Night Tiffin</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Timing</label>
                  <input
                    type="text"
                    required
                    value={form.timing}
                    onChange={(e) => setForm({ ...form, timing: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Cutoff Time</label>
                  <input
                    type="text"
                    required
                    value={form.cutoffTime}
                    onChange={(e) => setForm({ ...form, cutoffTime: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Featured Tiffin Items *</label>
                <input
                  type="text"
                  required
                  value={form.featuredItems}
                  onChange={(e) => setForm({ ...form, featuredItems: e.target.value })}
                  placeholder="e.g. Idli, Dosa, Vada, Sambar"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Orders Count</label>
                  <input
                    type="number"
                    value={form.ordersCount}
                    onChange={(e) => setForm({ ...form, ordersCount: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Active">Active</option>
                    <option value="Cutoff Locked">Cutoff Locked</option>
                    <option value="Scheduled">Scheduled</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-xl font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold">Save Slot</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
