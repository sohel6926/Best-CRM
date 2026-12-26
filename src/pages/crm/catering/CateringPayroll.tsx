import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Users, DollarSign, Clock, Calendar, CheckCircle2, AlertCircle, 
  Search, Plus, Filter, Download, ArrowRight, Edit3, Trash2, X, 
  Check, FileText, Banknote, ShieldCheck, UserCheck, ChevronRight
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

export interface StaffItem {
  id: string;
  name: string;
  role: string;
  dept: string;
  baseSalary: number;
  isDaily: boolean;
  phone: string;
  bankAccount: string;
  status: 'Active' | 'On Leave' | 'Resigned';
}

export interface AttendanceRecord {
  id: string;
  staffId: string;
  staffName: string;
  role: string;
  dept: string;
  date: string;
  inTime: string;
  outTime: string;
  dutyHours: number;
  status: 'Present' | 'Late' | 'Half-Day' | 'Absent';
  overtimeHours: number;
  notes: string;
}

export interface SalaryVoucher {
  id: string;
  staffId: string;
  staffName: string;
  role: string;
  dept: string;
  month: string;
  baseSalary: number;
  dutyDays: number;
  totalDays: number;
  overtimeBonus: number;
  advanceDeduction: number;
  netPayable: number;
  payoutStatus: 'Paid' | 'Processing' | 'Pending';
  bankAccount: string;
}

