import React, { useState } from 'react';
import { 
  CheckSquare, Plus, Search, Filter, Clock, 
  Calendar, CheckCircle2, AlertCircle, User, ArrowRight, Sparkles, Edit3, Trash2, X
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
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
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
      assignedTo: 'K. V. Subbarao (CA)',
      dueDate: 'Tomorrow, 05:00 PM',
      completed: true,
      notes: 'Reconcile 18% & 5% GST on wholesale pickles & catering orders'
    }
  ]);

  const [formData, setFormData] = useState<Omit<TaskItem, 'id' | 'completed'>>({
    title: '',
    priority: 'High',
    category: 'Catering Event',
    assignedTo: '',
    dueDate: 'Today, 05:00 PM',
    notes: ''
  });

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      priority: 'High',
      category: 'Catering Event',
      assignedTo: '',
      dueDate: 'Today, 05:00 PM',
      notes: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (t: TaskItem) => {
    setEditingTask(t);
    setFormData({
      title: t.title,
      priority: t.priority,
      category: t.category,
      assignedTo: t.assignedTo,
      dueDate: t.dueDate,
      notes: t.notes || ''
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    const newT: TaskItem = {
      id: `TSK-${Math.floor(10 + Math.random() * 90)}`,
      ...formData,
      completed: false
    };
    setTasks([newT, ...tasks]);
    setShowModal(false);
    notify(`New task "${newT.title}" assigned to ${newT.assignedTo}`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !formData.title.trim()) return;
    setTasks(tasks.map(t => t.id === editingTask.id ? { ...t, ...formData } : t));
    setEditingTask(null);
    notify(`Task #${editingTask.id} updated successfully`);
  };

  const handleDelete = () => {
    if (!deleteTaskId) return;
    const t = tasks.find(x => x.id === deleteTaskId);
    setTasks(tasks.filter(x => x.id !== deleteTaskId));
    setDeleteTaskId(null);
    notify(`Task ${t?.id || deleteTaskId} removed.`);
  };

  const toggleComplete = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    notify('Task status toggled');
  };

  const filtered = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.assignedTo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
    return matchesSearch && matchesPriority;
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
              <CheckSquare className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Operations Tasks & Shift Handover</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Dispatch loading checklists, cold-pressed oil mandi test certifications, and cash register audits.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search task title or assignee..."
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

      {/* Task Cards / Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(t => (
          <div key={t.id} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggleComplete(t.id)}
                  className="w-4 h-4 text-[#5B21B6] rounded border-gray-300 focus:ring-[#5B21B6] cursor-pointer"
                />
                <span className={`text-xs font-bold ${t.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                  {t.title}
                </span>
              </div>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                t.priority === 'Urgent' ? 'bg-red-100 text-red-700' :
                t.priority === 'High' ? 'bg-amber-100 text-amber-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {t.priority}
              </span>
            </div>

            {t.notes && (
              <p className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded-xl">
                {t.notes}
              </p>
            )}

            <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-700">{t.assignedTo}</span>
                <span>•</span>
                <span className="text-gray-400">{t.dueDate}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(t)}
                  className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTaskId(t.id)}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {(showModal || editingTask) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingTask ? 'Edit Task' : 'New Operations Task'}</h3>
              <button onClick={() => { setShowModal(false); setEditingTask(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingTask ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Task Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Inspect Mandi Loading Sheet"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={e => setFormData({ ...formData, priority: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Category</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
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
                  <label className="font-bold text-gray-700">Assigned To</label>
                  <input
                    type="text"
                    required
                    value={formData.assignedTo}
                    onChange={e => setFormData({ ...formData, assignedTo: e.target.value })}
                    placeholder="e.g. Mahesh (Events Lead)"
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Due Date / Time</label>
                  <input
                    type="text"
                    required
                    value={formData.dueDate}
                    onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Notes / Details</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingTask(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Task</h3>
            <p className="text-gray-600">Remove task <span className="font-bold text-gray-900">{tasks.find(t => t.id === deleteTaskId)?.title}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTaskId(null)}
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
