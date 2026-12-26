import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  CheckSquare, Clock, Plus, Search, CheckCircle2, 
  AlertCircle, User, Phone, Share2, Printer, Edit3, Trash2, X
} from 'lucide-react';

interface HostelDailyTask {
  id: string;
  title: string;
  category: 'Security' | 'Maintenance' | 'Mess Hygiene' | 'Housekeeping' | 'Admin';
  dueTime: string;
  assignedStaff: string;
  staffPhone: string;
  urgency: 'Urgent' | 'High' | 'Normal';
  completed: boolean;
  notes: string;
}

const INITIAL_TASKS: HostelDailyTask[] = [
  {
    id: 'TSK-01',
    title: 'Switch on Borewell & Underground Sump Pump',
    category: 'Maintenance',
    dueTime: '06:00 AM',
    assignedStaff: 'Ramesh (Electrician/Care-taker)',
    staffPhone: '+91 98480 11223',
    urgency: 'Urgent',
    completed: true,
    notes: 'Fill overhead 5000L tanks before 7:00 AM morning student rush.',
  },
  {
    id: 'TSK-02',
    title: 'Inspect Mess Breakfast Hygiene & Sambar Taste',
    category: 'Mess Hygiene',
    dueTime: '07:30 AM',
    assignedStaff: 'Warden Somasekhar',
    staffPhone: '+91 97001 33445',
    urgency: 'High',
    completed: true,
    notes: 'Check boiling milk temperature and sambar drum cleanliness.',
  },
  {
    id: 'TSK-03',
    title: 'Floor 2 & 3 Washroom Acid Wash & Mopping Check',
    category: 'Housekeeping',
    dueTime: '10:00 AM',
    assignedStaff: 'Laxmi (Housekeeping Lead)',
    staffPhone: '+91 99882 55667',
    urgency: 'Normal',
    completed: false,
    notes: 'Inspect phenyl smell and liquid soap dispenser refill.',
  },
  {
    id: 'TSK-04',
    title: 'Plumber Repair in Room 204 (Tap Leakage)',
    category: 'Maintenance',
    dueTime: '11:30 AM',
    assignedStaff: 'Raju (Plumbing Contractor)',
    staffPhone: '+91 94401 22334',
    urgency: 'High',
    completed: false,
    notes: 'Resident filed complaint regarding low pressure in shower geyser.',
  },
  {
    id: 'TSK-05',
    title: 'Monthly Rent Khata Dues WhatsApp Reminder',
    category: 'Admin',
    dueTime: '04:00 PM',
    assignedStaff: 'Admin Manager Varma',
    staffPhone: '+91 98480 99887',
    urgency: 'High',
    completed: false,
    notes: 'Send 5th of month rent reminder to 14 pending students.',
  },
  {
    id: 'TSK-06',
    title: 'Main Gate Curfew Register & Biometric Lock Audit',
    category: 'Security',
    dueTime: '10:00 PM',
    assignedStaff: 'Security Guard Bahadur',
    staffPhone: '+91 91234 56789',
    urgency: 'Urgent',
    completed: false,
    notes: 'Verify 09:30 PM late entries, SMS parents of unreturned residents.',
  },
];

