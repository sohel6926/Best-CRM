import React, { useState } from 'react';
import { 
  DollarSign, Search, Plus, Filter, Download, 
  Users, CheckCircle2, Clock, Calendar, FileText, ArrowRight, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../components/PaginatedTable';

interface StaffPayrollRecord {
  id: string;
  name: string;
  role: 'Executive Chef' | 'Sous Chef' | 'Events Captain' | 'Front Desk Lead' | 'Delivery Fleet Lead' | 'Logistics Driver';
  department: 'Kitchen Production' | 'Events & Catering' | 'Hotel Operations' | 'Dispatch & Logistics';
  baseSalary: number;
  dutyDays: number;
  totalWorkingDays: number;
  overtimeBonus: number;
  advanceDeduction: number;
  netPayable: number;
  payoutStatus: 'Paid' | 'Processing' | 'On Hold';
  bankAccount: string;
}

export const AdminPayroll: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [payroll, setPayroll] = useState<StaffPayrollRecord[]>([
    {
      id: 'EMP-101',
      name: 'Chef Srinivasulu Rawat',
      role: 'Executive Chef',
      department: 'Kitchen Production',
      baseSalary: 45000,
      dutyDays: 26,
      totalWorkingDays: 26,
      overtimeBonus: 6000,
      advanceDeduction: 5000,
      netPayable: 46000,
      payoutStatus: 'Paid',
      bankAccount: 'HDFC •••• 4402'
    },
    {
      id: 'EMP-102',
      name: 'Mahesh Goud',
      role: 'Events Captain',
      department: 'Events & Catering',
      baseSalary: 32000,
      dutyDays: 26,
      totalWorkingDays: 26,
      overtimeBonus: 4500,
      advanceDeduction: 0,
      netPayable: 36500,
      payoutStatus: 'Paid',
      bankAccount: 'SBI •••• 9912'
    },
    {
      id: 'EMP-103',
      name: 'Rajesh Goud',
      role: 'Front Desk Lead',
      department: 'Hotel Operations',
      baseSalary: 28000,
      dutyDays: 24,
      totalWorkingDays: 26,
      overtimeBonus: 1200,
      advanceDeduction: 2000,
      netPayable: 25046,
      payoutStatus: 'Processing',
      bankAccount: 'ICICI •••• 1128'
    },
    {
      id: 'EMP-104',
      name: 'K. Raju & Team Drivers (Fleet)',
      role: 'Delivery Fleet Lead',
      department: 'Dispatch & Logistics',
      baseSalary: 38000,
      dutyDays: 26,
      totalWorkingDays: 26,
      overtimeBonus: 5000,
      advanceDeduction: 0,
      netPayable: 43000,
      payoutStatus: 'Paid',
      bankAccount: 'Kotak •••• 5560'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<StaffPayrollRecord | null>(null);
  const [deleteRecordId, setDeleteRecordId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<StaffPayrollRecord, 'id' | 'netPayable'>>({
    name: '',
    role: 'Executive Chef',
    department: 'Kitchen Production',
    baseSalary: 30000,
    dutyDays: 26,
    totalWorkingDays: 26,
    overtimeBonus: 0,
    advanceDeduction: 0,
    payoutStatus: 'Paid',
    bankAccount: 'HDFC •••• 1234'
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      role: 'Executive Chef',
      department: 'Kitchen Production',
      baseSalary: 30000,
      dutyDays: 26,
      totalWorkingDays: 26,
      overtimeBonus: 0,
      advanceDeduction: 0,
      payoutStatus: 'Paid',
      bankAccount: 'HDFC •••• 1234'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (rec: StaffPayrollRecord) => {
    setEditingRecord(rec);
    setFormData({
      name: rec.name,
      role: rec.role,
      department: rec.department,
      baseSalary: rec.baseSalary,
      dutyDays: rec.dutyDays,
      totalWorkingDays: rec.totalWorkingDays,
      overtimeBonus: rec.overtimeBonus,
      advanceDeduction: rec.advanceDeduction,
      payoutStatus: rec.payoutStatus,
      bankAccount: rec.bankAccount
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    const base = Number(formData.baseSalary);
    const ot = Number(formData.overtimeBonus);
    const adv = Number(formData.advanceDeduction);
    const net = Math.round((base / formData.totalWorkingDays) * formData.dutyDays + ot - adv);
    const newRec: StaffPayrollRecord = {
      id: `EMP-${Math.floor(100 + Math.random() * 900)}`,
      ...formData,
      baseSalary: base,
      overtimeBonus: ot,
      advanceDeduction: adv,
      netPayable: net
    };
    setPayroll([newRec, ...payroll]);
    setShowAddModal(false);
    notify(`Salary record created for ${newRec.name}`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord || !formData.name.trim()) return;
    const base = Number(formData.baseSalary);
    const ot = Number(formData.overtimeBonus);
    const adv = Number(formData.advanceDeduction);
    const net = Math.round((base / formData.totalWorkingDays) * formData.dutyDays + ot - adv);
    setPayroll(payroll.map(r => r.id === editingRecord.id ? {
      ...r,
      ...formData,
      baseSalary: base,
      overtimeBonus: ot,
      advanceDeduction: adv,
      netPayable: net
    } : r));
    setEditingRecord(null);
    notify(`Salary record for ${formData.name} updated successfully!`);
  };

  const handleDelete = () => {
    if (!deleteRecordId) return;
    const r = payroll.find(x => x.id === deleteRecordId);
    setPayroll(payroll.filter(x => x.id !== deleteRecordId));
    setDeleteRecordId(null);
    notify(`Payroll entry ${r?.name || deleteRecordId} deleted.`);
  };

  const filtered = payroll.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          r.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || r.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl shadow-xs flex items-center justify-between animate-in fade-in">
          <span>{notification}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <DollarSign className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Staff Payroll & Salary Disbursals</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Executive chefs, hotel front desk, event captains, and delivery drivers salary register.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Staff Record</span>
        </button>
      </div>

      {/* Payroll Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search staff name or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            {['ALL', 'Kitchen Production', 'Events & Catering', 'Hotel Operations', 'Dispatch & Logistics'].map(dept => (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  selectedDept === dept 
                    ? 'bg-[#5B21B6] text-white shadow-xs' 
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Employee & Role</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Duty Days</th>
                <th className="px-4 py-3">Base / Bonuses</th>
                <th className="px-4 py-3">Net Payable</th>
                <th className="px-4 py-3">Payout Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(r => (
                <tr key={r.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <span className="font-mono text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                      {r.id}
                    </span>
                    <div className="font-extrabold text-[#1E1B4B] mt-0.5">{r.name}</div>
                    <div className="text-[11px] text-gray-400">{r.role}</div>
                  </td>
                  <td className="px-4 py-3 font-bold text-gray-700">{r.department}</td>
                  <td className="px-4 py-3 text-gray-900 font-semibold">{r.dutyDays} / {r.totalWorkingDays} Days</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-900">₹{r.baseSalary.toLocaleString('en-IN')}</div>
                    <div className="text-[11px] text-emerald-600 font-semibold">+₹{r.overtimeBonus} OT</div>
                  </td>
                  <td className="px-4 py-3 font-black text-gray-900">
                    ₹{r.netPayable.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      r.payoutStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {r.payoutStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(r)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                      title="Edit Staff Record"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteRecordId(r.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </PaginatedTable>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {(showAddModal || editingRecord) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingRecord ? 'Edit Payroll Record' : 'New Staff Salary Entry'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingRecord(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingRecord ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Staff Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Chef Srinivas"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Role</label>
                  <select
                    value={formData.role}
                    onChange={e => setFormData({ ...formData, role: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Executive Chef">Executive Chef</option>
                    <option value="Sous Chef">Sous Chef</option>
                    <option value="Events Captain">Events Captain</option>
                    <option value="Front Desk Lead">Front Desk Lead</option>
                    <option value="Delivery Fleet Lead">Delivery Fleet Lead</option>
                    <option value="Logistics Driver">Logistics Driver</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Department</label>
                  <select
                    value={formData.department}
                    onChange={e => setFormData({ ...formData, department: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Kitchen Production">Kitchen Production</option>
                    <option value="Events & Catering">Events & Catering</option>
                    <option value="Hotel Operations">Hotel Operations</option>
                    <option value="Dispatch & Logistics">Dispatch & Logistics</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Base Salary (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.baseSalary}
                    onChange={e => setFormData({ ...formData, baseSalary: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Duty Days</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={formData.dutyDays}
                    onChange={e => setFormData({ ...formData, dutyDays: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Overtime / Bonus (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.overtimeBonus}
                    onChange={e => setFormData({ ...formData, overtimeBonus: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Advance Deduction (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.advanceDeduction}
                    onChange={e => setFormData({ ...formData, advanceDeduction: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Bank / UPI Account</label>
                  <input
                    type="text"
                    value={formData.bankAccount}
                    onChange={e => setFormData({ ...formData, bankAccount: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Payout Status</label>
                  <select
                    value={formData.payoutStatus}
                    onChange={e => setFormData({ ...formData, payoutStatus: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Processing">Processing</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingRecord(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Salary Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteRecordId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Record</h3>
            <p className="text-gray-600">Remove payroll entry for <span className="font-bold text-gray-900">{payroll.find(x => x.id === deleteRecordId)?.name}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteRecordId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-xl font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
