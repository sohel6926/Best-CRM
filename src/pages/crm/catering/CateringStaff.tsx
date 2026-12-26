import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Users, UserPlus, Clock, CheckCircle, AlertTriangle, 
  Phone, Calendar, Award, Banknote, ShieldCheck, ChevronRight,
  Edit3, Trash2, X, Save
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface StaffMember {
  id: string;
  name: string;
  role: 'Head Chef (Ustaad)' | 'Halwai / Sweet Master' | 'Tandoor Karigar' | 'Service Boy / Waiter' | 'Bartender' | 'Cleaner / Deg Washer';
  phone: string;
  dailyBhatta: number; // Daily wage in INR
  advancePaid: number;
  status: 'Confirmed' | 'Pending Attendance' | 'Paid & Cleared';
  assignedEvent: string;
}

export const CateringStaff: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [guestCount, setGuestCount] = useState(600);
  const [serviceRatio, setServiceRatio] = useState(25); // 1 server per 25 guests

  const [staffList, setStaffList] = useSyncedCrmState<StaffMember>('catering-crm', 'staff', [
    { id: 'st-1', name: 'Master Chef Ramzan Ali', role: 'Head Chef (Ustaad)', phone: '+91 98210 44102', dailyBhatta: 3500, advancePaid: 1500, status: 'Confirmed', assignedEvent: 'Verma Royal Wedding' },
    { id: 'st-2', name: 'Kishore Halwai (Bengali Sweets)', role: 'Halwai / Sweet Master', phone: '+91 98451 22901', dailyBhatta: 2800, advancePaid: 1000, status: 'Confirmed', assignedEvent: 'Verma Royal Wedding' },
    { id: 'st-3', name: 'Munna Bhai Tandoor', role: 'Tandoor Karigar', phone: '+91 97112 00412', dailyBhatta: 1800, advancePaid: 500, status: 'Confirmed', assignedEvent: 'Verma Royal Wedding' },
    { id: 'st-4', name: 'Dinesh Kumar (Team Captain)', role: 'Service Boy / Waiter', phone: '+91 96541 33219', dailyBhatta: 1200, advancePaid: 0, status: 'Confirmed', assignedEvent: 'Verma Royal Wedding' },
    { id: 'st-5', name: 'Suraj & 15 Boys (Agency)', role: 'Service Boy / Waiter', phone: '+91 98114 99018', dailyBhatta: 10500, advancePaid: 3000, status: 'Confirmed', assignedEvent: 'Verma Royal Wedding' },
    { id: 'st-6', name: 'Deepak Mixologist', role: 'Bartender', phone: '+91 99230 11842', dailyBhatta: 2000, advancePaid: 1000, status: 'Confirmed', assignedEvent: 'Verma Royal Wedding' },
    { id: 'st-7', name: 'Bablu Deg Cleaning Crew', role: 'Cleaner / Deg Washer', phone: '+91 94120 77319', dailyBhatta: 2400, advancePaid: 1000, status: 'Confirmed', assignedEvent: 'Verma Royal Wedding' },
  ]);

  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<StaffMember, 'id'>>({
    name: '',
    role: 'Service Boy / Waiter',
    phone: '',
    dailyBhatta: 1200,
    advancePaid: 0,
    status: 'Confirmed',
    assignedEvent: 'Verma Royal Wedding',
  });

  const openAddModal = () => {
    setEditingStaff(null);
    setFormData({
      name: '',
      role: 'Service Boy / Waiter',
      phone: '',
      dailyBhatta: 1200,
      advancePaid: 0,
      status: 'Confirmed',
      assignedEvent: 'Verma Royal Wedding',
    });
    setModalMode('add');
  };

  const openEditModal = (st: StaffMember) => {
    setEditingStaff(st);
    setFormData({
      name: st.name,
      role: st.role,
      phone: st.phone,
      dailyBhatta: st.dailyBhatta,
      advancePaid: st.advancePaid,
      status: st.status,
      assignedEvent: st.assignedEvent,
    });
    setModalMode('edit');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (modalMode === 'add') {
      const newStaff: StaffMember = {
        id: `st-${Date.now()}`,
        ...formData,
      };
      setStaffList(prev => [...prev, newStaff]);
      onNotify?.(`Added "${formData.name}" to kitchen crew roster!`);
    } else if (modalMode === 'edit' && editingStaff) {
      setStaffList(prev => prev.map(s => s.id === editingStaff.id ? { ...s, ...formData } : s));
      onNotify?.(`Updated "${formData.name}" details!`);
    }

    setModalMode(null);
    setEditingStaff(null);
  };

  const handleDelete = (id: string) => {
    const st = staffList.find(s => s.id === id);
    setStaffList(prev => prev.filter(s => s.id !== id));
    setDeleteId(null);
    onNotify?.(`Removed "${st?.name || 'Staff'}" from crew roster.`);
  };

  // Calculations
  const recommendedWaiters = Math.ceil(guestCount / serviceRatio);
  const totalWages = staffList.reduce((acc, curr) => acc + curr.dailyBhatta, 0);
  const totalAdvances = staffList.reduce((acc, curr) => acc + curr.advancePaid, 0);
  const balanceToPay = totalWages - totalAdvances;

  const markPaid = (id: string) => {
    setStaffList(prev => 
      prev.map(st => st.id === id ? { ...st, status: 'Paid & Cleared', advancePaid: st.dailyBhatta } : st)
    );
    onNotify?.("Staff bhatta marked as settled & cleared");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Cooks, Halwai & Service Roster</h2>
            <p className="text-sm text-gray-500">Auto-calculate waiter count based on guest scale, track daily bhatta, and clear advances</p>
          </div>
        </div>

        <button 
          onClick={openAddModal}
          className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> Add Crew Member
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Recommended Service Boys</div>
          <div className="text-2xl font-bold text-purple-900 mt-1">{recommendedWaiters} <span className="text-xs font-normal text-gray-500">crew</span></div>
          <div className="text-[11px] text-gray-500 mt-0.5">Ratio: 1 waiter per {serviceRatio} guests</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Total Crew Daily Bhatta</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">₹{totalWages.toLocaleString()}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">{staffList.length} roster assignments</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Advances Handed Out</div>
          <div className="text-2xl font-bold text-amber-700 mt-1">₹{totalAdvances.toLocaleString()}</div>
          <div className="text-[11px] text-amber-600 mt-0.5 font-medium">Pre-event kitchen prep cash</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Post-Event Balance Due</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">₹{balanceToPay.toLocaleString()}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">Payable at midnight shift end</div>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 px-4 py-3 border-b border-purple-100">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
            Assigned Kitchen & Dining Personnel ({staffList.length})
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-medium">Service Ratio:</span>
            <select
              value={serviceRatio}
              onChange={e => setServiceRatio(Number(e.target.value))}
              className="text-xs bg-purple-50 text-purple-900 font-bold px-2 py-1 rounded-lg border border-purple-200 focus:outline-none"
            >
              <option value={20}>1 per 20 guests (VIP Luxe)</option>
              <option value={25}>1 per 25 guests (Standard Buffet)</option>
              <option value={35}>1 per 35 guests (Economy)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs min-w-[900px]">
            <thead className="bg-purple-50/70 text-purple-900 font-semibold border-b border-purple-100">
              <tr>
                <th className="py-3 px-4">Staff / Karigar Name</th>
                <th className="py-3 px-4 text-center">Designation</th>
                <th className="py-3 px-4 text-center">Phone</th>
                <th className="py-3 px-4 text-center">Daily Bhatta</th>
                <th className="py-3 px-4 text-center">Advance Paid</th>
                <th className="py-3 px-4 text-center">Pending Balance</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {staffList.map(st => {
                const pending = st.dailyBhatta - st.advancePaid;
                return (
                  <tr key={st.id} className="hover:bg-purple-50/30 transition-all">
                    <td className="py-3.5 px-4 font-bold text-gray-900 whitespace-nowrap">{st.name}</td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 font-semibold rounded-md border border-purple-100 whitespace-nowrap inline-block">
                        {st.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 font-mono whitespace-nowrap text-center">{st.phone}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-gray-900">₹{st.dailyBhatta.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-right text-amber-700 font-semibold">₹{st.advancePaid.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-purple-900">₹{pending.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        st.status === 'Paid & Cleared' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-purple-50 text-purple-700 border border-purple-200'
                      }`}>
                        {st.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {st.status !== 'Paid & Cleared' ? (
                          <button 
                            onClick={() => markPaid(st.id)}
                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold rounded-lg shadow-sm"
                          >
                            Clear
                          </button>
                        ) : (
                          <span className="text-[10px] text-emerald-600 font-semibold">✓</span>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(st)}
                          className="p-1 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50"
                          title="Edit Staff"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(st.id)}
                          className="p-1 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50"
                          title="Delete Staff"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </PaginatedTable>
        </div>
      </div>

      {/* Add / Edit Staff Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleFormSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {modalMode === 'add' ? 'Add Crew Member' : `Edit: ${editingStaff?.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Staff / Karigar Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Chef Ramzan Ali"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Role / Designation</label>
                  <select
                    value={formData.role}
                    onChange={e => setFormData({ ...formData, role: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="Head Chef (Ustaad)">Head Chef (Ustaad)</option>
                    <option value="Halwai / Sweet Master">Halwai / Sweet Master</option>
                    <option value="Tandoor Karigar">Tandoor Karigar</option>
                    <option value="Service Boy / Waiter">Service Boy / Waiter</option>
                    <option value="Bartender">Bartender</option>
                    <option value="Cleaner / Deg Washer">Cleaner / Deg Washer</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98480 00000"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Daily Bhatta (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.dailyBhatta}
                    onChange={e => setFormData({ ...formData, dailyBhatta: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Advance Paid (₹)</label>
                  <input
                    type="number"
                    value={formData.advancePaid}
                    onChange={e => setFormData({ ...formData, advancePaid: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Pending Attendance">Pending Attendance</option>
                    <option value="Paid & Cleared">Paid & Cleared</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Assigned Event</label>
                  <input
                    type="text"
                    placeholder="e.g. Srikanth Wedding"
                    value={formData.assignedEvent}
                    onChange={e => setFormData({ ...formData, assignedEvent: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{modalMode === 'add' ? 'Save Crew' : 'Update Crew'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-extrabold text-base text-gray-900">Confirm Deletion</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this staff member from the crew roster?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Delete Crew
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
