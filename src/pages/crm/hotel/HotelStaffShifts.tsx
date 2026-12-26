import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Users, Clock, Calendar, CheckCircle2, AlertCircle, 
  Search, Plus, ShieldCheck, UserCheck, DollarSign, Filter, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface StaffMember {
  id: string;
  name: string;
  role: 'Front Desk' | 'Housekeeping' | 'F&B Service' | 'Kitchen' | 'Security';
  shift: 'Morning (07:00 - 15:30)' | 'Evening (15:00 - 23:30)' | 'Night (23:00 - 07:30)';
  status: 'On Duty' | 'Off Duty' | 'On Leave';
  attendanceToday: 'Present' | 'Late' | 'Absent';
  monthlySalary: number;
  phone: string;
}

export const HotelStaffShifts: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedShift, setSelectedShift] = useState('ALL');

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [deleteStaffId, setDeleteStaffId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<StaffMember>>({
    name: '',
    role: 'Front Desk',
    shift: 'Morning (07:00 - 15:30)',
    status: 'On Duty',
    attendanceToday: 'Present',
    monthlySalary: 25000,
    phone: ''
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    const newS: StaffMember = {
      id: `STF-${Math.floor(10 + Math.random() * 90)}`,
      name: formData.name,
      role: (formData.role as any) || 'Front Desk',
      shift: (formData.shift as any) || 'Morning (07:00 - 15:30)',
      status: (formData.status as any) || 'On Duty',
      attendanceToday: (formData.attendanceToday as any) || 'Present',
      monthlySalary: Number(formData.monthlySalary) || 20000,
      phone: formData.phone || '+91 98000 00000'
    };
    setStaffList([newS, ...staffList]);
    setShowAddModal(false);
    onNotify?.("Staff shift member added successfully!");
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    setStaffList(prev => prev.map(s => s.id === editingStaff.id ? editingStaff : s));
    setEditingStaff(null);
    onNotify?.("Staff shift details updated!");
  };

  const handleDelete = () => {
    if (!deleteStaffId) return;
    setStaffList(prev => prev.filter(s => s.id !== deleteStaffId));
    setDeleteStaffId(null);
    onNotify?.("Staff member removed from shift roster!");
  };

  const [staffList, setStaffList] = useSyncedCrmState<StaffMember>('hotel-crm', 'staff-shifts', [
    {
      id: 'STF-01',
      name: 'Rajesh Goud',
      role: 'Front Desk',
      shift: 'Morning (07:00 - 15:30)',
      status: 'On Duty',
      attendanceToday: 'Present',
      monthlySalary: 28000,
      phone: '+91 98481 11223'
    },
    {
      id: 'STF-02',
      name: 'Sunita Mehra',
      role: 'Housekeeping',
      shift: 'Morning (07:00 - 15:30)',
      status: 'On Duty',
      attendanceToday: 'Present',
      monthlySalary: 18500,
      phone: '+91 97011 22334'
    },
    {
      id: 'STF-03',
      name: 'Vikram Chary',
      role: 'Front Desk',
      shift: 'Evening (15:00 - 23:30)',
      status: 'Off Duty',
      attendanceToday: 'Present',
      monthlySalary: 26000,
      phone: '+91 98882 33445'
    },
    {
      id: 'STF-04',
      name: 'Chef Harish Rawat',
      role: 'Kitchen',
      shift: 'Morning (07:00 - 15:30)',
      status: 'On Duty',
      attendanceToday: 'Present',
      monthlySalary: 38000,
      phone: '+91 99123 44556'
    },
    {
      id: 'STF-05',
      name: 'M. Ramesh',
      role: 'Security',
      shift: 'Night (23:00 - 07:30)',
      status: 'Off Duty',
      attendanceToday: 'Present',
      monthlySalary: 19000,
      phone: '+91 94411 55667'
    }
  ]);

  const toggleDuty = (id: string) => {
    setStaffList(staffList.map(s => {
      if (s.id === id) {
        const nextStatus = s.status === 'On Duty' ? 'Off Duty' : 'On Duty';
        onNotify?.(`${s.name} marked ${nextStatus}`);
        return { ...s, status: nextStatus };
      }
      return s;
    }));
  };

  const filtered = staffList.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesShift = selectedShift === 'ALL' || s.shift.startsWith(selectedShift);
    return matchesSearch && matchesShift;
  });

  return (
    <div className="space-y-6">
      {/* Module Title Card */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Clock className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-extrabold text-gray-900">Hotel Staff Roster & Duty Shifts</h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Manage front desk rotations, housekeeping floor allocations, and biometric attendance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNotify?.('Today’s hotel duty roster sent to staff WhatsApp group!')}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Calendar className="w-4 h-4" />
          <span>Publish Shift Roster</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Currently On Duty</span>
          <div className="text-xl font-extrabold text-gray-900 mt-1">
            {staffList.filter(s => s.status === 'On Duty').length} / {staffList.length} Staff
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">100% Floor Coverage</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Morning Shift Staff</span>
          <div className="text-xl font-extrabold text-[#5B21B6] mt-1">3 Active</div>
          <span className="text-[11px] text-gray-400">Ends at 03:30 PM</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Evening Shift Handover</span>
          <div className="text-xl font-extrabold text-amber-600 mt-1">1 Checked In</div>
          <span className="text-[11px] text-gray-400">Briefing at 03:00 PM</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Monthly Payroll Estimate</span>
          <div className="text-xl font-extrabold text-gray-900 mt-1">
            ₹{staffList.reduce((sum, s) => sum + s.monthlySalary, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">5 Team Members</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search staff by name or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'Morning', 'Evening', 'Night'].map(shift => (
            <button
              key={shift}
              type="button"
              onClick={() => setSelectedShift(shift)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedShift === shift ? 'bg-[#5B21B6] text-white shadow-xs' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {shift}
            </button>
          ))}
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Staff Profile</th>
                <th className="px-4 py-3">Role & Dept</th>
                <th className="px-4 py-3">Assigned Shift</th>
                <th className="px-4 py-3">Monthly Pay</th>
                <th className="px-4 py-3">Duty Status</th>
                <th className="px-4 py-3 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(s => (
                <tr key={s.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-gray-900">{s.name}</div>
                    <div className="text-[11px] text-gray-400">{s.id} • {s.phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-[#5B21B6]">{s.role}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-gray-800 font-semibold">{s.shift}</div>
                    <div className="text-[10px] text-emerald-700">Today: {s.attendanceToday}</div>
                  </td>
                  <td className="px-4 py-3 font-extrabold text-gray-900">
                    ₹{s.monthlySalary.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      s.status === 'On Duty' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleDuty(s.id)}
                      className="px-2.5 py-1 bg-purple-50 text-[#5B21B6] hover:bg-purple-100 font-bold rounded-lg text-[11px] transition cursor-pointer"
                    >
                      {s.status === 'On Duty' ? 'Mark Off-Duty' : 'Punch In'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </PaginatedTable>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Assign Staff Shift</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Staff Name</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Anand Varma" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Role</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value as any })}>
                    <option value="Front Desk">Front Desk</option>
                    <option value="Housekeeping">Housekeeping</option>
                    <option value="F&B Service">F&B Service</option>
                    <option value="Kitchen">Kitchen</option>
                    <option value="Security">Security</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Phone</label>
                  <input type="tel" inputMode="numeric" maxLength={10} className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit mobile number" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Shift Timing</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.shift} onChange={e => setFormData({ ...formData, shift: e.target.value as any })}>
                    <option value="Morning (07:00 - 15:30)">Morning</option>
                    <option value="Evening (15:00 - 23:30)">Evening</option>
                    <option value="Night (23:00 - 07:30)">Night</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Salary (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.monthlySalary || 20000} onChange={e => setFormData({ ...formData, monthlySalary: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Assign Shift</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingStaff && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Edit Staff Shift</h3>
              <button onClick={() => setEditingStaff(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Staff Name</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.name} onChange={e => setEditingStaff({ ...editingStaff, name: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Role</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.role} onChange={e => setEditingStaff({ ...editingStaff, role: e.target.value as any })}>
                    <option value="Front Desk">Front Desk</option>
                    <option value="Housekeeping">Housekeeping</option>
                    <option value="F&B Service">F&B Service</option>
                    <option value="Kitchen">Kitchen</option>
                    <option value="Security">Security</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Shift</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.shift} onChange={e => setEditingStaff({ ...editingStaff, shift: e.target.value as any })}>
                    <option value="Morning (07:00 - 15:30)">Morning</option>
                    <option value="Evening (15:00 - 23:30)">Evening</option>
                    <option value="Night (23:00 - 07:30)">Night</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Duty Status</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.status} onChange={e => setEditingStaff({ ...editingStaff, status: e.target.value as any })}>
                    <option value="On Duty">On Duty</option>
                    <option value="Off Duty">Off Duty</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Salary (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.monthlySalary} onChange={e => setEditingStaff({ ...editingStaff, monthlySalary: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingStaff(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteStaffId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Remove Staff Member?</h3>
            <p className="text-xs text-gray-500 mt-1">This staff member will be removed from shift scheduling.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteStaffId(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};