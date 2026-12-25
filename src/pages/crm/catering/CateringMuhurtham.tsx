import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Calendar as CalendarIcon, Sparkles, Moon, Sun, 
  CheckCircle2, AlertTriangle, Clock, Flame,
  Plus, Edit3, Trash2, X, Save
} from 'lucide-react';

interface MuhurthamDate {
  id: string;
  date: string;
  tithi: string;
  muhurthamTime: string;
  category: 'Grand Wedding Muhurtham' | 'Upanayanam & Gruhapravesam' | 'Major Festival Feast';
  demandLevel: 'Extreme Peak (5x Booking Demand)' | 'High Demand' | 'Auspicious Regular';
  bookedEvents: number;
  availableCapacity: number;
}

const INITIAL_DATES: MuhurthamDate[] = [
  {
    id: 'MUH-01',
    date: '2026-03-04 (Wednesday)',
    tithi: 'Phalguna Shukla Trayodashi • Uttara Phalguni Nakshatram',
    muhurthamTime: '08:45 AM (Dhanur Lagnam)',
    category: 'Grand Wedding Muhurtham',
    demandLevel: 'Extreme Peak (5x Booking Demand)',
    bookedEvents: 3,
    availableCapacity: 0,
  },
  {
    id: 'MUH-02',
    date: '2026-03-08 (Sunday)',
    tithi: 'Phalguna Purnima (Holi / Kamadahana)',
    muhurthamTime: 'Evening 07:15 PM (Simha Lagnam)',
    category: 'Grand Wedding Muhurtham',
    demandLevel: 'High Demand',
    bookedEvents: 2,
    availableCapacity: 1,
  },
  {
    id: 'MUH-03',
    date: '2026-03-19 (Thursday)',
    tithi: 'Chaitra Shuddha Padyami (Ugadi - Telugu New Year)',
    muhurthamTime: 'Full Day Festival Sadhya & Ugadi Pachadi Feast',
    category: 'Major Festival Feast',
    demandLevel: 'High Demand',
    bookedEvents: 4,
    availableCapacity: 2,
  },
  {
    id: 'MUH-04',
    date: '2026-03-27 (Friday)',
    tithi: 'Sri Rama Navami Celebrations',
    muhurthamTime: '11:00 AM (Abhijit Muhurtham)',
    category: 'Major Festival Feast',
    demandLevel: 'High Demand',
    bookedEvents: 3,
    availableCapacity: 1,
  },
];

