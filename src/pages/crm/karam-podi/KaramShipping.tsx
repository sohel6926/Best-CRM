import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Truck, Printer, Share2, Search, CheckCircle2, 
  MapPin, Clock, AlertTriangle, ExternalLink, QrCode, Plus, Edit3, Trash2, X
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

interface Shipment {
  id: string;
  awbNumber: string;
  courierPartner: 'Delhivery Surface' | 'Shiprocket Air' | 'BlueDart Express' | 'India Post Speed Post';
  customerName: string;
  destinationCity: string;
  parcelWeightKg: number;
  shippingCharges: number;
  dispatchTime: string;
  deliveryEstimate: string;
  status: 'In Transit' | 'Out for Delivery' | 'Delivered' | 'Label Generated';
}

export const KaramShipping: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [shipments, setShipments] = useSyncedCrmState<Shipment>('karam-podi-crm', 'shipping', [
    {
      id: 'shp-1',
      awbNumber: 'DEL-882109412',
      courierPartner: 'Delhivery Surface',
      customerName: 'Praveen Varma',
      destinationCity: 'Hyderabad, Telangana',
      parcelWeightKg: 0.85,
      shippingCharges: 65,
      dispatchTime: 'Today 11:30 AM',
      deliveryEstimate: 'Tomorrow by 04:00 PM',
      status: 'In Transit'
    },
    {
      id: 'shp-2',
      awbNumber: 'SR-771204918',
      courierPartner: 'Shiprocket Air',
      customerName: 'Deepa Narayanan',
      destinationCity: 'Bengaluru, Karnataka',
      parcelWeightKg: 1.2,
      shippingCharges: 110,
      dispatchTime: 'Today 10:00 AM',
      deliveryEstimate: '01 Dec 2026',
      status: 'In Transit'
    },
    {
      id: 'shp-3',
      awbNumber: 'BD-339102419',
      courierPartner: 'BlueDart Express',
      customerName: 'K. Srimannarayana',
      destinationCity: 'Vijayawada, AP',
      parcelWeightKg: 2.1,
      shippingCharges: 140,
      dispatchTime: 'Today 09:15 AM',
      deliveryEstimate: 'Tomorrow morning',
      status: 'Out for Delivery'
    },
    {
      id: 'shp-4',
      awbNumber: 'IP-551029418IN',
      courierPartner: 'India Post Speed Post',
      customerName: 'Anil K. Reddy',
      destinationCity: 'Chennai, Tamil Nadu',
      parcelWeightKg: 1.5,
      shippingCharges: 95,
      dispatchTime: '26 Nov 2026',
      deliveryEstimate: 'Delivered on 28 Nov',
      status: 'Delivered'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingShipment, setEditingShipment] = useState<Shipment | null>(null);
  const [deleteShipmentId, setDeleteShipmentId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Shipment>>({
    customerName: '',
    destinationCity: 'Hyderabad',
    courierPartner: 'Delhivery Surface',
    parcelWeightKg: 1.0,
    shippingCharges: 70,
    dispatchTime: 'Today',
    deliveryEstimate: 'In 2 days',
    status: 'Label Generated',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName) return;
    const item: Shipment = {
      id: `shp-${shipments.length + 1}`,
      awbNumber: `AWB-${Math.floor(100000000 + Math.random() * 900000000)}`,
      courierPartner: formData.courierPartner as any || 'Delhivery Surface',
      customerName: formData.customerName || '',
      destinationCity: formData.destinationCity || 'Hyderabad',
      parcelWeightKg: Number(formData.parcelWeightKg) || 1.0,
      shippingCharges: Number(formData.shippingCharges) || 70,
      dispatchTime: formData.dispatchTime || 'Today',
      deliveryEstimate: formData.deliveryEstimate || 'In 2 days',
      status: formData.status as any || 'Label Generated',
    };
    setShipments([...shipments, item]);
    setShowAddModal(false);
    onNotify?.(`Shipment consignment ${item.awbNumber} generated!`);
    setFormData({
      customerName: '',
      destinationCity: 'Hyderabad',
      courierPartner: 'Delhivery Surface',
      parcelWeightKg: 1.0,
      shippingCharges: 70,
      dispatchTime: 'Today',
      deliveryEstimate: 'In 2 days',
      status: 'Label Generated',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingShipment) return;
    setShipments(shipments.map(s => s.id === editingShipment.id ? editingShipment : s));
    onNotify?.(`Shipment ${editingShipment.awbNumber} updated!`);
    setEditingShipment(null);
  };

  const handleDelete = () => {
    if (!deleteShipmentId) return;
    setShipments(shipments.filter(s => s.id !== deleteShipmentId));
    onNotify?.(`Shipment record removed!`);
    setDeleteShipmentId(null);
  };

  const filtered = shipments.filter(s => 
    s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.awbNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.destinationCity.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Domestic Courier & Speed Post Dispatch</h2>
            <p className="text-sm text-gray-500">Live API tracking with Delhivery, Shiprocket, BlueDart and India Post for pouch deliveries</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Shipping Label</span>
          </button>
        </div>
      </div>

      {/* Shipments Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <PaginatedTable className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">AWB / Courier</th>
                <th className="p-3 font-bold">Customer & Destination</th>
                <th className="p-3 font-bold">Weight</th>
                <th className="p-3 font-bold">Shipping Fee</th>
                <th className="p-3 font-bold">Dispatch</th>
                <th className="p-3 font-bold text-center">Status</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-mono font-bold text-[#5B21B6]">
                    <div>{s.awbNumber}</div>
                    <div className="text-[10px] text-gray-500 font-sans">{s.courierPartner}</div>
                  </td>
                  <td className="p-3">
                    <p className="font-bold text-[#1E1B4B]">{s.customerName}</p>
                    <p className="text-[11px] text-gray-500">{s.destinationCity}</p>
                  </td>
                  <td className="p-3 font-semibold text-gray-700">{s.parcelWeightKg} kg</td>
                  <td className="p-3 font-bold text-emerald-600">₹{s.shippingCharges}</td>
                  <td className="p-3 text-gray-600">{s.dispatchTime}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      s.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                      s.status === 'Out for Delivery' ? 'bg-blue-100 text-blue-800' :
                      s.status === 'In Transit' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingShipment(s)}
                        className="p-1.5 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                        title="Edit Shipment"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteShipmentId(s.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        title="Delete Shipment"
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
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Generate Shipping Label</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Customer Name</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Srinivas Rao"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Destination City</label>
                  <input
                    type="text"
                    required
                    value={formData.destinationCity}
                    onChange={(e) => setFormData({ ...formData, destinationCity: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Hyderabad"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Courier Partner</label>
                  <select
                    value={formData.courierPartner}
                    onChange={(e) => setFormData({ ...formData, courierPartner: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Delhivery Surface">Delhivery Surface</option>
                    <option value="Shiprocket Air">Shiprocket Air</option>
                    <option value="BlueDart Express">BlueDart Express</option>
                    <option value="India Post Speed Post">India Post Speed Post</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Weight (Kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.parcelWeightKg}
                    onChange={(e) => setFormData({ ...formData, parcelWeightKg: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Shipping Charges (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.shippingCharges}
                    onChange={(e) => setFormData({ ...formData, shippingCharges: Number(e.target.value) })}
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
                  Print Label & Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingShipment && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Shipment ({editingShipment.awbNumber})</h3>
              <button onClick={() => setEditingShipment(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Customer Name</label>
                <input
                  type="text"
                  required
                  value={editingShipment.customerName}
                  onChange={(e) => setEditingShipment({ ...editingShipment, customerName: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={editingShipment.destinationCity}
                    onChange={(e) => setEditingShipment({ ...editingShipment, destinationCity: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingShipment.status}
                    onChange={(e) => setEditingShipment({ ...editingShipment, status: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Label Generated">Label Generated</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingShipment(null)}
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
      {deleteShipmentId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Shipment</h3>
            <p className="text-xs text-gray-600">Remove shipment record <span className="font-bold text-gray-900">{deleteShipmentId}</span>?</p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteShipmentId(null)}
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
