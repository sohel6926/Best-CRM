import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Car, Star, Heart, Phone, MapPin, 
  Calendar, CheckCircle2, Clock, Plus, Share2, Sparkles, Edit3, Trash2, X
} from 'lucide-react';

interface ConciergeRequest {
  id: string;
  roomNumber: string;
  guestName: string;
  serviceType: 'Airport Pickup / Drop' | 'VIP Preference Profile' | 'City Sightseeing Tour' | 'Express Laundry / Dry Clean';
  details: string;
  scheduledTime: string;
  charge: number;
  status: 'Confirmed' | 'Completed' | 'In Progress';
}

export const HotelConcierge: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingReq, setEditingReq] = useState<ConciergeRequest | null>(null);
  const [deleteReqId, setDeleteReqId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<ConciergeRequest>>({
    roomNumber: '',
    guestName: '',
    serviceType: 'Airport Pickup / Drop',
    details: '',
    scheduledTime: 'Immediate',
    charge: 0,
    status: 'Confirmed'
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.roomNumber) return;
    const newReq: ConciergeRequest = {
      id: `cc-${Date.now()}`,
      roomNumber: formData.roomNumber,
      guestName: formData.guestName || 'In-House Guest',
      serviceType: (formData.serviceType as any) || 'Airport Pickup / Drop',
      details: formData.details || 'Guest special request',
      scheduledTime: formData.scheduledTime || 'Today',
      charge: Number(formData.charge) || 0,
      status: (formData.status as any) || 'Confirmed'
    };
    setRequests([newReq, ...requests]);
    setShowAddModal(false);
    onNotify?.("Concierge request logged successfully!");
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReq) return;
    setRequests(prev => prev.map(r => r.id === editingReq.id ? editingReq : r));
    setEditingReq(null);
    onNotify?.("Concierge request updated!");
  };

  const handleDelete = () => {
    if (!deleteReqId) return;
    setRequests(prev => prev.filter(r => r.id !== deleteReqId));
    setDeleteReqId(null);
    onNotify?.("Concierge request removed!");
  };

  const [requests, setRequests] = useSyncedCrmState<ConciergeRequest>('hotel-crm', 'concierge', [
    {
      id: 'cc-1',
      roomNumber: 'Suite 101',
      guestName: 'Dr. Vikramaditya Varma',
      serviceType: 'VIP Preference Profile',
      details: 'High-floor room, extra firm orthopedic pillow, lactose-free milk with morning tea',
      scheduledTime: 'Continuous Stay',
      charge: 0,
      status: 'Confirmed'
    },
    {
      id: 'cc-2',
      roomNumber: 'Room 201',
      guestName: 'Michael Henderson',
      serviceType: 'Airport Pickup / Drop',
      details: 'Sedan (Toyota Innova) airport drop to Hyderabad RGI International Airport (Flight BA 276)',
      scheduledTime: '30 Nov, 06:30 AM',
      charge: 1800,
      status: 'Confirmed'
    },
    {
      id: 'cc-3',
      roomNumber: 'Room 203',
      guestName: 'Kishore Kumar',
      serviceType: 'Express Laundry / Dry Clean',
      details: '2 Formal Suits + 3 Shirts steam pressing before conference',
      scheduledTime: 'Today by 06:00 PM',
      charge: 650,
      status: 'In Progress'
    }
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Concierge Desk, VIP Preferences & Travel</h2>
            <p className="text-sm text-gray-500">Airport taxi pickups, customized VIP pillow/dietary preferences, city tour packages, and express laundry</p>
          </div>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Log Concierge Request
        </button>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-x-auto">
        <PaginatedTable
          defaultPageSize={5}
          filterOptions={['Airport Pickup / Drop', 'VIP Preference Profile', 'City Sightseeing Tour', 'Express Laundry / Dry Clean']}
          filterPlaceholder="Filter concierge requests..."
          className="w-full text-left border-collapse min-w-[900px]"
        >
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
              <th className="py-3 px-4">Guest &amp; Room</th>
              <th className="py-3 px-4">Service Type</th>
              <th className="py-3 px-4">Details</th>
              <th className="py-3 px-4">Scheduled</th>
              <th className="py-3 px-4">Charge</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-50 text-xs">
            {requests.map(req => (
              <tr key={req.id} className="hover:bg-purple-50/30 transition align-top">
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-900">{req.guestName}</p>
                  <p className="text-[11px] text-purple-700 font-bold">{req.roomNumber}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-[#5B21B6] border border-purple-100">
                    {req.serviceType}
                  </span>
                </td>
                <td className="py-3.5 px-4 max-w-[260px] text-gray-700">"{req.details}"</td>
                <td className="py-3.5 px-4 whitespace-nowrap font-bold text-gray-800">{req.scheduledTime}</td>
                <td className="py-3.5 px-4 whitespace-nowrap font-bold text-purple-950">
                  {req.charge > 0 ? `₹${req.charge}` : 'Complimentary'}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                    req.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    'bg-blue-50 text-blue-700 border border-blue-200'
                  }`}>
                    {req.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onNotify?.(`Driver dispatch & WhatsApp confirmed for ${req.guestName}`)}
                      className="px-2 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-[11px] font-bold text-[#5B21B6] cursor-pointer"
                    >
                      Driver Slip
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingReq(req)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-100 cursor-pointer"
                      title="Edit Request"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteReqId(req.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg border border-red-100 cursor-pointer"
                      title="Delete Request"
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
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Log Concierge Request</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Room Number</label>
                  <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.roomNumber || ''} onChange={e => setFormData({ ...formData, roomNumber: e.target.value })} placeholder="e.g. Room 201" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Guest Name</label>
                  <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.guestName || ''} onChange={e => setFormData({ ...formData, guestName: e.target.value })} placeholder="Guest Name" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Service Type</label>
                <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.serviceType || 'Airport Pickup / Drop'} onChange={e => setFormData({ ...formData, serviceType: e.target.value as any })}>
                  <option value="Airport Pickup / Drop">Airport Pickup / Drop</option>
                  <option value="VIP Preference Profile">VIP Preference Profile</option>
                  <option value="City Sightseeing Tour">City Sightseeing Tour</option>
                  <option value="Express Laundry / Dry Clean">Express Laundry / Dry Clean</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Request Details</label>
                <textarea rows={2} required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.details || ''} onChange={e => setFormData({ ...formData, details: e.target.value })} placeholder="Pickup time, flight details, laundry pieces..." />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Charge (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.charge || 0} onChange={e => setFormData({ ...formData, charge: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Scheduled Time</label>
                  <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.scheduledTime || ''} onChange={e => setFormData({ ...formData, scheduledTime: e.target.value })} placeholder="e.g. 06:00 PM" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Log Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingReq && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Edit Concierge Request</h3>
              <button onClick={() => setEditingReq(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Room Number</label>
                  <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingReq.roomNumber} onChange={e => setEditingReq({ ...editingReq, roomNumber: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Guest Name</label>
                  <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingReq.guestName} onChange={e => setEditingReq({ ...editingReq, guestName: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700">Request Details</label>
                <textarea rows={2} required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingReq.details} onChange={e => setEditingReq({ ...editingReq, details: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Charge (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingReq.charge} onChange={e => setEditingReq({ ...editingReq, charge: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Status</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingReq.status} onChange={e => setEditingReq({ ...editingReq, status: e.target.value as any })}>
                    <option value="Confirmed">Confirmed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingReq(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteReqId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Delete Concierge Record?</h3>
            <p className="text-xs text-gray-500 mt-1">This travel and concierge request will be permanently removed.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteReqId(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};