export const CateringMuhurtham: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [dates, setDates] = useSyncedCrmState<MuhurthamDate>('catering-crm', 'muhurtham', INITIAL_DATES);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDate, setEditingDate] = useState<MuhurthamDate | null>(null);
  const [deleteDateId, setDeleteDateId] = useState<string | null>(null);

  const [newDate, setNewDate] = useState({
    date: '',
    tithi: '',
    muhurthamTime: '',
    category: 'Grand Wedding Muhurtham' as MuhurthamDate['category'],
    demandLevel: 'High Demand' as MuhurthamDate['demandLevel'],
    bookedEvents: 0,
    availableCapacity: 3,
  });

  const handleAddDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDate.date.trim()) return;

    const created: MuhurthamDate = {
      id: `MUH-0${dates.length + 1}`,
      date: newDate.date,
      tithi: newDate.tithi || 'Auspicious Lagnam',
      muhurthamTime: newDate.muhurthamTime || 'Morning Auspicious Window',
      category: newDate.category,
      demandLevel: newDate.demandLevel,
      bookedEvents: Number(newDate.bookedEvents) || 0,
      availableCapacity: Number(newDate.availableCapacity) || 2,
    };

    setDates(prev => [created, ...prev]);
    setShowAddModal(false);
    setNewDate({
      date: '',
      tithi: '',
      muhurthamTime: '',
      category: 'Grand Wedding Muhurtham',
      demandLevel: 'High Demand',
      bookedEvents: 0,
      availableCapacity: 3,
    });
    onNotify?.(`Muhurtham date ${created.date} added to auspicious calendar!`);
  };

  const handleUpdateDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDate) return;

    setDates(prev => prev.map(d => d.id === editingDate.id ? editingDate : d));
    setEditingDate(null);
    onNotify?.(`Muhurtham entry for ${editingDate.date} updated!`);
  };

  const handleDeleteDate = (id: string) => {
    const d = dates.find(item => item.id === id);
    setDates(prev => prev.filter(item => item.id !== id));
    setDeleteDateId(null);
    onNotify?.(`Muhurtham date ${d?.date || id} removed.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Auspicious Calendar Intelligence</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Festivals, Muhurthams & Peak Season Calendar</h2>
          <p className="text-xs text-[#64748B]">
            Telugu wedding muhurtham dates, Nakshatrams, Ugadi/Dussehra festival feast bookings & surge pricing controls.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>+ Add Muhurtham Date</span>
          </button>
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-black">
            2026 Telugu Panchangam Active
          </span>
        </div>
      </div>

      {/* Demand Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Scheduled Muhurthams</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{dates.length} Auspicious Days</p>
          <span className="text-[11px] text-gray-500">
            {dates.filter(d => d.availableCapacity === 0).length} fully booked dates
          </span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Upcoming Major Festival</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">
            {dates.find(d => d.category === 'Major Festival Feast')?.date.split(' ')[0] || dates[0]?.date || 'None'}
          </p>
          <span className="text-[11px] text-emerald-600 font-semibold">
            {dates.find(d => d.category === 'Major Festival Feast')?.tithi || 'Festival feast schedule'}
          </span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Peak Surge Surcharge</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">+15% Plate Rate</p>
          <span className="text-[11px] text-gray-500">Applied automatically on extreme peak days</span>
        </div>
      </div>

      {/* Muhurtham Dates Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-x-auto">
        <PaginatedTable
          defaultPageSize={5}
          filterOptions={['Grand Wedding Muhurtham', 'Upanayanam & Gruhapravesam', 'Major Festival Feast']}
          filterPlaceholder="Filter dates, tithi..."
          className="w-full text-left border-collapse min-w-[900px]"
        >
          <thead>
            <tr className="bg-amber-50/70 text-[11px] font-extrabold text-[#1E1B4B] uppercase tracking-wider border-b border-[#E2E8F0]">
              <th className="py-3 px-4">Date &amp; Tithi</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Lagnam / Window</th>
              <th className="py-3 px-4">Demand Level</th>
              <th className="py-3 px-4">Bookings &amp; Availability</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {dates.map((m) => (
              <tr key={m.id} className="hover:bg-amber-50/20 transition align-top">
                <td className="py-3.5 px-4 max-w-[240px]">
                  <p className="font-extrabold text-[#1E1B4B]">{m.date}</p>
                  <p className="text-[11px] text-amber-900 font-medium mt-0.5">{m.tithi}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-gray-700">
                  {m.category}
                </td>
                <td className="py-3.5 px-4 max-w-[200px] font-extrabold text-[#5B21B6]">
                  {m.muhurthamTime}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    m.demandLevel.includes('Extreme') ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {m.demandLevel}
                  </span>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-800">{m.bookedEvents} Events Confirmed</p>
                  <p className={`text-[11px] font-black mt-0.5 ${m.availableCapacity === 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                    {m.availableCapacity === 0 ? 'Fully Booked (House Full)' : `${m.availableCapacity} Slot Available`}
                  </p>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingDate(m)}
                      className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6] cursor-pointer"
                      title="Edit Muhurtham"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteDateId(m.id)}
                      className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600 cursor-pointer"
                      title="Delete Muhurtham"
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

      {/* Add Muhurtham Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddDate} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Add Auspicious Muhurtham Date</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Date & Day</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2026-04-12 (Sunday)"
                  value={newDate.date}
                  onChange={e => setNewDate({ ...newDate, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Tithi / Nakshatram Details</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chaitra Shukla Dashami • Rohini Nakshatram"
                  value={newDate.tithi}
                  onChange={e => setNewDate({ ...newDate, tithi: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Lagnam / Window</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 09:15 AM (Mithuna Lagnam)"
                    value={newDate.muhurthamTime}
                    onChange={e => setNewDate({ ...newDate, muhurthamTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={newDate.category}
                    onChange={e => setNewDate({ ...newDate, category: e.target.value as MuhurthamDate['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Grand Wedding Muhurtham">Grand Wedding Muhurtham</option>
                    <option value="Upanayanam & Gruhapravesam">Upanayanam & Gruhapravesam</option>
                    <option value="Major Festival Feast">Major Festival Feast</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Demand Level</label>
                  <select
                    value={newDate.demandLevel}
                    onChange={e => setNewDate({ ...newDate, demandLevel: e.target.value as MuhurthamDate['demandLevel'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Extreme Peak (5x Booking Demand)">Extreme Peak</option>
                    <option value="High Demand">High Demand</option>
                    <option value="Auspicious Regular">Auspicious Regular</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Available Kitchen Slots</label>
                  <input
                    type="number"
                    value={newDate.availableCapacity}
                    onChange={e => setNewDate({ ...newDate, availableCapacity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Save Date
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Muhurtham Modal */}
      {editingDate && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdateDate} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Muhurtham Date</h3>
              <button
                type="button"
                onClick={() => setEditingDate(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Date & Day</label>
                <input
                  type="text"
                  required
                  value={editingDate.date}
                  onChange={e => setEditingDate({ ...editingDate, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Tithi / Nakshatram</label>
                <input
                  type="text"
                  required
                  value={editingDate.tithi}
                  onChange={e => setEditingDate({ ...editingDate, tithi: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Lagnam / Window</label>
                  <input
                    type="text"
                    value={editingDate.muhurthamTime}
                    onChange={e => setEditingDate({ ...editingDate, muhurthamTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Demand Level</label>
                  <select
                    value={editingDate.demandLevel}
                    onChange={e => setEditingDate({ ...editingDate, demandLevel: e.target.value as MuhurthamDate['demandLevel'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Extreme Peak (5x Booking Demand)">Extreme Peak</option>
                    <option value="High Demand">High Demand</option>
                    <option value="Auspicious Regular">Auspicious Regular</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Booked Events</label>
                  <input
                    type="number"
                    value={editingDate.bookedEvents}
                    onChange={e => setEditingDate({ ...editingDate, bookedEvents: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Available Slots</label>
                  <input
                    type="number"
                    value={editingDate.availableCapacity}
                    onChange={e => setEditingDate({ ...editingDate, availableCapacity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingDate(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteDateId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Remove Muhurtham Date?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to remove this date from the auspicious calendar?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteDateId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteDate(deleteDateId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
