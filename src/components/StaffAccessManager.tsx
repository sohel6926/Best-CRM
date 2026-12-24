import React, { useEffect, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  History,
  KeyRound,
  Lock,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  ArrowLeft,
  User,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { getModulesForCrm } from '../data/crmModules';
import { ALL_17_ROLES } from '../context/RbacContext';

interface EmployeeAccessRecord {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  jobRole: string;
  crmId: string;
  allowedModules: string[] | null;
  status: string;
}

interface ActivityLogEntry {
  id: string;
  userName: string;
  role: string;
  action: string;
  entity?: string | null;
  entityId?: string | null;
  reason?: string | null;
  createdAt: string;
}

interface StaffAccessManagerProps {
  open: boolean;
  onClose: () => void;
  crmId: string;
  crmName: string;
}

export function StaffAccessManager({
  open,
  onClose,
  crmId,
  crmName,
}: StaffAccessManagerProps) {
  const modules = getModulesForCrm(crmId);
  const employeeRoles = ALL_17_ROLES.filter((r) => r !== 'Super Admin' && r !== 'Owner');

  const [modalTab, setModalTab] = useState<'credentials' | 'activity'>('credentials');
  const [employees, setEmployees] = useState<EmployeeAccessRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Create form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [jobRole, setJobRole] = useState<string>('Storekeeper');
  const [selectedModules, setSelectedModules] = useState<string[]>(['dashboard', 'inventory']);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSuccess('');
    const loadEmployees = async () => {
      setLoading(true);
      try {
        const res = await apiRequest<{ employees: EmployeeAccessRecord[] }>(
          `/api/customer/staff-access?crmId=${encodeURIComponent(crmId)}`
        );
        setEmployees(res.employees || []);
      } catch {
        // Keep current list in local test mode if backend is offline
      } finally {
        setLoading(false);
      }
    };
    void loadEmployees();
  }, [open, crmId]);

  const loadActivityLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await apiRequest<{ logs: ActivityLogEntry[] }>('/api/customer/activity-logs');
      setActivityLogs(res.logs || []);
    } catch {
      // keep existing logs if backend is offline
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (open && modalTab === 'activity') {
      void loadActivityLogs();
    }
  }, [open, modalTab]);

  if (!open) return null;

  const toggleModule = (key: string) => {
    setSelectedModules((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid employee name and Email ID.');
      return;
    }
    if (phone && !/^\d{10}$/.test(phone.trim())) {
      setError('Mobile number must be 10 digits.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (selectedModules.length === 0) {
      setError('Select at least one CRM page for this employee.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest<{ employee: EmployeeAccessRecord }>(
        '/api/customer/staff-access',
        {
          method: 'POST',
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim() || undefined,
            password,
            jobRole,
            crmId,
            allowedModules: selectedModules,
          }),
        }
      );
      setEmployees((prev) => [res.employee, ...prev]);
      setSuccess(`Login created for ${res.employee.email}`);
    } catch (err) {
      // Fallback for offline UI testing
      if (err instanceof Error && err.message.includes('Failed to fetch')) {
        const localEmp: EmployeeAccessRecord = {
          id: `emp-${Date.now()}`,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          jobRole,
          crmId,
          allowedModules: selectedModules,
          status: 'active',
        };
        setEmployees((prev) => [localEmp, ...prev]);
        setSuccess(`Login created for ${localEmp.email} (local preview)`);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to create employee login.');
        setLoading(false);
        return;
      }
    }

    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setLoading(false);
  };

  const handleToggleStatus = async (emp: EmployeeAccessRecord) => {
    const nextStatus = emp.status === 'active' ? 'suspended' : 'active';
    setEmployees((prev) =>
      prev.map((item) => (item.id === emp.id ? { ...item, status: nextStatus } : item))
    );
    try {
      await apiRequest(`/api/customer/staff-access/${emp.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch {
      // ignore offline mode error
    }
  };

  const handleDelete = async (id: string) => {
    setEmployees((prev) => prev.filter((item) => item.id !== id));
    try {
      await apiRequest(`/api/customer/staff-access/${id}`, { method: 'DELETE' });
    } catch {
      // ignore offline mode error
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] overflow-y-auto">
      <div className="sticky top-0 z-10 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6 shadow-2xs">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-[#FAF8FF] px-3 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#EDE9FE] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to {crmName}</span>
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EEFF] px-3 py-1 text-xs font-bold text-[#5B21B6]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Staff Access</span>
          </span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 sm:p-6">
        <div className="rounded-2xl border border-[#DDD6FE] bg-white p-5 sm:p-7 shadow-2xs">
        <div className="border-b border-[#EDE9FE] pb-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E1B4B]">
            Staff Logins &amp; Permissions — {crmName}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Create Email + Password logins for your staff and choose which pages they can open.
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
            {success}
          </div>
        )}

        <div className="mt-4 flex gap-2 border-b border-[#EDE9FE] pb-3">
          <button
            type="button"
            onClick={() => setModalTab('credentials')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              modalTab === 'credentials'
                ? 'bg-[#5B21B6] text-white'
                : 'bg-[#FAF8FF] text-[#475569] hover:text-[#1E1B4B]'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Employee Credentials</span>
          </button>
          <button
            type="button"
            onClick={() => setModalTab('activity')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              modalTab === 'activity'
                ? 'bg-[#5B21B6] text-white'
                : 'bg-[#FAF8FF] text-[#475569] hover:text-[#1E1B4B]'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Activity History</span>
          </button>
        </div>

        {modalTab === 'activity' ? (
          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#64748B]">
                Read-only audit trail of actions performed by you and your employees.
              </p>
              <button
                type="button"
                onClick={() => void loadActivityLogs()}
                disabled={loadingLogs}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-white px-3 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#FAF8FF]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingLogs ? 'animate-spin' : ''}`} />
                <span>{loadingLogs ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>

            {activityLogs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DDD6FE] bg-[#FAF8FF] p-8 text-center text-xs text-[#64748B]">
                No activity history recorded yet for this workspace.
              </div>
            ) : (
              <div className="max-h-[420px] overflow-y-auto space-y-2 pr-1">
                {activityLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#1E1B4B]">
                        {log.userName}{' '}
                        <span className="font-semibold text-[#5B21B6]">({log.role})</span>
                      </p>
                      <p className="text-[#475569] mt-0.5">
                        {log.action}
                        {log.entity ? ` • ${log.entity}` : ''}
                        {log.reason ? ` — ${log.reason}` : ''}
                      </p>
                    </div>
                    <span className="text-[11px] text-[#64748B] shrink-0">
                      {String(log.createdAt || '').slice(0, 16).replace('T', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Create Form */}
          <form onSubmit={handleCreateEmployee} className="lg:col-span-6 space-y-4">
            <h3 className="text-sm font-extrabold text-[#1E1B4B] flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#5B21B6]" />
              Create Employee Login
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Employee Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ramesh"
                    className="w-full rounded-xl border border-[#DDD6FE] pl-9 pr-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Mobile (10 digits)
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-[#DDD6FE] pl-9 pr-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#475569] mb-1">
                Employee Email ID *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ramesh@yourbusiness.com"
                  className="w-full rounded-xl border border-[#DDD6FE] pl-9 pr-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 chars"
                    className="w-full rounded-xl border border-[#DDD6FE] pl-9 pr-9 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-2.5 top-2.5 text-[#64748B]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Job Role
                </label>
                <select
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD6FE] px-3 py-2 text-sm bg-white"
                >
                  {employeeRoles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#475569] mb-2">
                Allowed Pages in {crmName} *
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] p-3">
                {modules.map((mod) => {
                  const checked = selectedModules.includes(mod.key);
                  return (
                    <button
                      key={mod.key}
                      type="button"
                      onClick={() => toggleModule(mod.key)}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                        checked
                          ? 'border-[#7C3AED] bg-white text-[#5B21B6]'
                          : 'border-transparent text-[#475569] hover:bg-white'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? 'border-[#5B21B6] bg-[#5B21B6] text-white'
                            : 'border-[#CBD5E1] bg-white'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <span className="truncate">{mod.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" />
              <span>{loading ? 'Creating...' : 'Create Employee Credentials'}</span>
            </button>
          </form>

          {/* Right: Existing Employees */}
          <div className="lg:col-span-6 space-y-3">
            <h3 className="text-sm font-extrabold text-[#1E1B4B]">
              Active Employee Logins ({employees.length})
            </h3>
            {employees.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DDD6FE] bg-[#FAF8FF] p-6 text-center text-xs text-[#64748B]">
                No employee logins created yet for {crmName}. Use the form on the left to create credentials for specific pages.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {employees.map((emp) => (
                  <div
                    key={emp.id}
                    className="rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-[#1E1B4B]">{emp.name}</p>
                        <p className="text-xs text-[#475569]">
                          {emp.email} • <span className="font-semibold text-[#5B21B6]">{emp.jobRole}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(emp)}
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            emp.status === 'active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {emp.status}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(emp.id)}
                          aria-label="Remove employee access"
                          className="rounded-lg p-1 text-[#64748B] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(emp.allowedModules || []).map((key) => {
                        const label = modules.find((m) => m.key === key)?.label || key;
                        return (
                          <span
                            key={key}
                            className="rounded-md bg-white border border-[#DDD6FE] px-2 py-0.5 text-[10px] font-semibold text-[#5B21B6]"
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        )}
        </div>
      </div>
    </div>
  );
}
