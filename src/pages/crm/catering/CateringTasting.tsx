import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Sparkles, Calendar, CheckCircle2, Star, Clock, 
  UserCheck, ThumbsUp, MessageSquare, Plus, FileCheck,
  Edit3, Trash2, X, Save
} from 'lucide-react';

interface TastingSession {
  id: string;
  clientName: string;
  phone: string;
  eventType: string;
  date: string;
  time: string;
  status: 'Scheduled' | 'Completed & Approved' | 'Revision Requested';
  guestCount: number;
  dishesToTaste: string[];
  feedbackNotes: string;
  spicePreference: 'Mild / Jain' | 'Medium / Balanced' | 'Spicy / Desi';
  contractSigned: boolean;
}

export const CateringTasting: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [sessions, setSessions] = useSyncedCrmState<TastingSession>('catering-crm', 'tasting', [
    {
      id: 't-1',
      clientName: 'Sunil Verma & Family',
      phone: '+91 98234 11209',
      eventType: 'Daughter Wedding (600 guests)',
      date: 'Nov 28, 2026',
      time: '02:00 PM',
      status: 'Completed & Approved',
      guestCount: 4,
      dishesToTaste: ['Dal Makhani', 'Paneer Tikka Angara', 'Subz Dum Handi Biryani', 'Kesari Rasmalai'],
      feedbackNotes: 'Loved the Dal Makhani rich texture. Requested slightly less cardamom in Rasmalai. Approved final menu on spot.',
      spicePreference: 'Medium / Balanced',
      contractSigned: true
    },
    {
      id: 't-2',
      clientName: 'Vikramaditya Oberoi',
      phone: '+91 99100 87342',
      eventType: 'Silver Jubilee Gala (350 guests)',
      date: 'Dec 02, 2026',
      time: '07:30 PM',
      status: 'Scheduled',
      guestCount: 6,
      dishesToTaste: ['Mutton Dum Biryani', 'Chicken Malai Tikka', 'Tawa Ice Cream Rolls', 'Live Chaat'],
      feedbackNotes: 'Client family visiting from UK. Prefers authentic Lucknowi aroma.',
      spicePreference: 'Mild / Jain',
      contractSigned: false
    },
    {
      id: 't-3',
      clientName: 'Dr. Anjali Deshmukh',
      phone: '+91 97654 32100',
      eventType: 'Medical Conference Dinner (250 guests)',
      date: 'Dec 04, 2026',
      time: '01:00 PM',
      status: 'Revision Requested',
      guestCount: 3,
      dishesToTaste: ['Hara Bhara Kebab', 'Paneer Butter Masala', 'Gulab Jamun with Rabdi'],
      feedbackNotes: 'Paneer gravy had too much butter; requested lighter homestyle gravy recipe for doctors summit.',
      spicePreference: 'Medium / Balanced',
      contractSigned: false
    }
  ]);

  const [activeFilter, setActiveFilter] = useState<'All' | 'Scheduled' | 'Completed & Approved'>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSession, setEditingSession] = useState<TastingSession | null>(null);
  const [deleteSessionId, setDeleteSessionId] = useState<string | null>(null);

  const [newSession, setNewSession] = useState({
    clientName: '',
    phone: '',
    eventType: 'Wedding Reception (500 guests)',
    date: 'Dec 10, 2026',
    time: '01:00 PM',
    status: 'Scheduled' as TastingSession['status'],
    guestCount: 4,
    dishesString: 'Biryani, Dal Makhani, Paneer Tikka, Rasmalai',
    feedbackNotes: '',
    spicePreference: 'Medium / Balanced' as TastingSession['spicePreference'],
    contractSigned: false,
  });

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSession.clientName.trim()) return;

    const created: TastingSession = {
      id: `t-${sessions.length + 1}`,
      clientName: newSession.clientName,
      phone: newSession.phone || '+91 98480 00000',
      eventType: newSession.eventType,
      date: newSession.date,
      time: newSession.time,
      status: newSession.status,
      guestCount: Number(newSession.guestCount) || 4,
      dishesToTaste: newSession.dishesString.split(',').map(d => d.trim()).filter(Boolean),
      feedbackNotes: newSession.feedbackNotes || 'Tasting session scheduled',
      spicePreference: newSession.spicePreference,
      contractSigned: newSession.contractSigned,
    };

    setSessions(prev => [created, ...prev]);
    setShowAddModal(false);
    setNewSession({
      clientName: '',
      phone: '',
      eventType: 'Wedding Reception (500 guests)',
      date: 'Dec 10, 2026',
      time: '01:00 PM',
      status: 'Scheduled',
      guestCount: 4,
      dishesString: 'Biryani, Dal Makhani, Paneer Tikka, Rasmalai',
      feedbackNotes: '',
      spicePreference: 'Medium / Balanced',
      contractSigned: false,
    });
    onNotify?.(`Tasting session booked for ${created.clientName}!`);
  };

  const handleUpdateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSession) return;

    setSessions(prev => prev.map(s => s.id === editingSession.id ? editingSession : s));
    setEditingSession(null);
    onNotify?.(`Tasting session for ${editingSession.clientName} updated!`);
  };

  const handleDeleteSession = (id: string) => {
    const s = sessions.find(item => item.id === id);
    setSessions(prev => prev.filter(item => item.id !== id));
    setDeleteSessionId(null);
    onNotify?.(`Tasting session for ${s?.clientName || id} removed.`);
  };

  const filteredSessions = activeFilter === 'All' 
    ? sessions 
    : sessions.filter(s => s.status === activeFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Food Tasting & Client Menu Sign-Off</h2>
            <p className="text-sm text-gray-500">Record live tasting sessions, capture specific spice preferences, and secure client sign-off</p>
          </div>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-purple-950 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Book Food Tasting
        </button>
      </div>

      {/* Tasting Sessions Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
              <th className="py-3 px-4">Client &amp; Phone</th>
              <th className="py-3 px-4">Event &amp; Date</th>
              <th className="py-3 px-4">Dishes Sampled</th>
              <th className="py-3 px-4">Spice &amp; Notes</th>
              <th className="py-3 px-4">Status &amp; Sign-Off</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-50 text-xs">
            {filteredSessions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  No tasting sessions found.
                </td>
              </tr>
            ) : (
              filteredSessions.map(session => (
                <tr key={session.id} className="hover:bg-purple-50/30 transition align-top">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-gray-900">{session.clientName}</p>
                    <a href={`tel:${session.phone}`} className="text-[11px] text-purple-700 font-mono hover:underline">
                      {session.phone}
                    </a>
                    <p className="text-[11px] text-gray-500 mt-0.5">{session.guestCount} Family Members</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[200px]">
                    <p className="font-semibold text-gray-800">{session.eventType}</p>
                    <p className="text-[11px] font-bold text-purple-900 mt-0.5">{session.date} • {session.time}</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[230px]">
                    <div className="flex flex-wrap gap-1">
                      {session.dishesToTaste.map((dish, i) => (
                        <span key={i} className="px-2 py-0.5 bg-purple-50 text-purple-800 rounded text-[11px] font-medium border border-purple-100">
                          {dish}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 max-w-[250px]">
                    <span className="inline-block text-[11px] font-bold text-purple-900 mb-0.5">
                      Spice: {session.spicePreference}
                    </span>
                    <p className="text-gray-600 italic">"{session.feedbackNotes}"</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap space-y-1.5">
                    <div>
                      <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                        session.status === 'Completed & Approved'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : session.status === 'Scheduled'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {session.status}
                      </span>
                    </div>
                    {session.contractSigned ? (
                      <span className="text-[11px] font-bold text-emerald-700 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Signed Off
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNotify?.(`Menu signed off for ${session.clientName}`)}
                        className="px-2 py-0.5 bg-purple-700 hover:bg-purple-800 text-white rounded-md text-[11px] font-semibold cursor-pointer"
                      >
                        Sign Off
                      </button>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onNotify?.(`WhatsApp tasting summary sent to ${session.clientName}`)}
                        className="p-1.5 text-gray-500 hover:text-purple-700 rounded-lg hover:bg-purple-50 cursor-pointer"
                        title="Send WhatsApp Summary"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSession(session)}
                        className="p-1.5 border border-purple-200 bg-purple-50 hover:bg-purple-100 rounded-lg text-[#5B21B6] cursor-pointer"
                        title="Edit Tasting Session"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteSessionId(session.id)}
                        className="p-1.5 border border-red-200 bg-red-50 hover:bg-red-100 rounded-lg text-red-600 cursor-pointer"
                        title="Delete Session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </PaginatedTable>
      </div>

      {/* Book Tasting Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddSession} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Book Food Tasting Session</h3>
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
                <label className="font-bold text-gray-700 block mb-1">Client / Family Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Reddy & Family"
                  value={newSession.clientName}
                  onChange={e => setNewSession({ ...newSession, clientName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={newSession.phone}
                    onChange={e => setNewSession({ ...newSession, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Event Type & Pax</label>
                  <input
                    type="text"
                    placeholder="Wedding (800 guests)"
                    value={newSession.eventType}
                    onChange={e => setNewSession({ ...newSession, eventType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Date</label>
                  <input
                    type="text"
                    placeholder="Dec 12, 2026"
                    value={newSession.date}
                    onChange={e => setNewSession({ ...newSession, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Time</label>
                  <input
                    type="text"
                    placeholder="01:00 PM"
                    value={newSession.time}
                    onChange={e => setNewSession({ ...newSession, time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Dishes to Sample (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Dum Biryani, Paneer Butter Masala, Rasmalai"
                  value={newSession.dishesString}
                  onChange={e => setNewSession({ ...newSession, dishesString: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Spice Preference</label>
                  <select
                    value={newSession.spicePreference}
                    onChange={e => setNewSession({ ...newSession, spicePreference: e.target.value as TastingSession['spicePreference'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Mild / Jain">Mild / Jain</option>
                    <option value="Medium / Balanced">Medium / Balanced</option>
                    <option value="Spicy / Desi">Spicy / Desi</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Attending Guests</label>
                  <input
                    type="number"
                    value={newSession.guestCount}
                    onChange={e => setNewSession({ ...newSession, guestCount: Number(e.target.value) })}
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
                className="px-4 py-2 bg-amber-500 text-purple-950 rounded-xl text-xs font-bold hover:bg-amber-400"
              >
                Schedule Tasting
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Tasting Modal */}
      {editingSession && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdateSession} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Tasting Session</h3>
              <button
                type="button"
                onClick={() => setEditingSession(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  value={editingSession.clientName}
                  onChange={e => setEditingSession({ ...editingSession, clientName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingSession.status}
                    onChange={e => setEditingSession({ ...editingSession, status: e.target.value as TastingSession['status'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed & Approved">Completed & Approved</option>
                    <option value="Revision Requested">Revision Requested</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Spice Level</label>
                  <select
                    value={editingSession.spicePreference}
                    onChange={e => setEditingSession({ ...editingSession, spicePreference: e.target.value as TastingSession['spicePreference'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Mild / Jain">Mild / Jain</option>
                    <option value="Medium / Balanced">Medium / Balanced</option>
                    <option value="Spicy / Desi">Spicy / Desi</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Date</label>
                  <input
                    type="text"
                    value={editingSession.date}
                    onChange={e => setEditingSession({ ...editingSession, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Time</label>
                  <input
                    type="text"
                    value={editingSession.time}
                    onChange={e => setEditingSession({ ...editingSession, time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Tasting Feedback Notes</label>
                <textarea
                  rows={2}
                  value={editingSession.feedbackNotes}
                  onChange={e => setEditingSession({ ...editingSession, feedbackNotes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="editContractSigned"
                  checked={editingSession.contractSigned}
                  onChange={e => setEditingSession({ ...editingSession, contractSigned: e.target.checked })}
                  className="rounded text-[#5B21B6]"
                />
                <label htmlFor="editContractSigned" className="font-bold text-gray-700 cursor-pointer">
                  Menu Approved & Contract Signed
                </label>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingSession(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Tasting
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteSessionId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Cancel Tasting Session?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to cancel this client tasting booking?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteSessionId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSession(deleteSessionId)}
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
