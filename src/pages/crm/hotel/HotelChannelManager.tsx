import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Globe, TrendingUp, Sliders, RefreshCw, 
  CheckCircle2, DollarSign, AlertCircle, Percent, Plus, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface OtaChannel {
  id: string;
  channelName: string;
  logo: string;
  status: 'Live & Synced' | 'Paused';
  commissionRate: number; // e.g. 18%
  currentListedRate: number;
  availableInventory: number;
  bookingsThisMonth: number;
}

export const HotelChannelManager: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingChannel, setEditingChannel] = useState<OtaChannel | null>(null);
  const [deleteChannelId, setDeleteChannelId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<OtaChannel>>({
    channelName: '',
    logo: 'OTA',
    status: 'Live & Synced',
    commissionRate: 15,
    currentListedRate: 4000,
    availableInventory: 5,
    bookingsThisMonth: 0
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.channelName) return;
    const newC: OtaChannel = {
      id: `ota-${Date.now()}`,
      channelName: formData.channelName,
      logo: formData.logo || 'OTA',
      status: (formData.status as any) || 'Live & Synced',
      commissionRate: Number(formData.commissionRate) || 0,
      currentListedRate: Number(formData.currentListedRate) || 3500,
      availableInventory: Number(formData.availableInventory) || 5,
      bookingsThisMonth: Number(formData.bookingsThisMonth) || 0
    };
    setChannels([newC, ...channels]);
    setShowAddModal(false);
    onNotify?.("OTA channel integrated successfully!");
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChannel) return;
    setChannels(prev => prev.map(c => c.id === editingChannel.id ? editingChannel : c));
    setEditingChannel(null);
    onNotify?.("OTA channel settings updated!");
  };

  const handleDelete = () => {
    if (!deleteChannelId) return;
    setChannels(prev => prev.filter(c => c.id !== deleteChannelId));
    setDeleteChannelId(null);
    onNotify?.("OTA channel disconnected!");
  };

  const [channels, setChannels] = useSyncedCrmState<OtaChannel>('hotel-crm', 'channel-manager', [
    { id: 'ota-1', channelName: 'MakeMyTrip & Goibibo', logo: 'MMT', status: 'Live & Synced', commissionRate: 18, currentListedRate: 4200, availableInventory: 6, bookingsThisMonth: 42 },
    { id: 'ota-2', channelName: 'Booking.com Global', logo: 'BDC', status: 'Live & Synced', commissionRate: 15, currentListedRate: 4500, availableInventory: 4, bookingsThisMonth: 28 },
    { id: 'ota-3', channelName: 'Agoda International', logo: 'AGD', status: 'Live & Synced', commissionRate: 16, currentListedRate: 4350, availableInventory: 3, bookingsThisMonth: 19 },
    { id: 'ota-4', channelName: 'Direct Hotel Website (Commission Free)', logo: 'WEB', status: 'Live & Synced', commissionRate: 0, currentListedRate: 3800, availableInventory: 8, bookingsThisMonth: 56 },
  ]);

  const [weekendSurgePercent, setWeekendSurgePercent] = useState<number>(25);

  const syncChannels = () => {
    onNotify?.("2-Way OTA inventory sync initiated across MakeMyTrip, Booking.com & Agoda!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">OTA Channel Manager & Dynamic Surge Pricing</h2>
            <p className="text-sm text-gray-500">2-way instant rate & inventory sync across MakeMyTrip, Booking.com, Agoda; prevent double-bookings</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Connect Channel
          </button>
          <button 
            onClick={syncChannels}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <RefreshCw className="w-4 h-4" /> Push Sync
          </button>
        </div>
      </div>

      {/* Dynamic Surge Pricing Controller */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
              Weekend & Holiday Surge Rule Engine
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">Auto-boost rates when hotel occupancy exceeds 75% or for Friday/Saturday check-ins</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-purple-900">Weekend Surge:</span>
            <input 
              type="number"
              value={weekendSurgePercent}
              onChange={e => setWeekendSurgePercent(Number(e.target.value) || 0)}
              className="w-16 px-2.5 py-1 text-xs font-bold border border-purple-200 rounded-lg text-purple-950 focus:outline-none"
            />
            <span className="text-xs text-gray-500 font-semibold">% price bump</span>
          </div>
        </div>
      </div>

      {/* Channel Rates Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-purple-50/70 text-purple-900 font-semibold border-b border-purple-100">
              <tr>
                <th className="py-3 px-4">Distribution Channel</th>
                <th className="py-3 px-4 text-center">OTA Commission</th>
                <th className="py-3 px-4 text-right">Live Rate Per Night</th>
                <th className="py-3 px-4 text-center">Live Open Inventory</th>
                <th className="py-3 px-4 text-center">Bookings Generated</th>
                <th className="py-3 px-4 text-center">API Channel Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-50">
              {channels.map(c => (
                <tr key={c.id} className="hover:bg-purple-50/30 transition-all">
                  <td className="py-3.5 px-4 font-bold text-gray-900">
                    <div>{c.channelName}</div>
                    <div className="text-[10px] text-gray-400 font-mono">Code: {c.logo}</div>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      c.commissionRate === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {c.commissionRate === 0 ? '0% (Direct Direct)' : `${c.commissionRate}%`}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-purple-950 text-sm">
                    ₹{c.currentListedRate.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-gray-800">{c.availableInventory} Rooms</td>
                  <td className="py-3.5 px-4 text-center font-semibold text-emerald-700">{c.bookingsThisMonth} stays</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" /> {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button 
                        onClick={() => setEditingChannel(c)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="Edit Channel"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => setDeleteChannelId(c.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                        title="Disconnect Channel"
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

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Connect New OTA Distribution Channel</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Channel Name</label>
                <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.channelName || ''} onChange={e => setFormData({ ...formData, channelName: e.target.value })} placeholder="e.g. Expedia / Hotels.com" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Channel Code</label>
                  <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.logo || ''} onChange={e => setFormData({ ...formData, logo: e.target.value })} placeholder="EXP" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Commission Rate (%)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.commissionRate || 0} onChange={e => setFormData({ ...formData, commissionRate: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Listed Rate (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.currentListedRate || 4000} onChange={e => setFormData({ ...formData, currentListedRate: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Allocated Rooms</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.availableInventory || 5} onChange={e => setFormData({ ...formData, availableInventory: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Connect Channel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingChannel && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Edit Channel ({editingChannel.channelName})</h3>
              <button onClick={() => setEditingChannel(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Listed Rate (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingChannel.currentListedRate} onChange={e => setEditingChannel({ ...editingChannel, currentListedRate: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Commission (%)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingChannel.commissionRate} onChange={e => setEditingChannel({ ...editingChannel, commissionRate: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Available Rooms</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingChannel.availableInventory} onChange={e => setEditingChannel({ ...editingChannel, availableInventory: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Status</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingChannel.status} onChange={e => setEditingChannel({ ...editingChannel, status: e.target.value as any })}>
                    <option value="Live & Synced">Live & Synced</option>
                    <option value="Paused">Paused</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingChannel(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteChannelId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Disconnect Channel?</h3>
            <p className="text-xs text-gray-500 mt-1">This OTA channel will no longer receive live inventory feeds.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteChannelId(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Disconnect</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};