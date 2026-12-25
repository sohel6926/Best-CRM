import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Truck, MapPin, Users, Phone, CheckCircle2, 
  Send, ExternalLink, Navigation, Clock, ShieldCheck, Plus, Edit3, Trash2, X
} from 'lucide-react';

interface RouteItem {
  id: string;
  name: string;
  corridor: string;
  assignedRider: string;
  riderPhone: string;
  boxesCount: number;
  stopsCount: number;
  departureTime: string;
  status: 'Loading Bags' | 'Out for Delivery' | 'Completed' | 'Standby';
  payoutBhatta: number;
}

export const LunchRoutes: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [routes, setRoutes] = useSyncedCrmState<RouteItem>('lunch-box-crm', 'routes', [
    {
      id: 'RT-01',
      name: 'Route Alpha: Hitec City Corridor',
      corridor: 'Cyber Towers, Raheja Mindspace & Cyber Gateway',
      assignedRider: 'Naresh Goud',
      riderPhone: '+91 98492 55110',
      boxesCount: 68,
      stopsCount: 14,
      departureTime: '11:15 AM',
      status: 'Out for Delivery',
      payoutBhatta: 450,
    },
    {
      id: 'RT-02',
      name: 'Route Beta: Financial District & Nanakramguda',
      corridor: 'WaveRock, Kapil Towers & Amazon HYD11',
      assignedRider: 'Syed Imran',
      riderPhone: '+91 99891 44220',
      boxesCount: 54,
      stopsCount: 11,
      departureTime: '11:20 AM',
      status: 'Loading Bags',
      payoutBhatta: 420,
    },
    {
      id: 'RT-03',
      name: 'Route Gamma: Gachibowli & Knowledge City',
      corridor: 'Salarpuria Sattva, Deloitte Knowledge City & AIG',
      assignedRider: 'K. Shiva Kumar',
      riderPhone: '+91 97003 66331',
      boxesCount: 46,
      stopsCount: 9,
      departureTime: '11:30 AM',
      status: 'Loading Bags',
      payoutBhatta: 380,
    },
    {
      id: 'RT-04',
      name: 'Route Delta: Jubilee & Banjara Corporate Hub',
      corridor: 'Road No 36, Apollo Hospitals & TV9 Circle',
      assignedRider: 'Raju Yadav',
      riderPhone: '+91 98854 77119',
      boxesCount: 32,
      stopsCount: 7,
      departureTime: '11:35 AM',
      status: 'Standby',
      payoutBhatta: 350,
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRoute, setEditingRoute] = useState<RouteItem | null>(null);
  const [deleteRouteId, setDeleteRouteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<RouteItem>>({
    name: '',
    corridor: '',
    assignedRider: '',
    riderPhone: '+91 98000 00000',
    boxesCount: 30,
    stopsCount: 6,
    departureTime: '11:30 AM',
    status: 'Standby',
    payoutBhatta: 400,
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    const item: RouteItem = {
      id: `RT-0${routes.length + 1}`,
      name: formData.name || '',
      corridor: formData.corridor || '',
      assignedRider: formData.assignedRider || 'Driver',
      riderPhone: formData.riderPhone || '+91 98000 00000',
      boxesCount: Number(formData.boxesCount) || 30,
      stopsCount: Number(formData.stopsCount) || 6,
      departureTime: formData.departureTime || '11:30 AM',
      status: formData.status as any || 'Standby',
      payoutBhatta: Number(formData.payoutBhatta) || 400,
    };
    setRoutes([...routes, item]);
    setShowAddModal(false);
    onNotify?.(`Route ${item.name} added!`);
    setFormData({
      name: '',
      corridor: '',
      assignedRider: '',
      riderPhone: '+91 98000 00000',
      boxesCount: 30,
      stopsCount: 6,
      departureTime: '11:30 AM',
      status: 'Standby',
      payoutBhatta: 400,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoute) return;
    setRoutes(routes.map(r => r.id === editingRoute.id ? editingRoute : r));
    onNotify?.(`Route ${editingRoute.name} updated!`);
    setEditingRoute(null);
  };

  const handleDelete = () => {
    if (!deleteRouteId) return;
    setRoutes(routes.filter(r => r.id !== deleteRouteId));
    onNotify?.(`Route ${deleteRouteId} removed!`);
    setDeleteRouteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Fleet Dispatch Run</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Delivery Routes & Driver Allocations</h2>
          <p className="text-xs text-[#64748B]">
            Turn-by-turn corporate drop clusters, rider daily bhatta compensation and mobile route dispatch.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Delivery Route</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Active Delivery Routes</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">{routes.length} Corridors</p>
          <span className="text-[11px] text-emerald-600 font-semibold">100% Geofenced</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Carried Boxes</span>
          <p className="text-2xl font-black text-gray-900 mt-1">
            {routes.reduce((acc, r) => acc + r.boxesCount, 0)} Dabbas
          </p>
          <span className="text-[11px] text-gray-500">In temperature bags</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Office Stops</span>
          <p className="text-2xl font-black text-blue-600 mt-1">
            {routes.reduce((acc, r) => acc + r.stopsCount, 0)} Desks & Receptions
          </p>
          <span className="text-[11px] text-blue-700 font-medium">Bulk gate passes</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Driver Bhatta Daily Outlay</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            ₹{routes.reduce((acc, r) => acc + r.payoutBhatta, 0)}
          </p>
          <span className="text-[11px] text-gray-500">Fuel + per-run incentive</span>
        </div>
      </div>

      {/* Routes Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-x-auto">
        <PaginatedTable
          defaultPageSize={5}
          filterOptions={['Completed', 'Out for Delivery', 'Loading Bags']}
          filterPlaceholder="Filter routes, riders..."
          className="w-full text-left border-collapse min-w-[950px]"
        >
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-[#E2E8F0]">
              <th className="py-3 px-4">Route &amp; Corridor</th>
              <th className="py-3 px-4">Rider &amp; Phone</th>
              <th className="py-3 px-4">Boxes &amp; Stops</th>
              <th className="py-3 px-4">Bhatta</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {routes.map((r) => (
              <tr key={r.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4 max-w-[230px]">
                  <span className="text-[10px] font-mono font-bold text-[#5B21B6] bg-purple-50 px-2 py-0.5 rounded-md">
                    {r.id} • {r.departureTime}
                  </span>
                  <p className="font-extrabold text-[#1E1B4B] mt-1">{r.name}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">{r.corridor}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-800">{r.assignedRider}</p>
                  <a href={`tel:${r.riderPhone}`} className="text-[11px] text-[#5B21B6] font-mono hover:underline">
                    {r.riderPhone}
                  </a>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-[#5B21B6]">{r.boxesCount} Dabbas</p>
                  <p className="text-[11px] text-gray-600">{r.stopsCount} Office Hubs</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-extrabold text-emerald-700">
                  ₹{r.payoutBhatta}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    r.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                    r.status === 'Out for Delivery' ? 'bg-blue-100 text-blue-800' :
                    r.status === 'Loading Bags' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {r.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onNotify?.(`Route navigation link dispatched to ${r.assignedRider} (${r.riderPhone})!`)}
                      className="px-2.5 py-1.5 rounded-lg border border-purple-200 text-[#5B21B6] bg-purple-50 hover:bg-purple-100 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Route</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingRoute(r)}
                      className="p-1.5 text-gray-500 hover:text-purple-700 rounded-lg hover:bg-purple-50 cursor-pointer"
                      title="Edit Route"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteRouteId(r.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                      title="Delete Route"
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
              <h3 className="font-black text-lg text-gray-900">Add Delivery Route</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Route Title</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Route E: Uppal Tech Corridor"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Corridor Stops</label>
                <input
                  type="text"
                  required
                  value={formData.corridor}
                  onChange={(e) => setFormData({ ...formData, corridor: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. NSL Arena, Genpact Campus"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rider Name</label>
                  <input
                    type="text"
                    required
                    value={formData.assignedRider}
                    onChange={(e) => setFormData({ ...formData, assignedRider: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rider Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.riderPhone}
                    onChange={(e) => setFormData({ ...formData, riderPhone: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Boxes Count</label>
                  <input
                    type="number"
                    required
                    value={formData.boxesCount}
                    onChange={(e) => setFormData({ ...formData, boxesCount: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Stops</label>
                  <input
                    type="number"
                    required
                    value={formData.stopsCount}
                    onChange={(e) => setFormData({ ...formData, stopsCount: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Bhatta (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.payoutBhatta}
                    onChange={(e) => setFormData({ ...formData, payoutBhatta: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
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
                  Save Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingRoute && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Route ({editingRoute.name})</h3>
              <button onClick={() => setEditingRoute(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Route Title</label>
                <input
                  type="text"
                  required
                  value={editingRoute.name}
                  onChange={(e) => setEditingRoute({ ...editingRoute, name: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Corridor Stops</label>
                <input
                  type="text"
                  required
                  value={editingRoute.corridor}
                  onChange={(e) => setEditingRoute({ ...editingRoute, corridor: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rider Name</label>
                  <input
                    type="text"
                    required
                    value={editingRoute.assignedRider}
                    onChange={(e) => setEditingRoute({ ...editingRoute, assignedRider: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={editingRoute.riderPhone}
                    onChange={(e) => setEditingRoute({ ...editingRoute, riderPhone: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Boxes</label>
                  <input
                    type="number"
                    required
                    value={editingRoute.boxesCount}
                    onChange={(e) => setEditingRoute({ ...editingRoute, boxesCount: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Stops</label>
                  <input
                    type="number"
                    required
                    value={editingRoute.stopsCount}
                    onChange={(e) => setEditingRoute({ ...editingRoute, stopsCount: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Bhatta (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingRoute.payoutBhatta}
                    onChange={(e) => setEditingRoute({ ...editingRoute, payoutBhatta: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingRoute(null)}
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
      {deleteRouteId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Remove Route</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to delete route <span className="font-bold text-gray-900">{deleteRouteId}</span>?
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteRouteId(null)}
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
