import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Users, Shield, Phone, Clock, CheckCircle2, 
  Calendar, Award, UserPlus, DollarSign, Sparkles, Plus, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface HostelStaffMember {
  id: string;
  name: string;
  role: 'Resident Warden' | 'Night Security Guard' | 'Day Security Guard' | 'Head Mess Cook' | 'Kitchen Helper' | 'Daily Housekeeper / Sweeper';
  phone: string;
  shiftTiming: string;
  monthlySalary: number;
  advanceTaken: number;
  todayAttendance: 'Present' | 'On Leave' | 'Night Duty';
}

export const HostelStaff: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [staff, setStaff] = useSyncedCrmState<HostelStaffMember>('hostel-crm', 'staff', [
    {
      id: 'st-1',
      name: 'Col. R. S. Rathore (Retd.)',
      role: 'Resident Warden',
      phone: '+91 98210 11200',
      shiftTiming: '24/7 Campus Resident',
      monthlySalary: 45000,
      advanceTaken: 0,
      todayAttendance: 'Present'
    },
    {
      id: 'st-2',
      name: 'Bahadur Singh (Ex-Army)',
      role: 'Night Security Guard',
      phone: '+91 97110 44321',
      shiftTiming: '08:00 PM - 08:00 AM',
      monthlySalary: 18500,
      advanceTaken: 2000,
      todayAttendance: 'Night Duty'
    },
    {
      id: 'st-3',
      name: 'Mohan Lal',
      role: 'Day Security Guard',
      phone: '+91 96540 22109',
      shiftTiming: '08:00 AM - 08:00 PM',
      monthlySalary: 16500,
      advanceTaken: 0,
      todayAttendance: 'Present'
    },
    {
      id: 'st-4',
      name: 'Ustaad Maharaj Badri Prasad',
      role: 'Head Mess Cook',
      phone: '+91 98450 99812',
      shiftTiming: '06:00 AM - 02:00 PM & 06:00 PM - 09:30 PM',
      monthlySalary: 28000,
      advanceTaken: 5000,
      todayAttendance: 'Present'
    },
    {
      id: 'st-5',
      name: 'Sunita Bai',
      role: 'Daily Housekeeper / Sweeper',
      phone: '+91 99002 33418',
      shiftTiming: '07:00 AM - 04:00 PM',
      monthlySalary: 14000,
      advanceTaken: 1000,
      todayAttendance: 'Present'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<HostelStaffMember | null>(null);
  const [deleteStaffId, setDeleteStaffId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<HostelStaffMember>>({
    name: '',
    role: 'Resident Warden',
    phone: '',
    shiftTiming: '09:00 AM - 06:00 PM',
    monthlySalary: 20000,
    advanceTaken: 0,
    todayAttendance: 'Present'
  });

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    const newMember: HostelStaffMember = {
      id: `st-${Date.now()}`,
      name: formData.name,
      role: (formData.role as any) || 'Kitchen Helper',
      phone: formData.phone || '+91 90000 00000',
      shiftTiming: formData.shiftTiming || '09:00 AM - 06:00 PM',
      monthlySalary: Number(formData.monthlySalary) || 15000,
      advanceTaken: Number(formData.advanceTaken) || 0,
      todayAttendance: (formData.todayAttendance as any) || 'Present'
    };
    setStaff([newMember, ...staff]);
    setShowAddModal(false);
    setFormData({
      name: '',
      role: 'Resident Warden',
      phone: '',
      shiftTiming: '09:00 AM - 06:00 PM',
      monthlySalary: 20000,
      advanceTaken: 0,
      todayAttendance: 'Present'
    });
    onNotify?.("Staff member added successfully!");
  };

  const handleUpdateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    setStaff(prev => prev.map(s => s.id === editingStaff.id ? editingStaff : s));
    setEditingStaff(null);
    onNotify?.("Staff details updated successfully!");
  };

  const handleDeleteStaff = () => {
    if (!deleteStaffId) return;
    setStaff(prev => prev.filter(s => s.id !== deleteStaffId));
    setDeleteStaffId(null);
    onNotify?.("Staff member removed from roster!");
  };

  const totalMonthlyPayroll = staff.reduce((sum, s) => sum + s.monthlySalary, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Hostel Warden, Security & Housekeeping Roster</h2>
            <p className="text-sm text-gray-500">24/7 security guard shifts, daily housekeeping checklist, warden night desk & staff payroll</p>
          </div>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Staff Member
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Total On-Campus Staff</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">{staff.length} Members</div>
          <div className="text-[11px] text-purple-600 mt-0.5">Warden, Guards, Cooks & Maids</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Total Monthly Payroll</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">₹{totalMonthlyPayroll.toLocaleString()}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">Monthly salary budget</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Night Security Cover</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">100% Armed / Ex-Army</div>
          <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">Campus perimeter safe</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Daily Room Cleaning Status</div>
          <div className="text-2xl font-bold text-blue-700 mt-1">Floor 1 & 2 Completed</div>
          <div className="text-[11px] text-blue-600 mt-0.5">Bathrooms sanitized daily</div>
        </div>
      </div>

      {/* Staff Roster Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center px-4 py-3 border-b border-purple-100">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
            Staff Directory & Duty Shifts ({staff.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-purple-50/70 text-purple-900 font-semibold border-b border-purple-100">
              <tr>
                <th className="py-3 px-4">Staff Member</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Duty Shift Timing</th>
                <th className="py-3 px-4 text-right">Monthly Salary</th>
                <th className="py-3 px-4 text-right">Advance Taken</th>
                <th className="py-3 px-4 text-center">Today's Attendance</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {staff.map(s => (
                <tr key={s.id} className="hover:bg-purple-50/30 transition-all">
                  <td className="py-3.5 px-4 font-bold text-gray-900 whitespace-nowrap">{s.name}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="px-2 py-0.5 bg-purple-50 text-purple-700 font-semibold rounded border border-purple-100 text-[11px] whitespace-nowrap inline-block">
                      {s.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-600 font-mono whitespace-nowrap">{s.phone}</td>
                  <td className="py-3.5 px-4 text-gray-700 font-medium">{s.shiftTiming}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-gray-900">₹{s.monthlySalary.toLocaleString()}</td>
                  <td className="py-3.5 px-4 text-right text-amber-700 font-semibold">
                    {s.advanceTaken > 0 ? `₹${s.advanceTaken.toLocaleString()}` : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      s.todayAttendance === 'Present' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      s.todayAttendance === 'Night Duty' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                      'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {s.todayAttendance}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button 
                        onClick={() => { window.print(); onNotify?.(`Staff wage slip printed for ${s.name}`); }}
                        className="text-purple-700 hover:text-purple-900 font-bold text-xs"
                      >
                        Slip
                      </button>
                      <button 
                        onClick={() => setEditingStaff(s)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="Edit Staff"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => setDeleteStaffId(s.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                        title="Delete Staff"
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
      </div>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Add Staff Member</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateStaff} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Full Name</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Ramesh Kumar" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Role / Designation</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.role || 'Resident Warden'} onChange={e => setFormData({ ...formData, role: e.target.value as any })}>
                    <option value="Resident Warden">Resident Warden</option>
                    <option value="Night Security Guard">Night Security Guard</option>
                    <option value="Day Security Guard">Day Security Guard</option>
                    <option value="Head Mess Cook">Head Mess Cook</option>
                    <option value="Kitchen Helper">Kitchen Helper</option>
                    <option value="Daily Housekeeper / Sweeper">Daily Housekeeper / Sweeper</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Phone</label>
                  <input type="tel" inputMode="numeric" maxLength={10} className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit mobile number" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Shift Timing</label>
                <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.shiftTiming || ''} onChange={e => setFormData({ ...formData, shiftTiming: e.target.value })} placeholder="08:00 AM - 08:00 PM" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Monthly Salary (₹)</label>
                  <input type="number" required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.monthlySalary || 0} onChange={e => setFormData({ ...formData, monthlySalary: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Attendance Status</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.todayAttendance || 'Present'} onChange={e => setFormData({ ...formData, todayAttendance: e.target.value as any })}>
                    <option value="Present">Present</option>
                    <option value="Night Duty">Night Duty</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Save Member</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editingStaff && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Edit Staff Member</h3>
              <button onClick={() => setEditingStaff(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdateStaff} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Full Name</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.name} onChange={e => setEditingStaff({ ...editingStaff, name: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Role</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.role} onChange={e => setEditingStaff({ ...editingStaff, role: e.target.value as any })}>
                    <option value="Resident Warden">Resident Warden</option>
                    <option value="Night Security Guard">Night Security Guard</option>
                    <option value="Day Security Guard">Day Security Guard</option>
                    <option value="Head Mess Cook">Head Mess Cook</option>
                    <option value="Kitchen Helper">Kitchen Helper</option>
                    <option value="Daily Housekeeper / Sweeper">Daily Housekeeper / Sweeper</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Phone</label>
                  <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.phone} onChange={e => setEditingStaff({ ...editingStaff, phone: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Shift Timing</label>
                <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.shiftTiming} onChange={e => setEditingStaff({ ...editingStaff, shiftTiming: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Monthly Salary (₹)</label>
                  <input type="number" required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.monthlySalary} onChange={e => setEditingStaff({ ...editingStaff, monthlySalary: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Advance Taken (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingStaff.advanceTaken} onChange={e => setEditingStaff({ ...editingStaff, advanceTaken: Number(e.target.value) || 0 })} />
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

      {/* Delete Staff Modal */}
      {deleteStaffId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Remove Staff Member?</h3>
            <p className="text-xs text-gray-500 mt-1">This staff member will be removed from the hostel duty roster.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteStaffId(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDeleteStaff} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
