import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Star, MessageSquare, TrendingUp, BarChart3, Globe, 
  CheckCircle2, AlertTriangle, Reply, Send, Download, Plus, Edit3, Trash2, X
} from 'lucide-react';

interface ReviewItem {
  id: string;
  guestName: string;
  rating: number;
  date: string;
  source: 'Google' | 'TripAdvisor' | 'MakeMyTrip' | 'In-Room QR';
  roomStayed: string;
  comment: string;
  responseStatus: 'Replied' | 'Pending Response';
  replyText?: string;
}

export const HotelReviewsReports: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [activeTab, setActiveTab] = useState<'reviews' | 'kpis'>('reviews');
  const [replyInput, setReplyInput] = useState<{ [key: string]: string }>({});

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRev, setEditingRev] = useState<ReviewItem | null>(null);
  const [deleteRevId, setDeleteRevId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    guestName: '',
    rating: 5,
    source: 'Google' as ReviewItem['source'],
    roomStayed: 'Deluxe King 301',
    comment: ''
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.guestName || !formData.comment) return;
    const newR: ReviewItem = {
      id: `REV-${Date.now()}`,
      guestName: formData.guestName,
      rating: Number(formData.rating) || 5,
      date: new Date().toISOString().split('T')[0],
      source: formData.source,
      roomStayed: formData.roomStayed,
      comment: formData.comment,
      responseStatus: 'Pending Response'
    };
    setReviews([newR, ...reviews]);
    setShowAddModal(false);
    onNotify?.("Guest review logged successfully!");
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRev) return;
    setReviews(prev => prev.map(r => r.id === editingRev.id ? editingRev : r));
    setEditingRev(null);
    onNotify?.("Guest review updated!");
  };

  const handleDelete = () => {
    if (!deleteRevId) return;
    setReviews(prev => prev.filter(r => r.id !== deleteRevId));
    setDeleteRevId(null);
    onNotify?.("Review entry removed!");
  };

  const [reviews, setReviews] = useSyncedCrmState<ReviewItem>('hotel-crm', 'reviews-reports', [
    {
      id: 'REV-01',
      guestName: 'Dr. Siddharth Sen',
      rating: 5,
      date: '2026-11-27',
      source: 'Google',
      roomStayed: 'Executive Suite 402',
      comment: 'Exceptional hospitality! The breakfast spread at the restaurant was superb, and the airport shuttle was right on time.',
      responseStatus: 'Replied',
      replyText: 'Thank you Dr. Sen! It was a true pleasure hosting you. Looking forward to welcoming you back soon.'
    },
    {
      id: 'REV-02',
      guestName: 'Kavitha Nambiar',
      rating: 4,
      date: '2026-11-25',
      source: 'MakeMyTrip',
      roomStayed: 'Deluxe King 305',
      comment: 'Very clean linen and fast Wi-Fi. Check-in was smooth. Would recommend adding more South Indian filter coffee options at dining.',
      responseStatus: 'Pending Response'
    },
    {
      id: 'REV-03',
      guestName: 'Arunav Roy',
      rating: 2,
      date: '2026-11-22',
      source: 'In-Room QR',
      roomStayed: 'Standard Queen 204',
      comment: 'AC took almost 30 minutes to cool down the room in the afternoon. Housekeeping attended promptly, but maintenance should inspect it.',
      responseStatus: 'Replied',
      replyText: 'Dear Mr. Roy, apologies for the inconvenience. Our engineering team has serviced the unit condenser today. We hope to serve you better next time.'
    }
  ]);

  const handleSendReply = (id: string) => {
    const text = replyInput[id];
    if (!text) return;
    setReviews(reviews.map(r => r.id === id ? {
      ...r,
      responseStatus: 'Replied',
      replyText: text
    } : r));
    setReplyInput({ ...replyInput, [id]: '' });
    onNotify?.(`Official hotel response published to ${reviews.find(r => r.id === id)?.source}!`);
  };

  return (
    <div className="space-y-6">
      {/* Module Title Card */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            </span>
            <h2 className="text-lg font-extrabold text-gray-900">Guest Reviews & Revenue Metrics</h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Monitor OTA guest sentiments, draft official responses, and analyze ADR & RevPAR profitability.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'reviews' ? 'bg-[#5B21B6] text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Guest Reviews (4.8 ★)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('kpis')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'kpis' ? 'bg-[#5B21B6] text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ADR & RevPAR Analytics
          </button>
        </div>
      </div>

      {activeTab === 'reviews' ? (
        <div className="space-y-4">
          {/* Reviews Scorecard */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="text-4xl font-extrabold text-gray-900">
                {reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '0.0'}
              </div>
              <div>
                <div className="flex items-center text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-500" />
                  ))}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">Based on {reviews.length} logged guest reviews</div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-bold text-gray-600">
              <div className="text-center px-3 py-1 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-[#5B21B6]">Google:</span> 4.8 ★
              </div>
              <div className="text-center px-3 py-1 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-[#5B21B6]">TripAdvisor:</span> 4.6 ★
              </div>
              <div className="text-center px-3 py-1 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-[#5B21B6]">MakeMyTrip:</span> 4.7 ★
              </div>
            </div>
          </div>

          {/* Reviews Table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-x-auto">
            <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-gray-200">
                  <th className="py-3 px-4">Guest &amp; Stay</th>
                  <th className="py-3 px-4">Source &amp; Rating</th>
                  <th className="py-3 px-4">Review Comment</th>
                  <th className="py-3 px-4">Management Reply</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {reviews.map(r => (
                  <tr key={r.id} className="hover:bg-purple-50/20 transition align-top">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-extrabold text-gray-900">{r.guestName}</p>
                      <p className="text-[11px] text-gray-500">{r.roomStayed}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{r.date}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="text-[10px] bg-purple-50 text-[#5B21B6] font-bold px-2 py-0.5 rounded-full">
                        {r.source}
                      </span>
                      <div className="flex items-center text-amber-500 mt-1.5">
                        {[...Array(r.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-[280px] text-gray-700 leading-relaxed">
                      "{r.comment}"
                    </td>
                    <td className="py-3.5 px-4 min-w-[260px]">
                      {r.replyText ? (
                        <div className="pl-3 border-l-2 border-[#5B21B6] space-y-1">
                          <span className="text-[11px] font-extrabold text-[#5B21B6] flex items-center gap-1">
                            <Reply className="w-3 h-3" />
                            Replied:
                          </span>
                          <p className="text-xs text-gray-600">{r.replyText}</p>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Write an official response..."
                            value={replyInput[r.id] || ''}
                            onChange={(e) => setReplyInput({ ...replyInput, [r.id]: e.target.value })}
                            className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:ring-2 focus:ring-[#5B21B6]"
                          />
                          <button
                            type="button"
                            onClick={() => handleSendReply(r.id)}
                            className="px-2.5 py-1.5 bg-[#5B21B6] text-white rounded-lg text-xs font-bold hover:bg-[#4C1D95] transition cursor-pointer flex items-center gap-1 shrink-0"
                          >
                            <Send className="w-3 h-3" />
                            Reply
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </PaginatedTable>
          </div>
        </div>
      ) : (
        /* Hospitality Financial KPIs: ADR, RevPAR, Occupancy */
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
              <span className="text-xs font-bold text-gray-500">Average Daily Rate (ADR)</span>
              <div className="text-2xl font-extrabold text-gray-900">₹4,076</div>
              <p className="text-[11px] text-emerald-700 font-bold">+8.4% vs last weekend</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
              <span className="text-xs font-bold text-gray-500">Revenue Per Available Room (RevPAR)</span>
              <div className="text-2xl font-extrabold text-gray-900">₹3,465</div>
              <p className="text-[11px] text-emerald-700 font-bold">85% Occupancy Multiplier</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
              <span className="text-xs font-bold text-gray-500">Tonight's Room Revenue</span>
              <div className="text-2xl font-extrabold text-[#5B21B6]">₹1,38,584</div>
              <p className="text-[11px] text-gray-500 font-medium">34 of 40 Rooms Booked</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
            <h3 className="font-extrabold text-sm text-gray-900">Channel Revenue Contribution</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between font-bold">
                <span>Direct Website & Phone (Zero Commission)</span>
                <span className="text-[#5B21B6]">₹82,400 (59%)</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div className="bg-[#5B21B6] h-full" style={{ width: '59%' }} />
              </div>

              <div className="flex justify-between font-bold pt-2">
                <span>MakeMyTrip & Goibibo (18% Commission)</span>
                <span className="text-gray-700">₹36,200 (26%)</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full" style={{ width: '26%' }} />
              </div>

              <div className="flex justify-between font-bold pt-2">
                <span>Booking.com & Corporate Tie-ups</span>
                <span className="text-gray-700">₹19,984 (15%)</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full" style={{ width: '15%' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Log Guest Review</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Guest Name</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.guestName} onChange={e => setFormData({ ...formData, guestName: e.target.value })} placeholder="e.g. Meera Joshi" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Rating (1-5)</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.rating} onChange={e => setFormData({ ...formData, rating: Number(e.target.value) || 5 })}>
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Source</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.source} onChange={e => setFormData({ ...formData, source: e.target.value as any })}>
                    <option value="Google">Google</option>
                    <option value="TripAdvisor">TripAdvisor</option>
                    <option value="MakeMyTrip">MakeMyTrip</option>
                    <option value="In-Room QR">In-Room QR</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Room Stayed</label>
                <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.roomStayed} onChange={e => setFormData({ ...formData, roomStayed: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Review Feedback</label>
                <textarea rows={2} required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.comment} onChange={e => setFormData({ ...formData, comment: e.target.value })} placeholder="Guest comment..." />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Add Review</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingRev && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Edit Guest Review</h3>
              <button onClick={() => setEditingRev(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Guest Name</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingRev.guestName} onChange={e => setEditingRev({ ...editingRev, guestName: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Rating</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingRev.rating} onChange={e => setEditingRev({ ...editingRev, rating: Number(e.target.value) || 5 })}>
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Room Stayed</label>
                  <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingRev.roomStayed} onChange={e => setEditingRev({ ...editingRev, roomStayed: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Feedback</label>
                <textarea rows={2} required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingRev.comment} onChange={e => setEditingRev({ ...editingRev, comment: e.target.value })} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingRev(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteRevId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Delete Review?</h3>
            <p className="text-xs text-gray-500 mt-1">This guest review entry will be removed.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteRevId(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};