export const HostelTasks: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [tasks, setTasks] = useSyncedCrmState<HostelDailyTask>('hostel-crm', 'tasks', INITIAL_TASKS);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState<HostelDailyTask | null>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);

  const handleUpdateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    setTasks(prev => prev.map(t => t.id === editingTask.id ? editingTask : t));
    setEditingTask(null);
    onNotify?.("Duty updated successfully!");
  };

  const handleDeleteTask = () => {
    if (!deleteTaskId) return;
    setTasks(prev => prev.filter(t => t.id !== deleteTaskId));
    setDeleteTaskId(null);
    onNotify?.("Task removed!");
  };

  const [newTask, setNewTask] = useState({
    title: '',
    category: 'Maintenance' as HostelDailyTask['category'],
    dueTime: '12:00 PM',
    assignedStaff: '',
    staffPhone: '',
    urgency: 'Normal' as HostelDailyTask['urgency'],
    notes: '',
  });

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const next = !t.completed;
        onNotify?.(next ? `Task completed: "${t.title}"` : `Task reopened.`);
        return { ...t, completed: next };
      }
      return t;
    }));
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    const task: HostelDailyTask = {
      id: `TSK-${Date.now()}`,
      title: newTask.title,
      category: newTask.category,
      dueTime: newTask.dueTime,
      assignedStaff: newTask.assignedStaff || 'Hostel Staff',
      staffPhone: newTask.staffPhone || '+91 98480 00000',
      urgency: newTask.urgency,
      completed: false,
      notes: newTask.notes || 'Daily warden task',
    };

    setTasks(prev => [task, ...prev]);
    setShowAddModal(false);
    onNotify?.(`New task assigned to ${task.assignedStaff}!`);
  };

  const filteredTasks = tasks.filter(t => {
    const matchCat = filterCategory === 'All' || t.category === filterCategory;
    const matchSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        t.assignedStaff.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
            Warden Routine & Maintenance Schedule
          </div>
          <h1 className="text-2xl font-black">Today's Tasks & Day Plan</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Daily water pump schedules, mess food audits, plumber repairs, and night curfew gate roll calls.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Assign New Task
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Today's Total Tasks</span>
          <p className="text-2xl font-black text-gray-900 mt-1">{tasks.length}</p>
          <span className="text-[10px] text-purple-600 font-semibold">Active shift duties</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Completed Duties</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {tasks.filter(t => t.completed).length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Checked by warden</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Pending In Action</span>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {tasks.filter(t => !t.completed).length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Due by end of day</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-red-100 shadow-2xs">
          <span className="text-[11px] font-bold text-red-600 uppercase">Urgent & Curfew</span>
          <p className="text-2xl font-black text-red-600 mt-1">
            {tasks.filter(t => t.urgency === 'Urgent').length}
          </p>
          <span className="text-[10px] text-gray-500 font-medium">Priority safety</span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {['All', 'Security', 'Maintenance', 'Mess Hygiene', 'Housekeeping', 'Admin'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                filterCategory === cat
                  ? 'bg-purple-900 text-white shadow-2xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search task or caretaker..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
          />
        </div>
      </div>

      {/* Tasks Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-gray-200">
              <th className="py-3 px-4 w-12">Done</th>
              <th className="py-3 px-4">Task &amp; Notes</th>
              <th className="py-3 px-4">Category &amp; Urgency</th>
              <th className="py-3 px-4">Due Time</th>
              <th className="py-3 px-4">Assigned Staff &amp; Phone</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filteredTasks.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  No tasks match your filter.
                </td>
              </tr>
            ) : (
              filteredTasks.map(task => (
                <tr key={task.id} className={`transition align-top ${task.completed ? 'bg-gray-50/60 opacity-80' : 'hover:bg-purple-50/30'}`}>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className={`w-6 h-6 rounded-lg flex items-center justify-center transition border cursor-pointer ${
                        task.completed
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-gray-300 hover:border-purple-600 bg-white'
                      }`}
                    >
                      {task.completed && <CheckCircle2 className="w-4 h-4" />}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 max-w-[280px]">
                    <p className={`font-extrabold ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                      {task.title}
                    </p>
                    <p className="text-[11px] text-gray-600 mt-0.5">{task.notes}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap space-y-1">
                    <div>
                      <span className="px-2 py-0.5 bg-gray-100 rounded-md font-bold text-gray-700 text-[10px]">
                        {task.category}
                      </span>
                    </div>
                    <div>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        task.urgency === 'Urgent'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : task.urgency === 'High'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {task.urgency}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap font-bold text-purple-900">
                    {task.dueTime}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-gray-800">{task.assignedStaff}</p>
                    <a
                      href={`tel:${task.staffPhone}`}
                      className="text-[11px] text-purple-700 font-semibold hover:underline inline-flex items-center gap-0.5 mt-0.5"
                    >
                      <Phone className="w-3 h-3" />
                      {task.staffPhone}
                    </a>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const text = `🔔 *HOSTEL TASK REMINDER*\n\n*Task:* ${task.title}\n*Due:* ${task.dueTime}\n*Incharge:* ${task.assignedStaff}\n*Instructions:* ${task.notes}`;
                          window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                          onNotify?.(`Task reminder pinged to ${task.assignedStaff} via WhatsApp!`);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTask(task)}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 border border-blue-100 cursor-pointer"
                        title="Edit Task"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTaskId(task.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 border border-red-100 cursor-pointer"
                        title="Delete Task"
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

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreateTask} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Assign New Warden Duty</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Clean overhead water tank"
                  value={newTask.title}
                  onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={newTask.category}
                    onChange={e => setNewTask({ ...newTask, category: e.target.value as HostelDailyTask['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Security">Security</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Mess Hygiene">Mess Hygiene</option>
                    <option value="Housekeeping">Housekeeping</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Due Timing</label>
                  <input
                    type="text"
                    placeholder="e.g. 06:30 PM"
                    value={newTask.dueTime}
                    onChange={e => setNewTask({ ...newTask, dueTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Assigned Caretaker</label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Caretaker"
                    value={newTask.assignedStaff}
                    onChange={e => setNewTask({ ...newTask, assignedStaff: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Priority</label>
                  <select
                    value={newTask.urgency}
                    onChange={e => setNewTask({ ...newTask, urgency: e.target.value as HostelDailyTask['urgency'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Staff Phone</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={newTask.staffPhone}
                  onChange={e => setNewTask({ ...newTask, staffPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Specific Instructions</label>
                <textarea
                  rows={2}
                  placeholder="Details on spare parts or specific room number..."
                  value={newTask.notes}
                  onChange={e => setNewTask({ ...newTask, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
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
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Save Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdateTask} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Edit Warden Duty</h3>
              <button type="button" onClick={() => setEditingTask(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Task Title</label>
                <input required className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTask.title} onChange={e => setEditingTask({ ...editingTask, title: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTask.category} onChange={e => setEditingTask({ ...editingTask, category: e.target.value as any })}>
                    <option value="Security">Security</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Mess Hygiene">Mess Hygiene</option>
                    <option value="Housekeeping">Housekeeping</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Due Timing</label>
                  <input className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTask.dueTime} onChange={e => setEditingTask({ ...editingTask, dueTime: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Assigned Caretaker</label>
                  <input className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTask.assignedStaff} onChange={e => setEditingTask({ ...editingTask, assignedStaff: e.target.value })} />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Priority</label>
                  <select className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTask.urgency} onChange={e => setEditingTask({ ...editingTask, urgency: e.target.value as any })}>
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Instructions / Notes</label>
                <textarea rows={2} className="w-full px-3 py-2 rounded-xl border border-gray-200" value={editingTask.notes} onChange={e => setEditingTask({ ...editingTask, notes: e.target.value })} />
              </div>
            </div>
            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingTask(null)} className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800">Update Task</button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Task Modal */}
      {deleteTaskId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Delete Duty Task?</h3>
            <p className="text-xs text-gray-500 mt-1">This task will be deleted from today's roster.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteTaskId(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDeleteTask} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
