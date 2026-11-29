import React, { useState } from 'react';
import { 
  CheckSquare, Plus, Search, Filter, Clock, 
  Calendar, CheckCircle2, AlertCircle, User, ArrowRight, Sparkles
} from 'lucide-react';

interface TaskItem {
  id: string;
  title: string;
  priority: 'Urgent' | 'High' | 'Normal';
  category: 'Catering Event' | 'Hotel Operations' | 'Procurement' | 'Financial Audit' | 'Customer Follow-up';
  assignedTo: string;
  dueDate: string;
  completed: boolean;
  notes?: string;
}

export const AdminTasks: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [tasks, setTasks] = useState<TaskItem[]>([
    {
      id: 'TSK-01',
      title: 'Inspect N Convention Kitchen Setup & Mandi Grocery Loading',
      priority: 'Urgent',
      category: 'Catering Event',
      assignedTo: 'Mahesh (Events Manager)',
      dueDate: 'Today, 02:00 PM',
      completed: false,
      notes: 'Ensure 1,600 guest dinner plates and live counter equipment are on tempo van'
    },
    {
      id: 'TSK-02',
      title: 'Verify Tenali Gongura Oil Mill Procurement Invoice',
      priority: 'High',
      category: 'Procurement',
      assignedTo: 'Sohel (Admin)',
      dueDate: 'Today, 04:30 PM',
      completed: false,
      notes: 'Check 450 Litres cold-pressed oil delivery batch test certificate'
    },
    {
      id: 'TSK-03',
      title: 'Sign off Hotel Night Audit & Cash Counter Handover',
      priority: 'High',
      category: 'Hotel Operations',
      assignedTo: 'Rajesh Goud (Front Desk)',
      dueDate: 'Today, 11:30 PM',
      completed: false,
      notes: '34 occupied rooms folio reconciliation'
    },
    {
      id: 'TSK-04',
      title: 'Monthly GSTR-1 & Input Tax Credit (ITC) Reconciliation',
      priority: 'Normal',
      category: 'Financial Audit',
      assignedTo: 'CA R. K. Sharma',
      dueDate: 'Tomorrow',
      completed: false,
      notes: 'Reconcile 5% catering vs 12% pickle invoices'
    },
    {
      id: 'TSK-05',
      title: 'Call Srikanth & Deepthi Wedding Family for Food Tasting Confirmation',
      priority: 'Normal',
      category: 'Customer Follow-up',
      assignedTo: 'Pooja (Sales)',
      dueDate: 'Today, 05:00 PM',
      completed: true,
      notes: 'Client confirmed 4 family members for evening tasting session'
    }
  ]);

  // Modal State
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'Urgent' | 'High' | 'Normal'>('High');
  const [newCat, setNewCat] = useState<'Catering Event' | 'Hotel Operations' | 'Procurement' | 'Financial Audit' | 'Customer Follow-up'>('Catering Event');
  const [newAssignee, setNewAssignee] = useState('');
  const [newDue, setNewDue] = useState('Today, 06:00 PM');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newAssignee) return;
    const newTask: TaskItem = {
      id: `TSK-0${tasks.length + 1}`,
      title: newTitle,
      priority: newPriority,
      category: newCat,
      assignedTo: newAssignee,
      dueDate: newDue,
      completed: false
    };
    setTasks([newTask, ...tasks]);
    setShowModal(false);
    setNewTitle('');
    setNewAssignee('');
    notify(`Task "${newTitle}" created and assigned to ${newAssignee}!`);
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => {
      if (t.id === id) {
        const next = !t.completed;
        notify(next ? `Task marked completed!` : `Task reopened.`);
        return { ...t, completed: next };
      }
      return t;
    }));
  };

  const filtered = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.assignedTo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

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
              <CheckSquare className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Today's Operational Task Board</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Priority daily checklist across wedding dispatches, mandi procurement approvals, and guest handovers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Scorecards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Today's Total Tasks</span>
          <div className="text-xl font-extrabold text-[#1E1B4B] mt-1">{tasks.length} Checkpoints</div>
          <span className="text-[11px] text-gray-400">All Operations Handled</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Urgent & High Priority</span>
          <div className="text-xl font-extrabold text-red-600 mt-1">
            {tasks.filter(t => !t.completed && (t.priority === 'Urgent' || t.priority === 'High')).length} Pending
          </div>
          <span className="text-[11px] text-red-700 font-bold">Action required today</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Tasks Completed</span>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">
            {tasks.filter(t => t.completed).length} Done
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">
            {Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100)}% Execution Rate
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Active Staff Assignees</span>
          <div className="text-xl font-extrabold text-[#5B21B6] mt-1">5 Leads</div>
          <span className="text-[11px] text-gray-400">Clear Responsibility</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search tasks or assignees..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Urgent', 'High', 'Normal'].map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setPriorityFilter(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                priorityFilter === p 
                  ? 'bg-[#5B21B6] text-white shadow-xs' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filtered.map(t => (
          <div 
            key={t.id} 
            className={`p-4 bg-white rounded-2xl border transition shadow-2xs flex flex-col sm:flex-row justify-between sm:items-center gap-3 ${
              t.completed ? 'opacity-60 bg-gray-50 border-gray-200' : 'hover:border-purple-300 border-gray-200'
            }`}
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => toggleTask(t.id)}
                className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                  t.completed ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-gray-300 hover:border-[#5B21B6]'
                }`}
              >
                {t.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    t.priority === 'Urgent' ? 'bg-red-100 text-red-800' :
                    t.priority === 'High' ? 'bg-amber-100 text-amber-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {t.priority}
                  </span>
                  <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                    {t.category}
                  </span>
                  <span className="text-[11px] font-bold text-purple-700 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {t.dueDate}
                  </span>
                </div>

                <h3 className={`font-extrabold text-sm ${t.completed ? 'line-through text-gray-500' : 'text-[#1E1B4B]'}`}>
                  {t.title}
                </h3>
                {t.notes && <p className="text-xs text-gray-500">{t.notes}</p>}
              </div>
            </div>

            <div className="flex items-center gap-3 pl-8 sm:pl-0">
              <div className="text-right">
                <span className="text-[10px] text-gray-400 block font-bold uppercase">Assignee</span>
                <span className="text-xs font-extrabold text-gray-800">{t.assignedTo}</span>
              </div>
              <button
                type="button"
                onClick={() => notify(`Task reminder ping sent to ${t.assignedTo} on WhatsApp!`)}
                className="px-2.5 py-1 text-xs font-bold text-[#5B21B6] hover:bg-purple-50 rounded-lg border border-purple-200 transition cursor-pointer"
              >
                Ping
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Add Task */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-base text-gray-900">Add Operational Task</h3>
            <form onSubmit={handleAddTask} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inspect Kirana Mandi Loading Sheet"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  >
                    <option value="Urgent">Urgent (Action Today)</option>
                    <option value="High">High Priority</option>
                    <option value="Normal">Normal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  >
                    <option value="Catering Event">Catering Event</option>
                    <option value="Hotel Operations">Hotel Operations</option>
                    <option value="Procurement">Procurement</option>
                    <option value="Financial Audit">Financial Audit</option>
                    <option value="Customer Follow-up">Customer Follow-up</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Assigned Staff Lead</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mahesh / Suresh"
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Due Deadline</label>
                  <input
                    type="text"
                    required
                    placeholder="Today, 05:00 PM"
                    value={newDue}
                    onChange={(e) => setNewDue(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white text-xs font-bold rounded-xl hover:bg-[#4C1D95] cursor-pointer"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
