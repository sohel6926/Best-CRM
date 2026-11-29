import React, { useState } from 'react';
import { 
  DollarSign, Search, Plus, Filter, Download, 
  Users, CheckCircle2, Clock, Calendar, FileText, ArrowRight
} from 'lucide-react';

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
  const [selectedMonth, setSelectedMonth] = useState('November 2026');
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
      dutyDays: 25,
      totalWorkingDays: 26,
      overtimeBonus: 1500,
      advanceDeduction: 2000,
      netPayable: 26423,
      payoutStatus: 'Paid',
      bankAccount: 'ICICI •••• 5521'
    },
    {
      id: 'EMP-104',
      name: 'Suresh Kumar',
      role: 'Delivery Fleet Lead',
      department: 'Dispatch & Logistics',
      baseSalary: 24000,
      dutyDays: 26,
      totalWorkingDays: 26,
      overtimeBonus: 3000,
      advanceDeduction: 0,
      netPayable: 27000,
      payoutStatus: 'Processing',
      bankAccount: 'PhonePe UPI'
    },
    {
      id: 'EMP-105',
      name: 'K. Raju & Team Drivers (Fleet)',
      role: 'Logistics Driver',
      department: 'Dispatch & Logistics',
      baseSalary: 22000,
      dutyDays: 24,
      totalWorkingDays: 26,
      overtimeBonus: 2000,
      advanceDeduction: 3000,
      netPayable: 19307,
      payoutStatus: 'Processing',
      bankAccount: 'GPay UPI'
    }
  ]);

  const handleMarkPaid = (id: string) => {
    setPayroll(payroll.map(p => p.id === id ? { ...p, payoutStatus: 'Paid' } : p));
    const emp = payroll.find(p => p.id === id);
    notify(`Salary of ₹${emp?.netPayable.toLocaleString('en-IN')} marked paid to ${emp?.name}! Digital payslip generated.`);
  };

  const filtered = payroll.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || p.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  const totalPayroll = payroll.reduce((sum, p) => sum + p.netPayable, 0);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl shadow-xs flex items-center justify-between animate-in fade-in">
          <span>{notification}</span>
        </div>
      )}

      {/* Module Title Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <DollarSign className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Staff Payroll & Salary Register</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Monthly payroll calculation, overtime bonuses, advance salary deductions, and digital payslips.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-bold bg-white text-gray-700"
          >
            <option value="November 2026">November 2026</option>
            <option value="October 2026">October 2026</option>
            <option value="September 2026">September 2026</option>
          </select>
          <button
            type="button"
            onClick={() => notify('Exported full monthly payroll register to bank disbursement file!')}
            className="px-3.5 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Bank Payout File</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Monthly Net Payroll</span>
          <div className="text-xl font-extrabold text-[#1E1B4B] mt-1">
            ₹{totalPayroll.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">{payroll.length} Staff Members</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Already Disbursed</span>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">
            ₹{payroll.filter(p => p.payoutStatus === 'Paid').reduce((sum, p) => sum + p.netPayable, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">70% Disbursed</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Pending Bank Release</span>
          <div className="text-xl font-extrabold text-amber-600 mt-1">
            ₹{payroll.filter(p => p.payoutStatus !== 'Paid').reduce((sum, p) => sum + p.netPayable, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-amber-700 font-bold">Processing 2 Staff</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Total Advance Recovered</span>
          <div className="text-xl font-extrabold text-[#5B21B6] mt-1">
            ₹{payroll.reduce((sum, p) => sum + p.advanceDeduction, 0).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-gray-400">Zero Slippage</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search employee or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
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

      {/* Payroll Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Staff Profile</th>
                <th className="px-4 py-3">Role & Dept</th>
                <th className="px-4 py-3">Base Pay</th>
                <th className="px-4 py-3">Duty Attendance</th>
                <th className="px-4 py-3">Overtime (+)</th>
                <th className="px-4 py-3">Advance (-)</th>
                <th className="px-4 py-3">Net Payable</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-4 py-3">
                    <div className="font-extrabold text-[#1E1B4B]">{p.name}</div>
                    <div className="text-[11px] text-gray-400">{p.id} • {p.bankAccount}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#5B21B6]">{p.role}</div>
                    <div className="text-[10px] text-gray-500">{p.department}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-800 font-bold">
                    ₹{p.baseSalary.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-700">
                    {p.dutyDays} / {p.totalWorkingDays} Days
                  </td>
                  <td className="px-4 py-3 font-bold text-emerald-700">
                    +₹{p.overtimeBonus}
                  </td>
                  <td className="px-4 py-3 font-bold text-red-600">
                    {p.advanceDeduction > 0 ? `-₹${p.advanceDeduction}` : '—'}
                  </td>
                  <td className="px-4 py-3 font-extrabold text-gray-900 text-sm">
                    ₹{Math.round(p.netPayable).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      p.payoutStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {p.payoutStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {p.payoutStatus !== 'Paid' ? (
                      <button
                        type="button"
                        onClick={() => handleMarkPaid(p.id)}
                        className="px-2.5 py-1 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-lg text-xs font-bold transition cursor-pointer"
                      >
                        Release Pay
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => notify(`Downloaded official salary payslip voucher for ${p.name}`)}
                        className="text-xs font-bold text-[#5B21B6] hover:underline cursor-pointer"
                      >
                        Payslip PDF
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
