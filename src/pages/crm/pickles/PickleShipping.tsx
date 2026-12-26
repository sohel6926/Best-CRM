import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Truck, Printer, Share2, Search, CheckCircle2, 
  MapPin, Clock, AlertTriangle, ShieldCheck, Plus, Edit3, Trash2, X
} from 'lucide-react';

interface PickleShipment {
  id: string;
  awbNumber: string;
  courierPartner: 'Delhivery Fragile Glass Surface' | 'Shiprocket Air Express' | 'BlueDart Fragile' | 'India Post Registered Parcel';
  customerName: string;
  destinationCity: string;
  jarsCount: number;
  parcelWeightKg: number;
  glassBreakageInsurance: boolean;
  status: 'In Transit' | 'Out for Delivery' | 'Delivered' | 'Fragile Inspected';
  dispatchDate: string;
}

export const PickleShipping: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [shipments, setShipments] = useSyncedCrmState<PickleShipment>('pickles-sales-crm', 'shipping', [
    {
      id: 'shp-1',
      awbNumber: 'DEL-FRG-99210',
      courierPartner: 'Delhivery Fragile Glass Surface',
      customerName: 'Anil Kumar Varma',
      destinationCity: 'Bengaluru, Karnataka',
      jarsCount: 3,
      parcelWeightKg: 2.1,
      glassBreakageInsurance: true,
      status: 'In Transit',
      dispatchDate: 'Today 11:15 AM'
    },
    {
      id: 'shp-2',
      awbNumber: 'SR-AIR-88120',
      courierPartner: 'Shiprocket Air Express',
      customerName: 'Pooja Iyer',
      destinationCity: 'Mumbai, Maharashtra',
      jarsCount: 2,
      parcelWeightKg: 1.4,
      glassBreakageInsurance: true,
      status: 'In Transit',
      dispatchDate: 'Today 09:30 AM'
    },
    {
      id: 'shp-3',
      awbNumber: 'BD-FRG-44102',
      courierPartner: 'BlueDart Fragile',
      customerName: 'Dr. Mohan Rao',
      destinationCity: 'Chennai, Tamil Nadu',
      jarsCount: 4,
      parcelWeightKg: 2.8,
      glassBreakageInsurance: true,
      status: 'Out for Delivery',
      dispatchDate: 'Yesterday 04:00 PM'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<PickleShipment | null>(null);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<PickleShipment, 'id'>>({
    awbNumber: '',
    courierPartner: 'Delhivery Fragile Glass Surface',
    customerName: '',
    destinationCity: '',
    jarsCount: 2,
    parcelWeightKg: 1.5,
    glassBreakageInsurance: true,
    status: 'In Transit',
    dispatchDate: 'Today 12:00 PM'
  });

  const handleOpenAdd = () => {
    setFormData({
      awbNumber: `DEL-FRG-${Math.floor(90000 + Math.random() * 10000)}`,
      courierPartner: 'Delhivery Fragile Glass Surface',
      customerName: '',
      destinationCity: '',
      jarsCount: 2,
      parcelWeightKg: 1.5,
      glassBreakageInsurance: true,
      status: 'In Transit',
      dispatchDate: 'Today'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (s: PickleShipment) => {
    setEditingItem(s);
    setFormData({
      awbNumber: s.awbNumber,
      courierPartner: s.courierPartner,
      customerName: s.customerName,
      destinationCity: s.destinationCity,
      jarsCount: s.jarsCount,
      parcelWeightKg: s.parcelWeightKg,
      glassBreakageInsurance: s.glassBreakageInsurance,
      status: s.status,
      dispatchDate: s.dispatchDate
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName.trim()) return;
    const newS: PickleShipment = {
      id: `shp-${Date.now()}`,
      ...formData
    };
    setShipments([newS, ...shipments]);
    setShowAddModal(false);
    onNotify?.(`Shipment booked with AWB "${newS.awbNumber}"!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !formData.customerName.trim()) return;
    setShipments(shipments.map(s => s.id === editingItem.id ? { ...s, ...formData } : s));
    setEditingItem(null);
    onNotify?.(`Shipment "${formData.awbNumber}" updated successfully!`);
  };

  const handleDelete = () => {
    if (!deleteItemId) return;
    const s = shipments.find(x => x.id === deleteItemId);
    setShipments(shipments.filter(x => x.id !== deleteItemId));
    setDeleteItemId(null);
    onNotify?.(`Shipment "${s?.awbNumber || deleteItemId}" removed.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Courier Tracking & Glass Breakage Insurance</h2>
            <p className="text-sm text-gray-500">Live API updates from Delhivery, Shiprocket & BlueDart with 100% breakage protection warranty</p>
          </div>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Waybill Dispatch</span>
        </button>
      </div>

      {/* Shipments Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-xs overflow-x-auto">
        <PaginatedTable
          defaultPageSize={5}
          filterOptions={['Delivered', 'Out for Delivery', 'In Transit']}
          filterPlaceholder="Filter AWB, customers..."
          className="w-full text-left border-collapse min-w-[900px]"
        >
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
              <th className="py-3 px-4">AWB &amp; Date</th>
              <th className="py-3 px-4">Customer &amp; City</th>
              <th className="py-3 px-4">Courier Partner</th>
              <th className="py-3 px-4">Jars &amp; Weight</th>
              <th className="py-3 px-4">Breakage Cover</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-50 text-xs">
            {shipments.map((shp) => (
              <tr key={shp.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                    {shp.awbNumber}
                  </span>
                  <p className="text-[11px] text-gray-400 mt-1">{shp.dispatchDate}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-900">{shp.customerName}</p>
                  <p className="text-[11px] text-gray-500">{shp.destinationCity}</p>
                </td>
                <td className="py-3.5 px-4 font-medium text-gray-800">{shp.courierPartner}</td>
                <td className="py-3.5 px-4 whitespace-nowrap font-bold text-gray-900">
                  {shp.jarsCount} Jars • {shp.parcelWeightKg} kg
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-emerald-700">
                  {shp.glassBreakageInsurance ? 'Protected' : 'Standard'}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    shp.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    shp.status === 'Out for Delivery' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                    'bg-blue-50 text-blue-700 border border-blue-200'
                  }`}>
                    {shp.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(shp)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteItemId(shp.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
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

      {/* Add / Edit Modal */}
      {(showAddModal || editingItem) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingItem ? 'Edit Shipment' : 'New Waybill Dispatch'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingItem(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingItem ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">AWB Number</label>
                <input
                  type="text"
                  required
                  value={formData.awbNumber}
                  onChange={e => setFormData({ ...formData, awbNumber: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Destination City</label>
                  <input
                    type="text"
                    required
                    value={formData.destinationCity}
                    onChange={e => setFormData({ ...formData, destinationCity: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Courier Partner</label>
                <select
                  value={formData.courierPartner}
                  onChange={e => setFormData({ ...formData, courierPartner: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="Delhivery Fragile Glass Surface">Delhivery Fragile Glass Surface</option>
                  <option value="Shiprocket Air Express">Shiprocket Air Express</option>
                  <option value="BlueDart Fragile">BlueDart Fragile</option>
                  <option value="India Post Registered Parcel">India Post Registered Parcel</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Jars Count</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.jarsCount}
                    onChange={e => setFormData({ ...formData, jarsCount: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="In Transit">In Transit</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Parcel Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={formData.parcelWeightKg}
                    onChange={e => setFormData({ ...formData, parcelWeightKg: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Dispatch Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Dec 25, 2026"
                    value={formData.dispatchDate}
                    onChange={e => setFormData({ ...formData, dispatchDate: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 font-bold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formData.glassBreakageInsurance)}
                  onChange={e => setFormData({ ...formData, glassBreakageInsurance: e.target.checked })}
                  className="accent-[#5B21B6]"
                />
                <span>Glass Breakage Protection Included</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingItem(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Shipment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteItemId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Waybill</h3>
            <p className="text-gray-600">Remove shipment <span className="font-bold text-gray-900">{shipments.find(s => s.id === deleteItemId)?.awbNumber}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteItemId(null)}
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