export const CateringPayroll: React.FC<{ 
  onNotify?: (msg: string) => void;
  initialTab?: 'attendance' | 'salary' | 'team';
}> = ({ onNotify, initialTab = 'attendance' }) => {
  const [activeTab, setActiveTab] = useState<'attendance' | 'salary' | 'team'>(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedDate, setSelectedDate] = useState('2026-03-01');
  const [selectedMonth, setSelectedMonth] = useState('March 2026');
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    if (onNotify) onNotify(msg);
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Staff Directory
  const [staff, setStaff] = useSyncedCrmState<StaffItem>('catering-crm', 'payroll', [
    {
      id: 'CAT-101',
      name: 'Master Chef Ramzan Ali',
      role: 'Head Chef (Ustaad)',
      dept: 'Royal Wedding Kitchen',
      baseSalary: 3500,
      isDaily: true,
      phone: '+91 98210 44102',
      bankAccount: 'HDFC •••• 4402',
      status: 'Active'
    },
    {
      id: 'CAT-102',
      name: 'Kishore Halwai (Bengali Sweets)',
      role: 'Halwai Master',
      dept: 'Sweet Counter',
      baseSalary: 2800,
      isDaily: true,
      phone: '+91 98451 22901',
      bankAccount: 'SBI •••• 9912',
      status: 'Active'
    },
    {
      id: 'CAT-103',
      name: 'Munna Bhai Tandoor',
      role: 'Tandoor Karigar',
      dept: 'Banquets & Live Stalls',
      baseSalary: 1800,
      isDaily: true,
      phone: '+91 97112 00412',
      bankAccount: 'ICICI •••• 1128',
      status: 'Active'
    },
    {
      id: 'CAT-104',
      name: 'Dinesh Kumar',
      role: 'Service Captain',
      dept: 'Dining Hall Service',
      baseSalary: 1500,
      isDaily: true,
      phone: '+91 96541 33219',
      bankAccount: 'Kotak •••• 5560',
      status: 'Active'
    },
    {
      id: 'CAT-105',
      name: 'Suraj & 10 Boys (Agency)',
      role: 'Service Boy',
      dept: 'Dining Hall Service',
      baseSalary: 12000,
      isDaily: true,
      phone: '+91 98114 99018',
      bankAccount: 'PNB •••• 7731',
      status: 'Active'
    },
    {
      id: 'CAT-106',
      name: 'Bablu Crew',
      role: 'Cleaner / Deg Washer',
      dept: 'Logistics & Wash',
      baseSalary: 2400,
      isDaily: true,
      phone: '+91 94120 77319',
      bankAccount: 'Axis •••• 3319',
      status: 'Active'
    },
  ]);

  // Attendance Records
  const [attendance, setAttendance] = useSyncedCrmState<AttendanceRecord>('catering-crm', 'payroll-attendance', [
    {
      id: 'ATT-101',
      staffId: 'CAT-101',
      staffName: 'Master Chef Ramzan Ali',
      role: 'Head Chef (Ustaad)',
      dept: 'Royal Wedding Kitchen',
      date: '2026-03-01',
      inTime: '08:00 AM',
      outTime: '05:30 PM',
      dutyHours: 9,
      status: 'Present',
      overtimeHours: 2,
      notes: 'Morning Shift'
    },
    {
      id: 'ATT-102',
      staffId: 'CAT-102',
      staffName: 'Kishore Halwai (Bengali Sweets)',
      role: 'Halwai Master',
      dept: 'Sweet Counter',
      date: '2026-03-01',
      inTime: '08:00 AM',
      outTime: '05:30 PM',
      dutyHours: 9,
      status: 'Present',
      overtimeHours: 0,
      notes: 'Morning Shift'
    },
    {
      id: 'ATT-103',
      staffId: 'CAT-103',
      staffName: 'Munna Bhai Tandoor',
      role: 'Tandoor Karigar',
      dept: 'Banquets & Live Stalls',
      date: '2026-03-01',
      inTime: '08:30 AM',
      outTime: '05:30 PM',
      dutyHours: 7,
      status: 'Late',
      overtimeHours: 0,
      notes: 'Morning Shift'
    },
    {
      id: 'ATT-104',
      staffId: 'CAT-104',
      staffName: 'Dinesh Kumar',
      role: 'Service Captain',
      dept: 'Dining Hall Service',
      date: '2026-03-01',
      inTime: '08:00 AM',
      outTime: '05:30 PM',
      dutyHours: 9,
      status: 'Present',
      overtimeHours: 0,
      notes: 'Morning Shift'
    },
    {
      id: 'ATT-105',
      staffId: 'CAT-105',
      staffName: 'Suraj & 10 Boys (Agency)',
      role: 'Service Boy',
      dept: 'Dining Hall Service',
      date: '2026-03-01',
      inTime: '08:00 AM',
      outTime: '05:30 PM',
      dutyHours: 0,
      status: 'Absent',
      overtimeHours: 0,
      notes: 'Morning Shift'
    },
    {
      id: 'ATT-106',
      staffId: 'CAT-106',
      staffName: 'Bablu Crew',
      role: 'Cleaner / Deg Washer',
      dept: 'Logistics & Wash',
      date: '2026-03-01',
      inTime: '08:00 AM',
      outTime: '05:30 PM',
      dutyHours: 9,
      status: 'Present',
      overtimeHours: 0,
      notes: 'Morning Shift'
    },
  ]);

  // Salary Records
  const [salaries, setSalaries] = useSyncedCrmState<SalaryVoucher>('catering-crm', 'payroll-salaries', [
    {
      id: 'SAL-101',
      staffId: 'CAT-101',
      staffName: 'Master Chef Ramzan Ali',
      role: 'Head Chef (Ustaad)',
      dept: 'Royal Wedding Kitchen',
      month: 'March 2026',
      baseSalary: 3500,
      dutyDays: 26,
      totalDays: 26,
      overtimeBonus: 3000,
      advanceDeduction: 0,
      netPayable: 24000,
      payoutStatus: 'Paid',
      bankAccount: 'HDFC •••• 4402'
    },
    {
      id: 'SAL-102',
      staffId: 'CAT-102',
      staffName: 'Kishore Halwai (Bengali Sweets)',
      role: 'Halwai Master',
      dept: 'Sweet Counter',
      month: 'March 2026',
      baseSalary: 2800,
      dutyDays: 26,
      totalDays: 26,
      overtimeBonus: 1500,
      advanceDeduction: 0,
      netPayable: 18300,
      payoutStatus: 'Paid',
      bankAccount: 'SBI •••• 9912'
    },
    {
      id: 'SAL-103',
      staffId: 'CAT-103',
      staffName: 'Munna Bhai Tandoor',
      role: 'Tandoor Karigar',
      dept: 'Banquets & Live Stalls',
      month: 'March 2026',
      baseSalary: 1800,
      dutyDays: 24,
      totalDays: 26,
      overtimeBonus: 0,
      advanceDeduction: 2000,
      netPayable: 8800,
      payoutStatus: 'Processing',
      bankAccount: 'ICICI •••• 1128'
    },
    {
      id: 'SAL-104',
      staffId: 'CAT-104',
      staffName: 'Dinesh Kumar',
      role: 'Service Captain',
      dept: 'Dining Hall Service',
      month: 'March 2026',
      baseSalary: 1500,
      dutyDays: 26,
      totalDays: 26,
      overtimeBonus: 0,
      advanceDeduction: 0,
      netPayable: 9000,
      payoutStatus: 'Paid',
      bankAccount: 'Kotak •••• 5560'
    },
    {
      id: 'SAL-105',
      staffId: 'CAT-105',
      staffName: 'Suraj & 10 Boys (Agency)',
      role: 'Service Boy',
      dept: 'Dining Hall Service',
      month: 'March 2026',
      baseSalary: 12000,
      dutyDays: 26,
      totalDays: 26,
      overtimeBonus: 0,
      advanceDeduction: 0,
      netPayable: 72000,
      payoutStatus: 'Pending',
      bankAccount: 'PNB •••• 7731'
    },
    {
      id: 'SAL-106',
      staffId: 'CAT-106',
      staffName: 'Bablu Crew',
      role: 'Cleaner / Deg Washer',
      dept: 'Logistics & Wash',
      month: 'March 2026',
      baseSalary: 2400,
      dutyDays: 26,
      totalDays: 26,
      overtimeBonus: 0,
      advanceDeduction: 0,
      netPayable: 14400,
      payoutStatus: 'Paid',
      bankAccount: 'Axis •••• 3319'
    },
  ]);

  // Modals
  const [showAddAttendanceModal, setShowAddAttendanceModal] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState<AttendanceRecord | null>(null);
  const [deleteAttendanceId, setDeleteAttendanceId] = useState<string | null>(null);

  const [showAddSalaryModal, setShowAddSalaryModal] = useState(false);
  const [editingSalary, setEditingSalary] = useState<SalaryVoucher | null>(null);
  const [deleteSalaryId, setDeleteSalaryId] = useState<string | null>(null);

  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffItem | null>(null);
  const [deleteStaffId, setDeleteStaffId] = useState<string | null>(null);

  // Forms
  const [attendanceForm, setAttendanceForm] = useState<Omit<AttendanceRecord, 'id'>>({
    staffId: '',
    staffName: '',
    role: '',
    dept: '',
    date: '2026-03-01',
    inTime: '09:00 AM',
    outTime: '06:00 PM',
    dutyHours: 9,
    status: 'Present',
    overtimeHours: 0,
    notes: 'Standard Shift'
  });

  const [salaryForm, setSalaryForm] = useState<Omit<SalaryVoucher, 'id' | 'netPayable'>>({
    staffId: '',
    staffName: '',
    role: '',
    dept: '',
    month: 'March 2026',
    baseSalary: 25000,
    dutyDays: 26,
    totalDays: 26,
    overtimeBonus: 0,
    advanceDeduction: 0,
    payoutStatus: 'Paid',
    bankAccount: 'HDFC •••• 1234'
  });

  const [staffForm, setStaffForm] = useState<Omit<StaffItem, 'id'>>({
    name: '',
    role: 'Head Chef (Ustaad)',
    dept: 'Royal Wedding Kitchen',
    baseSalary: 25000,
    isDaily: false,
    phone: '+91 ',
    bankAccount: 'HDFC •••• 0000',
    status: 'Active'
  });

  // KPI Calculations
  const presentCount = attendance.filter(a => a.status === 'Present').length;
  const lateCount = attendance.filter(a => a.status === 'Late').length;
  const absentCount = attendance.filter(a => a.status === 'Absent').length;
  const totalPayrollAmount = salaries.reduce((sum, s) => sum + s.netPayable, 0);
  const totalPaidAmount = salaries.filter(s => s.payoutStatus === 'Paid').reduce((sum, s) => sum + s.netPayable, 0);
  const totalAdvances = salaries.reduce((sum, s) => sum + s.advanceDeduction, 0);

  // Quick Attendance Actions
  const handleMarkStatus = (id: string, status: AttendanceRecord['status']) => {
    setAttendance(attendance.map(a => a.id === id ? { ...a, status } : a));
    notify(`Updated attendance status to ${status}`);
  };

  const handlePaySalary = (id: string) => {
    setSalaries(salaries.map(s => s.id === id ? { ...s, payoutStatus: 'Paid' } : s));
    notify('Salary disbursed and marked as Paid');
  };

  // Save Add Attendance
  const handleSaveAddAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attendanceForm.staffName) return;
    const newRecord: AttendanceRecord = {
      id: `ATT-${Math.floor(100 + Math.random() * 900)}`,
      ...attendanceForm
    };
    setAttendance([newRecord, ...attendance]);
    setShowAddAttendanceModal(false);
    notify(`Recorded attendance for ${newRecord.staffName}`);
  };

  // Save Edit Attendance
  const handleSaveEditAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAttendance) return;
    setAttendance(attendance.map(a => a.id === editingAttendance.id ? editingAttendance : a));
    setEditingAttendance(null);
    notify(`Updated attendance for ${editingAttendance.staffName}`);
  };

  // Delete Attendance
  const handleDeleteAttendance = () => {
    if (!deleteAttendanceId) return;
    setAttendance(attendance.filter(a => a.id !== deleteAttendanceId));
    setDeleteAttendanceId(null);
    notify('Attendance record deleted');
  };

  // Save Add Salary
  const handleSaveAddSalary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!salaryForm.staffName) return;
    const net = (salaryForm.baseSalary / salaryForm.totalDays) * salaryForm.dutyDays + salaryForm.overtimeBonus - salaryForm.advanceDeduction;
    const newVoucher: SalaryVoucher = {
      id: `SAL-${Math.floor(100 + Math.random() * 900)}`,
      ...salaryForm,
      netPayable: Math.round(net)
    };
    setSalaries([newVoucher, ...salaries]);
    setShowAddSalaryModal(false);
    notify(`Added salary voucher for ${newVoucher.staffName}`);
  };

  // Save Edit Salary
  const handleSaveEditSalary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSalary) return;
    const net = (editingSalary.baseSalary / editingSalary.totalDays) * editingSalary.dutyDays + editingSalary.overtimeBonus - editingSalary.advanceDeduction;
    const updated = { ...editingSalary, netPayable: Math.round(net) };
    setSalaries(salaries.map(s => s.id === editingSalary.id ? updated : s));
    setEditingSalary(null);
    notify(`Updated salary voucher for ${editingSalary.staffName}`);
  };

  // Delete Salary
  const handleDeleteSalary = () => {
    if (!deleteSalaryId) return;
    setSalaries(salaries.filter(s => s.id !== deleteSalaryId));
    setDeleteSalaryId(null);
    notify('Salary voucher deleted');
  };

  // Save Add Staff
  const handleSaveAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.name) return;
    const newMember: StaffItem = {
      id: `STF-${Math.floor(100 + Math.random() * 900)}`,
      ...staffForm
    };
    setStaff([...staff, newMember]);
    setShowAddStaffModal(false);
    notify(`Added team member ${newMember.name}`);
  };

  // Save Edit Staff
  const handleSaveEditStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    setStaff(staff.map(s => s.id === editingStaff.id ? editingStaff : s));
    setEditingStaff(null);
    notify(`Updated details for ${editingStaff.name}`);
  };

  // Delete Staff
  const handleDeleteStaff = () => {
    if (!deleteStaffId) return;
    setStaff(staff.filter(s => s.id !== deleteStaffId));
    setDeleteStaffId(null);
    notify('Staff member removed');
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-[#1E1B4B] text-white px-4 py-2.5 rounded-xl shadow-lg border border-purple-500/30 text-xs font-semibold animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EDE9FE] shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#5B21B6] uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" />
            <span>Staff Administration</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#1E1B4B]">Catering Staff Attendance & Salary Management</h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">Track master chefs, halwais, karigars, and service boys daily bhatta wages, wedding duty attendance, and advances.</p>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-1.5 bg-[#FAF8FF] p-1.5 rounded-xl border border-[#EDE9FE] self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'attendance'
                ? 'bg-[#7C3AED] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Attendance</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('salary')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'salary'
                ? 'bg-[#7C3AED] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Banknote className="w-3.5 h-3.5" />
            <span>Salaries</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('team')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'team'
                ? 'bg-[#7C3AED] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Team</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {activeTab === 'attendance' ? (
          <>
            <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-xs">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Present Today</span>
              <p className="text-xl sm:text-2xl font-black text-emerald-600 mt-1">{presentCount}</p>
              <span className="text-[11px] text-gray-400">On-duty staff</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-xs">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Late Arrivals</span>
              <p className="text-xl sm:text-2xl font-black text-amber-600 mt-1">{lateCount}</p>
              <span className="text-[11px] text-gray-400">Punched after grace</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-xs">
              <span className="text-[10px] font-bold text-gray-500 uppercase">On Leave / Absent</span>
              <p className="text-xl sm:text-2xl font-black text-rose-600 mt-1">{absentCount}</p>
              <span className="text-[11px] text-gray-400">Absence recorded</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-xs">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Total Team Strength</span>
              <p className="text-xl sm:text-2xl font-black text-[#1E1B4B] mt-1">{staff.length}</p>
              <span className="text-[11px] text-gray-400">Active personnel</span>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-xs">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Total Net Payroll</span>
              <p className="text-xl sm:text-2xl font-black text-[#1E1B4B] mt-1">₹{totalPayrollAmount.toLocaleString('en-IN')}</p>
              <span className="text-[11px] text-gray-400">For {selectedMonth}</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-xs">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Disbursed (Paid)</span>
              <p className="text-xl sm:text-2xl font-black text-emerald-600 mt-1">₹{totalPaidAmount.toLocaleString('en-IN')}</p>
              <span className="text-[11px] text-gray-400">Transferred via Bank/UPI</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-xs">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Advances Adjusted</span>
              <p className="text-xl sm:text-2xl font-black text-purple-600 mt-1">₹{totalAdvances.toLocaleString('en-IN')}</p>
              <span className="text-[11px] text-gray-400">Deducted from bhatta</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#EDE9FE] shadow-xs">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Pending Vouchers</span>
              <p className="text-xl sm:text-2xl font-black text-amber-600 mt-1">
                {salaries.filter(s => s.payoutStatus !== 'Paid').length}
              </p>
              <span className="text-[11px] text-gray-400">Ready for clearance</span>
            </div>
          </>
        )}
      </div>

      {/* Main Content Area */}
      {activeTab === 'attendance' && (
        <div className="bg-white rounded-2xl border border-[#EDE9FE] shadow-xs overflow-hidden">
          {/* Controls */}
          <div className="p-4 sm:p-5 border-b border-[#EDE9FE] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#FAF8FF]/50">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search staff or role..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#EDE9FE] bg-white focus:outline-purple-500"
                />
              </div>
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-[#EDE9FE] bg-white text-gray-700"
              />
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  setAttendanceForm({
                    staffId: staff[0]?.id || 'STF-01',
                    staffName: staff[0]?.name || 'Staff Member',
                    role: staff[0]?.role || 'Head Chef (Ustaad)',
                    dept: staff[0]?.dept || 'Royal Wedding Kitchen',
                    date: selectedDate,
                    inTime: '09:00 AM',
                    outTime: '06:00 PM',
                    dutyHours: 9,
                    status: 'Present',
                    overtimeHours: 0,
                    notes: 'Full Day'
                  });
                  setShowAddAttendanceModal(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Mark Attendance</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <PaginatedTable className="w-full text-left text-xs">
              <thead className="bg-[#FAF8FF] border-b border-[#EDE9FE] text-gray-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5">Staff Personnel</th>
                  <th className="p-3.5">Event / Station</th>
                  <th className="p-3.5">Punch In / Out</th>
                  <th className="p-3.5 text-center">Duty Hours</th>
                  <th className="p-3.5 text-center">Overtime</th>
                  <th className="p-3.5 text-center">Attendance Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE9FE]">
                {attendance
                  .filter(a => !searchTerm || a.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || a.role.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map(a => (
                    <tr key={a.id} className="hover:bg-[#FAF8FF]/60 transition">
                      <td className="p-3.5">
                        <div className="font-bold text-[#1E1B4B]">{a.staffName}</div>
                        <span className="text-[10px] text-gray-500">{a.role}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-[#EDE9FE] text-[#5B21B6] text-[10px] font-bold">
                          {a.dept}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-gray-700">{a.inTime} → {a.outTime}</div>
                        <span className="text-[10px] text-gray-400">{a.date}</span>
                      </td>
                      <td className="p-3.5 text-center font-bold text-[#1E1B4B]">
                        {a.dutyHours} hrs
                      </td>
                      <td className="p-3.5 text-center font-semibold text-emerald-600">
                        {a.overtimeHours > 0 ? `+${a.overtimeHours} hrs` : '—'}
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMarkStatus(a.id, 'Present')}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition ${
                              a.status === 'Present' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500 hover:bg-emerald-50'
                            }`}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkStatus(a.id, 'Late')}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition ${
                              a.status === 'Late' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-500 hover:bg-amber-50'
                            }`}
                          >
                            Late
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkStatus(a.id, 'Absent')}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition ${
                              a.status === 'Absent' ? 'bg-rose-100 text-rose-800' : 'bg-gray-100 text-gray-500 hover:bg-rose-50'
                            }`}
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingAttendance(a)}
                            className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                            title="Edit Record"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteAttendanceId(a.id)}
                            className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete Record"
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
      )}

      {/* Salaries View */}
      {activeTab === 'salary' && (
        <div className="bg-white rounded-2xl border border-[#EDE9FE] shadow-xs overflow-hidden">
          {/* Controls */}
          <div className="p-4 sm:p-5 border-b border-[#EDE9FE] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#FAF8FF]/50">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search vouchers..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#EDE9FE] bg-white focus:outline-purple-500"
                />
              </div>
              <select
                value={selectedMonth}
                onChange={e => setSelectedMonth(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-[#EDE9FE] bg-white text-gray-700"
              >
                <option value="March 2026">March 2026</option>
                <option value="February 2026">February 2026</option>
                <option value="January 2026">January 2026</option>
              </select>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  setSalaryForm({
                    staffId: staff[0]?.id || 'STF-01',
                    staffName: staff[0]?.name || 'Staff Member',
                    role: staff[0]?.role || 'Head Chef (Ustaad)',
                    dept: staff[0]?.dept || 'Royal Wedding Kitchen',
                    month: selectedMonth,
                    baseSalary: staff[0]?.baseSalary || 25000,
                    dutyDays: 26,
                    totalDays: 26,
                    overtimeBonus: 2000,
                    advanceDeduction: 0,
                    payoutStatus: 'Paid',
                    bankAccount: staff[0]?.bankAccount || 'HDFC •••• 1234'
                  });
                  setShowAddSalaryModal(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Salary Voucher</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <PaginatedTable className="w-full text-left text-xs">
              <thead className="bg-[#FAF8FF] border-b border-[#EDE9FE] text-gray-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5">Employee Name</th>
                  <th className="p-3.5 leading-tight whitespace-normal">
                    Base Rate
                    <span className="block text-[9px] font-semibold text-gray-500">Daily Bhatta /</span>
                    <span className="block text-[9px] font-semibold text-gray-500">Monthly Wage</span>
                  </th>
                  <th className="p-3.5 text-center">Duty Days</th>
                  <th className="p-3.5 text-center">Overtime</th>
                  <th className="p-3.5 text-center">Advances</th>
                  <th className="p-3.5 text-right font-black">Net Payable</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE9FE]">
                {salaries
                  .filter(s => !searchTerm || s.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || s.role.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map(s => (
                    <tr key={s.id} className="hover:bg-[#FAF8FF]/60 transition">
                      <td className="p-3.5">
                        <div className="font-bold text-[#1E1B4B]">{s.staffName}</div>
                        <div className="text-[10px] text-gray-500">{s.role} • {s.dept}</div>
                      </td>
                      <td className="p-3.5 font-semibold text-gray-700">
                        ₹{s.baseSalary.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3.5 text-center font-bold text-gray-800">
                        {s.dutyDays} / {s.totalDays}
                      </td>
                      <td className="p-3.5 text-center font-bold text-emerald-600">
                        {s.overtimeBonus > 0 ? `+₹${s.overtimeBonus.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="p-3.5 text-center font-bold text-rose-600">
                        {s.advanceDeduction > 0 ? `-₹${s.advanceDeduction.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="p-3.5 text-right font-black text-[#1E1B4B] text-sm">
                        ₹{s.netPayable.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          s.payoutStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : s.payoutStatus === 'Processing'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {s.payoutStatus}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {s.payoutStatus !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() => handlePaySalary(s.id)}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              Disburse
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingSalary(s)}
                            className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                            title="Edit Voucher"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteSalaryId(s.id)}
                            className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete Voucher"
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
      )}

      {/* Team Directory View */}
      {activeTab === 'team' && (
        <div className="bg-white rounded-2xl border border-[#EDE9FE] shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#EDE9FE] flex items-center justify-between gap-3 bg-[#FAF8FF]/50">
            <h3 className="text-sm font-bold text-[#1E1B4B]">Staff Directory & Profiles</h3>
            <button
              type="button"
              onClick={() => {
                setStaffForm({
                  name: '',
                  role: 'Head Chef (Ustaad)',
                  dept: 'Royal Wedding Kitchen',
                  baseSalary: 25000,
                  isDaily: false,
                  phone: '+91 ',
                  bankAccount: 'HDFC •••• 0000',
                  status: 'Active'
                });
                setShowAddStaffModal(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Staff</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
            {staff.map(member => (
              <div key={member.id} className="p-4 rounded-xl border border-[#EDE9FE] bg-[#FAF8FF]/40 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-[#1E1B4B]">{member.name}</h4>
                    <p className="text-xs text-[#5B21B6] font-semibold">{member.role}</p>
                    <span className="text-[10px] text-gray-500">{member.dept}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {member.status}
                  </span>
                </div>
                <div className="text-xs text-gray-600 pt-2 border-t border-gray-100 flex justify-between">
                  <span>Wage Rate:</span>
                  <span className="font-bold text-[#1E1B4B]">₹{member.baseSalary.toLocaleString('en-IN')}{member.isDaily ? '/day' : '/mo'}</span>
                </div>
                <div className="text-xs text-gray-600 flex justify-between">
                  <span>Phone:</span>
                  <span className="font-semibold">{member.phone}</span>
                </div>
                <div className="text-xs text-gray-600 flex justify-between">
                  <span>Payout Bank:</span>
                  <span className="font-mono text-[11px]">{member.bankAccount}</span>
                </div>
                <div className="pt-2 flex justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => setEditingStaff(member)}
                    className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                    title="Edit Member"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteStaffId(member.id)}
                    className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="Delete Member"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Attendance Modal */}
      {showAddAttendanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Record Attendance</h3>
              <button onClick={() => setShowAddAttendanceModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveAddAttendance} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Staff Member</label>
                <select
                  value={attendanceForm.staffName}
                  onChange={e => {
                    const found = staff.find(s => s.name === e.target.value);
                    if (found) {
                      setAttendanceForm({
                        ...attendanceForm,
                        staffId: found.id,
                        staffName: found.name,
                        role: found.role,
                        dept: found.dept
                      });
                    }
                  }}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  {staff.map(s => (
                    <option key={s.id} value={s.name}>{s.name} ({s.role})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Duty Date</label>
                  <input
                    type="date"
                    required
                    value={attendanceForm.date}
                    onChange={e => setAttendanceForm({ ...attendanceForm, date: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={attendanceForm.status}
                    onChange={e => setAttendanceForm({ ...attendanceForm, status: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Present">Present</option>
                    <option value="Late">Late</option>
                    <option value="Half-Day">Half-Day</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Punch In</label>
                  <input
                    type="text"
                    value={attendanceForm.inTime}
                    onChange={e => setAttendanceForm({ ...attendanceForm, inTime: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Punch Out</label>
                  <input
                    type="text"
                    value={attendanceForm.outTime}
                    onChange={e => setAttendanceForm({ ...attendanceForm, outTime: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Duty Hours</label>
                  <input
                    type="number"
                    value={attendanceForm.dutyHours}
                    onChange={e => setAttendanceForm({ ...attendanceForm, dutyHours: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Overtime (hrs)</label>
                  <input
                    type="number"
                    value={attendanceForm.overtimeHours}
                    onChange={e => setAttendanceForm({ ...attendanceForm, overtimeHours: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddAttendanceModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Attendance Modal */}
      {editingAttendance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Edit Attendance Record</h3>
              <button onClick={() => setEditingAttendance(null)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveEditAttendance} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Staff Member</label>
                <input
                  type="text"
                  disabled
                  value={editingAttendance.staffName}
                  className="w-full mt-1 p-2 border rounded-xl bg-gray-50 text-gray-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={editingAttendance.status}
                    onChange={e => setEditingAttendance({ ...editingAttendance, status: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Present">Present</option>
                    <option value="Late">Late</option>
                    <option value="Half-Day">Half-Day</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Date</label>
                  <input
                    type="date"
                    value={editingAttendance.date}
                    onChange={e => setEditingAttendance({ ...editingAttendance, date: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Punch In</label>
                  <input
                    type="text"
                    value={editingAttendance.inTime}
                    onChange={e => setEditingAttendance({ ...editingAttendance, inTime: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Punch Out</label>
                  <input
                    type="text"
                    value={editingAttendance.outTime}
                    onChange={e => setEditingAttendance({ ...editingAttendance, outTime: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Duty Hours</label>
                  <input
                    type="number"
                    value={editingAttendance.dutyHours}
                    onChange={e => setEditingAttendance({ ...editingAttendance, dutyHours: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Overtime (hrs)</label>
                  <input
                    type="number"
                    value={editingAttendance.overtimeHours}
                    onChange={e => setEditingAttendance({ ...editingAttendance, overtimeHours: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setEditingAttendance(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Attendance Confirmation */}
      {deleteAttendanceId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Attendance Record</h3>
            <p className="text-gray-600">Are you sure you want to remove this attendance entry?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteAttendanceId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAttendance}
                className="px-4 py-2 bg-rose-600 text-white rounded-xl font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Salary Modal */}
      {showAddSalaryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">New Salary Voucher</h3>
              <button onClick={() => setShowAddSalaryModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveAddSalary} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Staff Member</label>
                <select
                  value={salaryForm.staffName}
                  onChange={e => {
                    const found = staff.find(s => s.name === e.target.value);
                    if (found) {
                      setSalaryForm({
                        ...salaryForm,
                        staffId: found.id,
                        staffName: found.name,
                        role: found.role,
                        dept: found.dept,
                        baseSalary: found.baseSalary,
                        bankAccount: found.bankAccount
                      });
                    }
                  }}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  {staff.map(s => (
                    <option key={s.id} value={s.name}>{s.name} ({s.role})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Month</label>
                  <input
                    type="text"
                    required
                    value={salaryForm.month}
                    onChange={e => setSalaryForm({ ...salaryForm, month: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Base Salary (₹)</label>
                  <input
                    type="number"
                    required
                    value={salaryForm.baseSalary}
                    onChange={e => setSalaryForm({ ...salaryForm, baseSalary: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Duty Days Present</label>
                  <input
                    type="number"
                    value={salaryForm.dutyDays}
                    onChange={e => setSalaryForm({ ...salaryForm, dutyDays: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Total Working Days</label>
                  <input
                    type="number"
                    value={salaryForm.totalDays}
                    onChange={e => setSalaryForm({ ...salaryForm, totalDays: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Overtime / Bhatta Bonus (₹)</label>
                  <input
                    type="number"
                    value={salaryForm.overtimeBonus}
                    onChange={e => setSalaryForm({ ...salaryForm, overtimeBonus: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Advance Deductions (₹)</label>
                  <input
                    type="number"
                    value={salaryForm.advanceDeduction}
                    onChange={e => setSalaryForm({ ...salaryForm, advanceDeduction: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddSalaryModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold"
                >
                  Issue Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Salary Modal */}
      {editingSalary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Edit Salary Voucher</h3>
              <button onClick={() => setEditingSalary(null)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveEditSalary} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Employee</label>
                <input
                  type="text"
                  disabled
                  value={editingSalary.staffName}
                  className="w-full mt-1 p-2 border rounded-xl bg-gray-50 text-gray-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Base Salary (₹)</label>
                  <input
                    type="number"
                    value={editingSalary.baseSalary}
                    onChange={e => setEditingSalary({ ...editingSalary, baseSalary: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Duty Days</label>
                  <input
                    type="number"
                    value={editingSalary.dutyDays}
                    onChange={e => setEditingSalary({ ...editingSalary, dutyDays: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Overtime Bonus (₹)</label>
                  <input
                    type="number"
                    value={editingSalary.overtimeBonus}
                    onChange={e => setEditingSalary({ ...editingSalary, overtimeBonus: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Advance Deducted (₹)</label>
                  <input
                    type="number"
                    value={editingSalary.advanceDeduction}
                    onChange={e => setEditingSalary({ ...editingSalary, advanceDeduction: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Payout Status</label>
                <select
                  value={editingSalary.payoutStatus}
                  onChange={e => setEditingSalary({ ...editingSalary, payoutStatus: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="Paid">Paid</option>
                  <option value="Processing">Processing</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setEditingSalary(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Salary Confirmation */}
      {deleteSalaryId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Salary Voucher</h3>
            <p className="text-gray-600">Are you sure you want to remove this payroll record?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteSalaryId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteSalary}
                className="px-4 py-2 bg-rose-600 text-white rounded-xl font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      {showAddStaffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Add Staff Personnel</h3>
              <button onClick={() => setShowAddStaffModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveAddStaff} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={staffForm.name}
                  onChange={e => setStaffForm({ ...staffForm, name: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Role</label>
                  <select
                    value={staffForm.role}
                    onChange={e => setStaffForm({ ...staffForm, role: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Head Chef (Ustaad)">Head Chef (Ustaad)</option>
                    <option value="Halwai Master">Halwai Master</option>
                    <option value="Tandoor Karigar">Tandoor Karigar</option>
                    <option value="Service Captain">Service Captain</option>
                    <option value="Service Boy">Service Boy</option>
                    <option value="Cleaner / Deg Washer">Cleaner / Deg Washer</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Event / Station</label>
                  <select
                    value={staffForm.dept}
                    onChange={e => setStaffForm({ ...staffForm, dept: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Royal Wedding Kitchen">Royal Wedding Kitchen</option>
                    <option value="Banquets & Live Stalls">Banquets & Live Stalls</option>
                    <option value="Sweet Counter">Sweet Counter</option>
                    <option value="Dining Hall Service">Dining Hall Service</option>
                    <option value="Logistics & Wash">Logistics & Wash</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Base Wage / Salary (₹)</label>
                  <input
                    type="number"
                    required
                    value={staffForm.baseSalary}
                    onChange={e => setStaffForm({ ...staffForm, baseSalary: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Phone</label>
                  <input
                    type="text"
                    value={staffForm.phone}
                    onChange={e => setStaffForm({ ...staffForm, phone: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Bank / UPI Account</label>
                <input
                  type="text"
                  value={staffForm.bankAccount}
                  onChange={e => setStaffForm({ ...staffForm, bankAccount: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddStaffModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold"
                >
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editingStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Edit Staff Personnel</h3>
              <button onClick={() => setEditingStaff(null)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveEditStaff} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingStaff.name}
                  onChange={e => setEditingStaff({ ...editingStaff, name: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Role</label>
                  <select
                    value={editingStaff.role}
                    onChange={e => setEditingStaff({ ...editingStaff, role: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Head Chef (Ustaad)">Head Chef (Ustaad)</option>
                    <option value="Halwai Master">Halwai Master</option>
                    <option value="Tandoor Karigar">Tandoor Karigar</option>
                    <option value="Service Captain">Service Captain</option>
                    <option value="Service Boy">Service Boy</option>
                    <option value="Cleaner / Deg Washer">Cleaner / Deg Washer</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Event / Station</label>
                  <select
                    value={editingStaff.dept}
                    onChange={e => setEditingStaff({ ...editingStaff, dept: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Royal Wedding Kitchen">Royal Wedding Kitchen</option>
                    <option value="Banquets & Live Stalls">Banquets & Live Stalls</option>
                    <option value="Sweet Counter">Sweet Counter</option>
                    <option value="Dining Hall Service">Dining Hall Service</option>
                    <option value="Logistics & Wash">Logistics & Wash</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Base Salary (₹)</label>
                  <input
                    type="number"
                    value={editingStaff.baseSalary}
                    onChange={e => setEditingStaff({ ...editingStaff, baseSalary: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Phone</label>
                  <input
                    type="text"
                    value={editingStaff.phone}
                    onChange={e => setEditingStaff({ ...editingStaff, phone: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Staff Confirmation */}
      {deleteStaffId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Remove Staff Member</h3>
            <p className="text-gray-600">Are you sure you want to remove this staff profile?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteStaffId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteStaff}
                className="px-4 py-2 bg-rose-600 text-white rounded-xl font-bold"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
