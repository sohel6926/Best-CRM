import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Smile, Frown, Star, MessageSquare, AlertCircle, 
  CheckCircle2, RefreshCw, ThumbsUp, Send, HeartHandshake, Plus, Edit3, Trash2, X
} from 'lucide-react';

interface FeedbackTicket {
  id: string;
  subscriber: string;
  company: string;
  rating: 1 | 2 | 3 | 4 | 5;
  dishReviewed: string;
  comment: string;
  timestamp: string;
  resolutionStatus: 'Resolved' | 'Action Queued' | 'Follow-up Needed';
  managerReply: string;
}

export const LunchFeedback: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [feedbacks, setFeedbacks] = useSyncedCrmState<FeedbackTicket>('lunch-box-crm', 'feedback', [
    {
      id: 'FB-901',
      subscriber: 'Saurabh Nair',
      company: 'Amazon HYD11',
      rating: 5,
      dishReviewed: 'Paneer Butter Masala & Phulkas',
      comment: 'Paneer was super soft and rotis were still steaming hot when delivered at 12:35 PM. Excellent packing!',
      timestamp: 'Today 01:15 PM',
      resolutionStatus: 'Resolved',
      managerReply: 'Thank you Saurabh! Transferred appreciation to Wok Station 3 & Rider Suresh.',
    },
    {
      id: 'FB-902',
      subscriber: 'Sneha Deshmukh',
      company: 'Qualcomm, Mindspace',
      rating: 2,
      dishReviewed: 'Tomato Dal & Steamed Rice',
      comment: 'Salt was slightly high in today’s dal. Rice quality was perfect though.',
      timestamp: 'Today 01:25 PM',
      resolutionStatus: 'Action Queued',
      managerReply: 'Supervisor flagged Head Cook Srinivas to lower salt calibration by 10% on batch 2.',
    },
    {
      id: 'FB-903',
      subscriber: 'Manoj Kumar',
      company: 'Deloitte, Raidurg',
      rating: 4,
      dishReviewed: 'Boiled Egg & Sprouts Fitness Bowl',
      comment: 'Fresh lemon wedge included was great. Could you add roasted flax seeds as a topping option?',
      timestamp: 'Yesterday 02:00 PM',
      resolutionStatus: 'Resolved',
      managerReply: 'Flax seed seed-mix packet added to tomorrow’s fitness add-on manifest!',
    },
    {
      id: 'FB-904',
      subscriber: 'K. Sunita',
      company: 'Tech Mahindra',
      rating: 1,
      dishReviewed: 'Delivery Arrival Timing',
      comment: 'Delivery arrived at 01:05 PM today instead of 12:45 PM. Security gate took too long to clear.',
      timestamp: 'Yesterday 01:10 PM',
      resolutionStatus: 'Follow-up Needed',
      managerReply: 'Contacted Cyber City SEZ security desk to issue permanent delivery badge to Rider Naresh.',
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingFeedback, setEditingFeedback] = useState<FeedbackTicket | null>(null);
  const [deleteFeedbackId, setDeleteFeedbackId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<FeedbackTicket>>({
    subscriber: '',
    company: '',
    rating: 5,
    dishReviewed: '',
    comment: '',
    timestamp: 'Just now',
    resolutionStatus: 'Resolved',
    managerReply: 'Thank you for your feedback!',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subscriber || !formData.comment) return;
    const item: FeedbackTicket = {
      id: `FB-${Math.floor(905 + Math.random() * 500)}`,
      subscriber: formData.subscriber || '',
      company: formData.company || '',
      rating: Number(formData.rating) as any || 5,
      dishReviewed: formData.dishReviewed || 'Daily Thali',
      comment: formData.comment || '',
      timestamp: formData.timestamp || 'Just now',
      resolutionStatus: formData.resolutionStatus as any || 'Resolved',
      managerReply: formData.managerReply || 'Thank you!',
    };
    setFeedbacks([item, ...feedbacks]);
    setShowAddModal(false);
    onNotify?.(`Customer feedback from ${item.subscriber} logged!`);
    setFormData({
      subscriber: '',
      company: '',
      rating: 5,
      dishReviewed: '',
      comment: '',
      timestamp: 'Just now',
      resolutionStatus: 'Resolved',
      managerReply: 'Thank you for your feedback!',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFeedback) return;
    setFeedbacks(feedbacks.map(f => f.id === editingFeedback.id ? editingFeedback : f));
    onNotify?.(`Feedback ${editingFeedback.id} updated!`);
    setEditingFeedback(null);
  };

  const handleDelete = () => {
    if (!deleteFeedbackId) return;
    setFeedbacks(feedbacks.filter(f => f.id !== deleteFeedbackId));
    onNotify?.(`Feedback ${deleteFeedbackId} removed!`);
    setDeleteFeedbackId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Quality & Customer Experience</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Meal Feedback & Rating Engine</h2>
          <p className="text-xs text-[#64748B]">
            Real-time taste scoring, salt feedback, packaging thermal audits and resolution tickets.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Log Customer Review</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Average Rating</span>
          <p className="text-2xl font-black text-amber-500 mt-1 flex items-center gap-1">
            4.8 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
          </p>
          <span className="text-[11px] text-emerald-600 font-semibold">96% Positive Ratings</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Feedback Volume</span>
          <p className="text-2xl font-black text-gray-900 mt-1">{feedbacks.length} Reviews</p>
          <span className="text-[11px] text-gray-500">Collected today via app</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Resolved In-Day</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {feedbacks.filter(f => f.resolutionStatus === 'Resolved').length} Tickets
          </p>
          <span className="text-[11px] text-gray-500">100% Chef Loop closed</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Action Queued</span>
          <p className="text-2xl font-black text-red-600 mt-1">
            {feedbacks.filter(f => f.resolutionStatus !== 'Resolved').length} Tickets
          </p>
          <span className="text-[11px] text-red-700 font-medium">Kitchen follow-ups</span>
        </div>
      </div>

      {/* Feedback Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-[#E2E8F0]">
              <th className="py-3 px-4">Subscriber &amp; Company</th>
              <th className="py-3 px-4">Rating</th>
              <th className="py-3 px-4">Dish &amp; Comment</th>
              <th className="py-3 px-4">Kitchen Response &amp; Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {feedbacks.map((f) => (
              <tr key={f.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="text-[10px] font-mono font-bold text-[#5B21B6] bg-purple-50 px-2 py-0.5 rounded-md">
                    {f.id} • {f.timestamp}
                  </span>
                  <p className="font-extrabold text-[#1E1B4B] mt-1">{f.subscriber}</p>
                  <p className="text-[11px] text-gray-500">{f.company}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <div className="inline-flex items-center gap-0.5 px-2 py-1 bg-amber-50 rounded-lg border border-amber-200">
                    <span className="text-xs font-black text-amber-700">{f.rating}</span>
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  </div>
                </td>
                <td className="py-3.5 px-4 max-w-[260px]">
                  <p className="font-bold text-gray-700">{f.dishReviewed}</p>
                  <p className="text-gray-600 italic mt-0.5">"{f.comment}"</p>
                </td>
                <td className="py-3.5 px-4 max-w-[260px]">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold mb-1 ${
                    f.resolutionStatus === 'Resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {f.resolutionStatus}
                  </span>
                  <p className="text-purple-800">{f.managerReply}</p>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingFeedback(f)}
                      className="p-1.5 text-gray-500 hover:text-purple-700 rounded-lg hover:bg-purple-50 cursor-pointer"
                      title="Edit Feedback"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteFeedbackId(f.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                      title="Delete Feedback"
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

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Log Customer Review</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Subscriber Name</label>
                  <input
                    type="text"
                    required
                    value={formData.subscriber}
                    onChange={(e) => setFormData({ ...formData, subscriber: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Vikramaditya"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rating (1 to 5)</label>
                  <select
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Good</option>
                    <option value="3">3 - Average</option>
                    <option value="2">2 - Needs Improvement</option>
                    <option value="1">1 - Poor</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Company</label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Amazon HYD11"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Dish Reviewed</label>
                  <input
                    type="text"
                    required
                    value={formData.dishReviewed}
                    onChange={(e) => setFormData({ ...formData, dishReviewed: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Paneer Butter Masala"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Customer Comment</label>
                <textarea
                  required
                  rows={2}
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="Enter verbatim comment..."
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Kitchen Manager Reply / Resolution</label>
                <textarea
                  rows={2}
                  value={formData.managerReply}
                  onChange={(e) => setFormData({ ...formData, managerReply: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl font-bold shadow-xs"
                >
                  Save Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingFeedback && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Review ({editingFeedback.id})</h3>
              <button onClick={() => setEditingFeedback(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Subscriber</label>
                  <input
                    type="text"
                    required
                    value={editingFeedback.subscriber}
                    onChange={(e) => setEditingFeedback({ ...editingFeedback, subscriber: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rating</label>
                  <select
                    value={editingFeedback.rating}
                    onChange={(e) => setEditingFeedback({ ...editingFeedback, rating: Number(e.target.value) as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Good</option>
                    <option value="3">3 - Average</option>
                    <option value="2">2 - Needs Improvement</option>
                    <option value="1">1 - Poor</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Dish</label>
                  <input
                    type="text"
                    required
                    value={editingFeedback.dishReviewed}
                    onChange={(e) => setEditingFeedback({ ...editingFeedback, dishReviewed: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingFeedback.resolutionStatus}
                    onChange={(e) => setEditingFeedback({ ...editingFeedback, resolutionStatus: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Resolved">Resolved</option>
                    <option value="Action Queued">Action Queued</option>
                    <option value="Follow-up Needed">Follow-up Needed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Comment</label>
                <textarea
                  rows={2}
                  required
                  value={editingFeedback.comment}
                  onChange={(e) => setEditingFeedback({ ...editingFeedback, comment: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Manager Reply</label>
                <textarea
                  rows={2}
                  value={editingFeedback.managerReply}
                  onChange={(e) => setEditingFeedback({ ...editingFeedback, managerReply: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingFeedback(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl font-bold shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteFeedbackId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Feedback</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to delete review ticket <span className="font-bold text-gray-900">{deleteFeedbackId}</span>?
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteFeedbackId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs"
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
