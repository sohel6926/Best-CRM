import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  CreditCard, Send, QrCode, CheckCircle, Clock, 
  AlertCircle, DollarSign, Share2, Printer, Download, Sparkles,
  Plus, Edit3, Trash2, X, Save
} from 'lucide-react';

interface RentInvoice {
  id: string;
  invoiceNumber: string;
  residentName: string;
  roomBed: string;
  billingMonth: string;
  baseRent: number;
  messCharges: number;
  electricityUnitsCost: number;
  wifiAndAmenities: number;
  lateFee: number;
  totalPayable: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  dueDate: string;
}

export const HostelBilling: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [invoices, setInvoices] = useSyncedCrmState<RentInvoice>('hostel-crm', 'billing', [
    {
      id: 'inv-1',
      invoiceNumber: 'HST-2026-11-01',
      residentName: 'Rohan Sharma',
      roomBed: 'Room 101 - Bed A',
      billingMonth: 'November 2026',
      baseRent: 8500,
      messCharges: 3000,
      electricityUnitsCost: 650,
      wifiAndAmenities: 350,
      lateFee: 0,
      totalPayable: 12500,
      status: 'Paid',
      dueDate: '05 Nov 2026'
    },
    {
      id: 'inv-2',
      invoiceNumber: 'HST-2026-11-02',
      residentName: 'Aditya Varma',
      roomBed: 'Room 101 - Bed B',
      billingMonth: 'November 2026',
      baseRent: 8500,
      messCharges: 3000,
      electricityUnitsCost: 650,
      wifiAndAmenities: 350,
      lateFee: 0,
      totalPayable: 12500,
      status: 'Paid',
      dueDate: '05 Nov 2026'
    },
    {
      id: 'inv-3',
      invoiceNumber: 'HST-2026-11-03',
      residentName: 'Sneha Patel',
      roomBed: 'Room 202 - Bed A',
      billingMonth: 'November 2026',
      baseRent: 6500,
      messCharges: 2500,
      electricityUnitsCost: 400,
      wifiAndAmenities: 300,
      lateFee: 150,
      totalPayable: 9850,
      status: 'Pending',
      dueDate: '05 Nov 2026'
    },
    {
      id: 'inv-4',
      invoiceNumber: 'HST-2026-11-04',
      residentName: 'Karthik Raja',
      roomBed: 'Room 102 - Bed A',
      billingMonth: 'November 2026',
      baseRent: 6000,
      messCharges: 2500,
      electricityUnitsCost: 380,
      wifiAndAmenities: 300,
      lateFee: 300,
      totalPayable: 9480,
      status: 'Overdue',
      dueDate: '05 Nov 2026'
    }
  ]);

  const [selectedInvoice, setSelectedInvoice] = useState<RentInvoice>(invoices[2]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<RentInvoice | null>(null);
  const [deleteInvoiceId, setDeleteInvoiceId] = useState<string | null>(null);

  const [newInvoice, setNewInvoice] = useState({
    residentName: '',
    roomBed: 'Room 101 - Bed A',
    billingMonth: 'December 2026',
    baseRent: 8500,
    messCharges: 3000,
    electricityUnitsCost: 500,
    wifiAndAmenities: 350,
    lateFee: 0,
    status: 'Pending' as RentInvoice['status'],
    dueDate: '05 Dec 2026',
  });

  const handleAddInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvoice.residentName.trim()) return;

    const total = Number(newInvoice.baseRent) + Number(newInvoice.messCharges) + Number(newInvoice.electricityUnitsCost) + Number(newInvoice.wifiAndAmenities) + Number(newInvoice.lateFee);

    const created: RentInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `HST-2026-12-0${invoices.length + 1}`,
      residentName: newInvoice.residentName,
      roomBed: newInvoice.roomBed || 'Room 101 - Bed A',
      billingMonth: newInvoice.billingMonth,
      baseRent: Number(newInvoice.baseRent) || 8000,
      messCharges: Number(newInvoice.messCharges) || 3000,
      electricityUnitsCost: Number(newInvoice.electricityUnitsCost) || 500,
      wifiAndAmenities: Number(newInvoice.wifiAndAmenities) || 350,
      lateFee: Number(newInvoice.lateFee) || 0,
      totalPayable: total,
      status: newInvoice.status,
      dueDate: newInvoice.dueDate,
    };

    setInvoices(prev => [created, ...prev]);
    setSelectedInvoice(created);
    setShowAddModal(false);
    setNewInvoice({
      residentName: '',
      roomBed: 'Room 101 - Bed A',
      billingMonth: 'December 2026',
      baseRent: 8500,
      messCharges: 3000,
      electricityUnitsCost: 500,
      wifiAndAmenities: 350,
      lateFee: 0,
      status: 'Pending',
      dueDate: '05 Dec 2026',
    });
    onNotify?.(`Rent bill generated for ${created.residentName} (₹${created.totalPayable})!`);
  };

  const handleUpdateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInvoice) return;

    const total = Number(editingInvoice.baseRent) + Number(editingInvoice.messCharges) + Number(editingInvoice.electricityUnitsCost) + Number(editingInvoice.wifiAndAmenities) + Number(editingInvoice.lateFee);
    const updated = { ...editingInvoice, totalPayable: total };

    setInvoices(prev => prev.map(inv => inv.id === updated.id ? updated : inv));
    if (selectedInvoice.id === updated.id) {
      setSelectedInvoice(updated);
    }
    setEditingInvoice(null);
    onNotify?.(`Invoice ${updated.invoiceNumber} updated!`);
  };

  const handleDeleteInvoice = (id: string) => {
    const inv = invoices.find(i => i.id === id);
    setInvoices(prev => {
      const rest = prev.filter(i => i.id !== id);
      if (selectedInvoice.id === id && rest.length > 0) {
        setSelectedInvoice(rest[0]);
      }
      return rest;
    });
    setDeleteInvoiceId(null);
    onNotify?.(`Invoice ${inv?.invoiceNumber || id} removed.`);
  };

  const markPaid = (id: string) => {
    setInvoices(prev => 
      prev.map(inv => inv.id === id ? { ...inv, status: 'Paid' } : inv)
    );
    onNotify?.("Rent marked as paid & receipt issued");
  };

  const totalCollected = invoices.filter(i => i.status === 'Paid').reduce((acc, c) => acc + c.totalPayable, 0);
  const totalPending = invoices.filter(i => i.status !== 'Paid').reduce((acc, c) => acc + c.totalPayable, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Monthly Rent & Bill Collection</h2>
            <p className="text-sm text-gray-500">Generate monthly rent bills (Room, Food, Electricity & WiFi) with easy UPI QR codes</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-purple-950 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Issue Rent Bill
          </button>
          <button 
            type="button"
            onClick={() => onNotify?.("Generating November Month Batch Rent Invoices for all 120 residents...")}
            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold shadow-sm"
          >
            + Batch Rent
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Rent Collected This Month</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">₹{totalCollected.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">Direct Bank UPI transfers</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Pending Dues & Late Fees</div>
          <div className="text-2xl font-bold text-amber-700 mt-1">₹{totalPending.toLocaleString()}</div>
          <div className="text-[11px] text-amber-600 mt-0.5 font-medium">Automatic reminders sent</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm">
          <div className="text-xs text-gray-500 font-medium">Automated Late Fee Rule</div>
          <div className="text-2xl font-bold text-purple-900 mt-1">₹100 / day</div>
          <div className="text-[11px] text-purple-600 mt-0.5">Applied post 5th of every month</div>
        </div>
      </div>

      {/* Main Billing Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Invoices List */}
        <div className="lg:col-span-2 space-y-3">
          <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-purple-100">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Resident Rent Invoices</h3>
            </div>
            <div className="overflow-x-auto">
              <PaginatedTable
                defaultPageSize={5}
                filterOptions={['Paid', 'Pending', 'Overdue']}
                filterPlaceholder="Filter resident invoices..."
                className="w-full text-left border-collapse min-w-[650px]"
              >
                <thead>
                  <tr className="bg-purple-50/70 text-[10px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
                    <th className="py-2.5 px-3">Invoice</th>
                    <th className="py-2.5 px-3">Resident &amp; Room</th>
                    <th className="py-2.5 px-3">Month &amp; Due</th>
                    <th className="py-2.5 px-3">Total Payable</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50 text-xs">
                  {invoices.map(inv => (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedInvoice(inv)}
                      className={`cursor-pointer transition ${
                        selectedInvoice.id === inv.id ? 'bg-purple-50/60' : 'hover:bg-purple-50/30'
                      }`}
                    >
                      <td className="py-3 px-3 font-mono font-bold text-purple-900 whitespace-nowrap">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-gray-900">{inv.residentName}</p>
                        <p className="text-[11px] text-gray-500">{inv.roomBed}</p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <p className="font-semibold text-gray-800">{inv.billingMonth}</p>
                        <p className="text-[11px] text-gray-500">Due: {inv.dueDate}</p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-bold text-purple-950">
                        ₹{inv.totalPayable.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                          inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' :
                          inv.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingInvoice(inv);
                            }}
                            className="p-1.5 border border-purple-200 bg-white hover:bg-purple-100 rounded-lg text-[#5B21B6] cursor-pointer"
                            title="Edit Bill"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteInvoiceId(inv.id);
                            }}
                            className="p-1.5 border border-red-200 bg-white hover:bg-red-100 rounded-lg text-red-600 cursor-pointer"
                            title="Delete Bill"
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
        </div>

        {/* Right Col: Bill & UPI Preview */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-purple-100">
              <span className="text-xs font-bold uppercase text-purple-900">Hostel Rent Receipt</span>
              <span className="text-xs font-mono text-gray-400">{selectedInvoice.invoiceNumber}</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Resident:</span>
                <span className="font-bold text-gray-900">{selectedInvoice.residentName}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Room / Bed:</span>
                <span className="font-semibold text-gray-900">{selectedInvoice.roomBed}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Room Base Rent:</span>
                <span className="font-semibold text-gray-900">₹{selectedInvoice.baseRent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Mess (3 Meals + Milk):</span>
                <span className="font-semibold text-gray-900">₹{selectedInvoice.messCharges.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Electricity Sub-Meter:</span>
                <span className="font-semibold text-gray-900">₹{selectedInvoice.electricityUnitsCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>High-Speed Wi-Fi & Water:</span>
                <span className="font-semibold text-gray-900">₹{selectedInvoice.wifiAndAmenities.toLocaleString()}</span>
              </div>
              {selectedInvoice.lateFee > 0 && (
                <div className="flex justify-between text-red-600 font-semibold">
                  <span>Late Fee Penalty:</span>
                  <span>+ ₹{selectedInvoice.lateFee}</span>
                </div>
              )}
              <div className="pt-2 border-t border-purple-100 flex justify-between font-bold text-sm text-purple-950">
                <span>Total Amount:</span>
                <span>₹{selectedInvoice.totalPayable.toLocaleString()}</span>
              </div>
            </div>

            {/* UPI QR Payment */}
            <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 text-center space-y-2">
              <div className="w-24 h-24 mx-auto bg-white p-2 rounded-lg border border-purple-200 flex items-center justify-center">
                <QrCode className="w-20 h-20 text-purple-900" />
              </div>
              <div className="text-[11px] text-gray-600">Scan via GPay / PhonePe / Paytm</div>
              <div className="text-xs font-bold text-purple-900 font-mono">royalhostel@icici</div>
            </div>

            <div className="space-y-2 pt-2">
              {selectedInvoice.status !== 'Paid' ? (
                <button 
                  onClick={() => markPaid(selectedInvoice.id)}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm"
                >
                  Mark Rent as Received
                </button>
              ) : (
                <div className="py-2 bg-emerald-50 text-emerald-800 text-center text-xs font-bold rounded-xl border border-emerald-200">
                  ✓ Rent Paid & Verified
                </div>
              )}

              <button 
                onClick={() => onNotify?.(`WhatsApp rent receipt & HRA invoice sent to ${selectedInvoice.residentName}`)}
                className="w-full py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Share2 className="w-3.5 h-3.5" /> Send WhatsApp Rent Bill
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add Rent Invoice Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddInvoice} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Generate Rent Bill</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Resident Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rohan Sharma"
                    value={newInvoice.residentName}
                    onChange={e => setNewInvoice({ ...newInvoice, residentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Room & Bed</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Room 101 - Bed A"
                    value={newInvoice.roomBed}
                    onChange={e => setNewInvoice({ ...newInvoice, roomBed: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Billing Month</label>
                  <input
                    type="text"
                    required
                    placeholder="December 2026"
                    value={newInvoice.billingMonth}
                    onChange={e => setNewInvoice({ ...newInvoice, billingMonth: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Due Date</label>
                  <input
                    type="text"
                    placeholder="05 Dec 2026"
                    value={newInvoice.dueDate}
                    onChange={e => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Base Rent (₹)</label>
                  <input
                    type="number"
                    value={newInvoice.baseRent}
                    onChange={e => setNewInvoice({ ...newInvoice, baseRent: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Mess Food (₹)</label>
                  <input
                    type="number"
                    value={newInvoice.messCharges}
                    onChange={e => setNewInvoice({ ...newInvoice, messCharges: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Power Meter (₹)</label>
                  <input
                    type="number"
                    value={newInvoice.electricityUnitsCost}
                    onChange={e => setNewInvoice({ ...newInvoice, electricityUnitsCost: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">WiFi & Water (₹)</label>
                  <input
                    type="number"
                    value={newInvoice.wifiAndAmenities}
                    onChange={e => setNewInvoice({ ...newInvoice, wifiAndAmenities: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={newInvoice.status}
                    onChange={e => setNewInvoice({ ...newInvoice, status: e.target.value as RentInvoice['status'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-500 text-purple-950 rounded-xl text-xs font-bold hover:bg-amber-400"
              >
                Issue Bill
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Rent Invoice Modal */}
      {editingInvoice && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdateInvoice} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Rent Invoice ({editingInvoice.invoiceNumber})</h3>
              <button
                type="button"
                onClick={() => setEditingInvoice(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Resident Name</label>
                  <input
                    type="text"
                    required
                    value={editingInvoice.residentName}
                    onChange={e => setEditingInvoice({ ...editingInvoice, residentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Room & Bed</label>
                  <input
                    type="text"
                    required
                    value={editingInvoice.roomBed}
                    onChange={e => setEditingInvoice({ ...editingInvoice, roomBed: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Base Rent (₹)</label>
                  <input
                    type="number"
                    value={editingInvoice.baseRent}
                    onChange={e => setEditingInvoice({ ...editingInvoice, baseRent: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Mess Food (₹)</label>
                  <input
                    type="number"
                    value={editingInvoice.messCharges}
                    onChange={e => setEditingInvoice({ ...editingInvoice, messCharges: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Power Meter (₹)</label>
                  <input
                    type="number"
                    value={editingInvoice.electricityUnitsCost}
                    onChange={e => setEditingInvoice({ ...editingInvoice, electricityUnitsCost: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">WiFi & Water (₹)</label>
                  <input
                    type="number"
                    value={editingInvoice.wifiAndAmenities}
                    onChange={e => setEditingInvoice({ ...editingInvoice, wifiAndAmenities: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Late Fee (₹)</label>
                  <input
                    type="number"
                    value={editingInvoice.lateFee}
                    onChange={e => setEditingInvoice({ ...editingInvoice, lateFee: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-red-600"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingInvoice.status}
                    onChange={e => setEditingInvoice({ ...editingInvoice, status: e.target.value as RentInvoice['status'] })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-gray-200"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingInvoice(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Invoice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteInvoiceId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Delete Rent Bill?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this invoice? The ledger totals and pending dues will be recalculated.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteInvoiceId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteInvoice(deleteInvoiceId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
