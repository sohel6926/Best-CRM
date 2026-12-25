import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Plane, Globe, ShieldCheck, DollarSign, CheckCircle2, 
  FileText, Plus, Share2, PackageCheck, Printer, Edit3, Trash2, X
} from 'lucide-react';

interface NriPickleBox {
  id: string;
  exportInvoiceNo: string;
  nriCustomer: string;
  destinationCountry: 'United States (USA)' | 'United Kingdom (UK)' | 'United Arab Emirates (UAE)' | 'Canada' | 'Australia';
  destinationCity: string;
  jarsSelected: string;
  currency: 'USD ($)' | 'GBP (£)' | 'AED' | 'CAD ($)';
  invoiceAmount: number;
  vacuumBagSealTested: boolean;
  airlineBaggageSafe: boolean;
  status: 'In Transit / Flight' | 'Customs Cleared' | 'Delivered';
}

export const PickleExport: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [exportBoxes, setExportBoxes] = useSyncedCrmState<NriPickleBox>('pickles-sales-crm', 'export', [
    {
      id: 'nri-p-1',
      exportInvoiceNo: 'EXP-PCKL-2026-901',
      nriCustomer: 'Dr. Venkat Raghuveer',
      destinationCountry: 'United States (USA)',
      destinationCity: 'San Jose, California',
      jarsSelected: '3x 500g Mango Avakaya, 2x 500g Gongura, 1x 500g Chicken Pickle',
      currency: 'USD ($)',
      invoiceAmount: 115,
      vacuumBagSealTested: true,
      airlineBaggageSafe: true,
      status: 'In Transit / Flight'
    },
    {
      id: 'nri-p-2',
      exportInvoiceNo: 'EXP-PCKL-2026-902',
      nriCustomer: 'Sunitha Reddy',
      destinationCountry: 'United Kingdom (UK)',
      destinationCity: 'Manchester',
      jarsSelected: '2x 500g Mango Avakaya, 2x 500g Prawn Pickle',
      currency: 'GBP (£)',
      invoiceAmount: 72,
      vacuumBagSealTested: true,
      airlineBaggageSafe: true,
      status: 'Customs Cleared'
    },
    {
      id: 'nri-p-3',
      exportInvoiceNo: 'EXP-PCKL-2026-903',
      nriCustomer: 'Ramesh Naidu',
      destinationCountry: 'United Arab Emirates (UAE)',
      destinationCity: 'Dubai (Bur Dubai)',
      jarsSelected: '4x 500g Mango Avakaya PET Jars',
      currency: 'AED',
      invoiceAmount: 195,
      vacuumBagSealTested: true,
      airlineBaggageSafe: true,
      status: 'Delivered'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<NriPickleBox | null>(null);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<NriPickleBox, 'id'>>({
    exportInvoiceNo: '',
    nriCustomer: '',
    destinationCountry: 'United States (USA)',
    destinationCity: '',
    jarsSelected: '',
    currency: 'USD ($)',
    invoiceAmount: 120,
    vacuumBagSealTested: true,
    airlineBaggageSafe: true,
    status: 'In Transit / Flight'
  });

  const handleOpenAdd = () => {
    setFormData({
      exportInvoiceNo: `EXP-PCKL-2026-${Math.floor(900 + Math.random() * 100)}`,
      nriCustomer: '',
      destinationCountry: 'United States (USA)',
      destinationCity: '',
      jarsSelected: '2x 500g Avakaya, 1x 500g Gongura',
      currency: 'USD ($)',
      invoiceAmount: 120,
      vacuumBagSealTested: true,
      airlineBaggageSafe: true,
      status: 'In Transit / Flight'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (item: NriPickleBox) => {
    setEditingItem(item);
    setFormData({
      exportInvoiceNo: item.exportInvoiceNo,
      nriCustomer: item.nriCustomer,
      destinationCountry: item.destinationCountry,
      destinationCity: item.destinationCity,
      jarsSelected: item.jarsSelected,
      currency: item.currency,
      invoiceAmount: item.invoiceAmount,
      vacuumBagSealTested: item.vacuumBagSealTested,
      airlineBaggageSafe: item.airlineBaggageSafe,
      status: item.status
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nriCustomer.trim()) return;
    const newItem: NriPickleBox = {
      id: `nri-p-${Date.now()}`,
      ...formData
    };
    setExportBoxes([newItem, ...exportBoxes]);
    setShowAddModal(false);
    onNotify?.(`NRI Consignment "${newItem.exportInvoiceNo}" booked for ${newItem.nriCustomer}!`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !formData.nriCustomer.trim()) return;
    setExportBoxes(exportBoxes.map(b => b.id === editingItem.id ? {
      ...b,
      ...formData
    } : b));
    setEditingItem(null);
    onNotify?.(`Consignment "${formData.exportInvoiceNo}" updated successfully!`);
  };

  const handleDelete = () => {
    if (!deleteItemId) return;
    const item = exportBoxes.find(b => b.id === deleteItemId);
    setExportBoxes(exportBoxes.filter(b => b.id !== deleteItemId));
    setDeleteItemId(null);
    onNotify?.(`Consignment "${item?.exportInvoiceNo || deleteItemId}" removed.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-[#5B21B6] rounded-xl">
            <Plane className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">NRI International Courier & Customs Packing</h2>
            <p className="text-sm text-gray-500">Multi-layer vacuum pouches, PET jar replacements for flight baggage, and US/UK shipping</p>
          </div>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New NRI Export</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">International Dispatches</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">{exportBoxes.length} Shipments</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">USA, UK, UAE, Canada, Australia</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">Packaging Compliance</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">100% Leakproof</div>
          <div className="text-[11px] text-gray-500 mt-0.5">Triple Vacuum Sealed Food Grade</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs">
          <div className="text-xs text-gray-500 font-medium">Export Revenue</div>
          <div className="text-2xl font-bold text-purple-950 mt-1">
            {exportBoxes.reduce((acc, b) => acc + b.invoiceAmount, 0).toLocaleString()} (Mixed Currencies)
          </div>
          <div className="text-[11px] text-purple-600 font-semibold mt-0.5">Live total across {exportBoxes.length} shipments</div>
        </div>
      </div>

      {/* Consignments Table */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-xs overflow-x-auto">
        <PaginatedTable
          defaultPageSize={5}
          filterOptions={['Delivered', 'Customs Cleared', 'In Transit']}
          filterPlaceholder="Filter NRI exports..."
          className="w-full text-left border-collapse min-w-[900px]"
        >
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
              <th className="py-3 px-4">Invoice No</th>
              <th className="py-3 px-4">NRI Customer &amp; Destination</th>
              <th className="py-3 px-4">Contents</th>
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-50 text-xs">
            {exportBoxes.map((box) => (
              <tr key={box.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                    {box.exportInvoiceNo}
                  </span>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <p className="font-bold text-gray-900">{box.nriCustomer}</p>
                  <p className="text-[11px] text-gray-500">{box.destinationCity}, {box.destinationCountry}</p>
                </td>
                <td className="py-3.5 px-4 max-w-[260px] font-medium text-gray-800">{box.jarsSelected}</td>
                <td className="py-3.5 px-4 whitespace-nowrap font-bold text-gray-900">
                  {box.currency} {box.invoiceAmount}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    box.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    box.status === 'Customs Cleared' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                    'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {box.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(box)}
                      className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition cursor-pointer"
                      title="Edit Box"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteItemId(box.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      title="Delete Box"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">New NRI Consignment</h3>
              <button onClick={() => setShowAddModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Customer Name</label>
                <input
                  type="text"
                  required
                  value={formData.nriCustomer}
                  onChange={e => setFormData({ ...formData, nriCustomer: e.target.value })}
                  placeholder="e.g. Dr. Venkat Raghuveer"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Destination Country</label>
                  <select
                    value={formData.destinationCountry}
                    onChange={e => setFormData({ ...formData, destinationCountry: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="United States (USA)">United States (USA)</option>
                    <option value="United Kingdom (UK)">United Kingdom (UK)</option>
                    <option value="United Arab Emirates (UAE)">United Arab Emirates (UAE)</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Destination City</label>
                  <input
                    type="text"
                    required
                    value={formData.destinationCity}
                    onChange={e => setFormData({ ...formData, destinationCity: e.target.value })}
                    placeholder="e.g. Dallas, Texas"
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Jars / Varieties Selected</label>
                <input
                  type="text"
                  required
                  value={formData.jarsSelected}
                  onChange={e => setFormData({ ...formData, jarsSelected: e.target.value })}
                  placeholder="e.g. 3x 500g Avakaya, 2x 500g Gongura"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Currency</label>
                  <select
                    value={formData.currency}
                    onChange={e => setFormData({ ...formData, currency: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="USD ($)">USD ($)</option>
                    <option value="GBP (£)">GBP (£)</option>
                    <option value="AED">AED</option>
                    <option value="CAD ($)">CAD ($)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Amount</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.invoiceAmount}
                    onChange={e => setFormData({ ...formData, invoiceAmount: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Status</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="In Transit / Flight">In Transit / Flight</option>
                  <option value="Customs Cleared">Customs Cleared</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Book Export Box
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">Edit NRI Consignment</h3>
              <button onClick={() => setEditingItem(null)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Customer Name</label>
                <input
                  type="text"
                  required
                  value={formData.nriCustomer}
                  onChange={e => setFormData({ ...formData, nriCustomer: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Destination Country</label>
                  <select
                    value={formData.destinationCountry}
                    onChange={e => setFormData({ ...formData, destinationCountry: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="United States (USA)">United States (USA)</option>
                    <option value="United Kingdom (UK)">United Kingdom (UK)</option>
                    <option value="United Arab Emirates (UAE)">United Arab Emirates (UAE)</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                  </select>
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
                <label className="font-bold text-gray-700">Jars / Varieties</label>
                <input
                  type="text"
                  required
                  value={formData.jarsSelected}
                  onChange={e => setFormData({ ...formData, jarsSelected: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Currency</label>
                  <select
                    value={formData.currency}
                    onChange={e => setFormData({ ...formData, currency: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="USD ($)">USD ($)</option>
                    <option value="GBP (£)">GBP (£)</option>
                    <option value="AED">AED</option>
                    <option value="CAD ($)">CAD ($)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Amount</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.invoiceAmount}
                    onChange={e => setFormData({ ...formData, invoiceAmount: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Status</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="In Transit / Flight">In Transit / Flight</option>
                  <option value="Customs Cleared">Customs Cleared</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Changes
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
            <h3 className="font-bold text-base text-gray-900">Delete Consignment</h3>
            <p className="text-gray-600">Remove consignment <span className="font-bold text-gray-900">{exportBoxes.find(b => b.id === deleteItemId)?.exportInvoiceNo}</span>?</p>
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
