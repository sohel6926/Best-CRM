import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  FileText, QrCode, CreditCard, Share2, Printer, 
  CheckCircle2, Clock, Split, Building2, DollarSign, Plus, Edit3, Trash2, X
} from 'lucide-react';

interface Folio {
  id: string;
  folioNumber: string;
  roomNumber: string;
  guestName: string;
  corporateCompany?: string;
  corporateGstin?: string;
  nightsStayed: number;
  roomTariffTotal: number;
  restaurantDiningTotal: number;
  laundryAndCabTotal: number;
  advanceDepositPaid: number;
  gstRate: number; // 12% for rooms <= 7500, 18% for > 7500
  paymentStatus: 'Pending Checkout' | 'Settled & Paid';
}

export const HotelFolioBilling: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingFolio, setEditingFolio] = useState<Folio | null>(null);
  const [deleteFolioId, setDeleteFolioId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Folio>>({
    roomNumber: 'Room 301',
    guestName: '',
    corporateCompany: '',
    corporateGstin: '',
    nightsStayed: 2,
    roomTariffTotal: 9600,
    restaurantDiningTotal: 0,
    laundryAndCabTotal: 0,
    advanceDepositPaid: 5000,
    gstRate: 12,
    paymentStatus: 'Pending Checkout'
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.guestName) return;
    const newFol: Folio = {
      id: `fol-${Date.now()}`,
      folioNumber: `FOL-2026-${Math.floor(100 + Math.random() * 900)}`,
      roomNumber: formData.roomNumber || 'Room 101',
      guestName: formData.guestName,
      corporateCompany: formData.corporateCompany || 'Individual Guest',
      corporateGstin: formData.corporateGstin || 'N/A',
      nightsStayed: Number(formData.nightsStayed) || 1,
      roomTariffTotal: Number(formData.roomTariffTotal) || 5000,
      restaurantDiningTotal: Number(formData.restaurantDiningTotal) || 0,
      laundryAndCabTotal: Number(formData.laundryAndCabTotal) || 0,
      advanceDepositPaid: Number(formData.advanceDepositPaid) || 0,
      gstRate: Number(formData.gstRate) || 12,
      paymentStatus: (formData.paymentStatus as any) || 'Pending Checkout'
    };
    setFolios([newFol, ...folios]);
    setSelectedFolio(newFol);
    setShowAddModal(false);
    onNotify?.("Guest master folio created successfully!");
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFolio) return;
    setFolios(prev => prev.map(f => f.id === editingFolio.id ? editingFolio : f));
    if (selectedFolio.id === editingFolio.id) setSelectedFolio(editingFolio);
    setEditingFolio(null);
    onNotify?.("Folio details updated!");
  };

  const handleDelete = () => {
    if (!deleteFolioId) return;
    setFolios(prev => prev.filter(f => f.id !== deleteFolioId));
    setDeleteFolioId(null);
    onNotify?.("Folio deleted!");
  };

  const [folios, setFolios] = useSyncedCrmState<Folio>('hotel-crm', 'folio-billing', [
    {
      id: 'fol-101',
      folioNumber: 'FOL-2026-101',
      roomNumber: 'Suite 101',
      guestName: 'Dr. Vikramaditya Varma',
      corporateCompany: 'AIIMS Healthcare Pvt Ltd',
      corporateGstin: '36AAACA1234F1Z5',
      nightsStayed: 4,
      roomTariffTotal: 22000,
      restaurantDiningTotal: 3450,
      laundryAndCabTotal: 1800,
      advanceDepositPaid: 10000,
      gstRate: 12,
      paymentStatus: 'Pending Checkout'
    },
    {
      id: 'fol-201',
      folioNumber: 'FOL-2026-201',
      roomNumber: 'Room 201',
      guestName: 'Michael Henderson',
      corporateCompany: 'Deloitte Global Consulting',
      corporateGstin: '27AABCD9982E1Z8',
      nightsStayed: 7,
      roomTariffTotal: 32200,
      restaurantDiningTotal: 4800,
      laundryAndCabTotal: 2500,
      advanceDepositPaid: 20000,
      gstRate: 12,
      paymentStatus: 'Pending Checkout'
    }
  ]);

  const [selectedFolio, setSelectedFolio] = useState<Folio>(folios[0]);

  const subtotal = selectedFolio.roomTariffTotal + selectedFolio.restaurantDiningTotal + selectedFolio.laundryAndCabTotal;
  const gstAmount = Math.round((subtotal * selectedFolio.gstRate) / 100);
  const grossPayable = subtotal + gstAmount;
  const balanceDue = grossPayable - selectedFolio.advanceDepositPaid;

  const settleCheckout = (id: string) => {
    setFolios(prev => 
      prev.map(f => f.id === id ? { ...f, paymentStatus: 'Settled & Paid' } : f)
    );
    onNotify?.("Checkout settled & GST Tax Invoice dispatched via WhatsApp & Email!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Guest Bills & Company Invoices</h2>
            <p className="text-sm text-gray-500">Combine room rent, restaurant orders, laundry and cabs into one clean bill. Split bills for company expenses.</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Guest Bill
          </button>
          <button 
            onClick={() => onNotify?.("Corporate Split Folio (Company vs Guest Extras) Generated!")}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Split className="w-4 h-4" /> Split Bill
          </button>
        </div>
      </div>

      {/* Main Billing Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: In-House Folios */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-purple-100">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                Active Guest Bills Awaiting Checkout
              </h3>
            </div>

            <div className="overflow-x-auto">
              <PaginatedTable
                defaultPageSize={5}
                filterOptions={['Pending Checkout', 'Settled & Paid']}
                filterPlaceholder="Filter guest folios..."
                className="w-full text-left border-collapse min-w-[650px]"
              >
                <thead>
                  <tr className="bg-purple-50/70 text-[10px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-purple-100">
                    <th className="py-2.5 px-3">Folio &amp; Room</th>
                    <th className="py-2.5 px-3">Guest &amp; Corporate</th>
                    <th className="py-2.5 px-3">Balance Pending</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50 text-xs">
                  {folios.map(f => (
                    <tr
                      key={f.id}
                      onClick={() => setSelectedFolio(f)}
                      className={`cursor-pointer transition ${
                        selectedFolio.id === f.id ? 'bg-purple-50/60' : 'hover:bg-purple-50/30'
                      }`}
                    >
                      <td className="py-3 px-3 whitespace-nowrap">
                        <p className="font-mono font-bold text-[#5B21B6]">{f.folioNumber}</p>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-900">
                          {f.roomNumber}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-gray-900">{f.guestName}</p>
                        <p className="text-[11px] text-gray-500">
                          {f.corporateCompany || 'Direct Guest'} {f.corporateGstin ? `(${f.corporateGstin})` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-bold text-purple-950">
                        ₹{(f.roomTariffTotal + f.restaurantDiningTotal + f.laundryAndCabTotal - f.advanceDepositPaid).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          f.paymentStatus === 'Settled & Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {f.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setEditingFolio(f); }}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                            title="Edit Folio"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setDeleteFolioId(f.id); }}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                            title="Delete Folio"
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

        {/* Right Col: Live Tax Invoice Preview & UPI QR */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-purple-100">
              <span className="text-xs font-bold uppercase text-[#5B21B6]">GST Tax Invoice (SAC 9963)</span>
              <span className="text-xs font-mono text-gray-400">{selectedFolio.folioNumber}</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Guest:</span>
                <span className="font-bold text-gray-900">{selectedFolio.guestName}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Room Charges ({selectedFolio.nightsStayed} nights):</span>
                <span className="font-semibold text-gray-900">₹{selectedFolio.roomTariffTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>In-Room Dining POS:</span>
                <span className="font-semibold text-gray-900">₹{selectedFolio.restaurantDiningTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Laundry & Airport Cab:</span>
                <span className="font-semibold text-gray-900">₹{selectedFolio.laundryAndCabTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>CGST ({selectedFolio.gstRate / 2}%):</span>
                <span>₹{Math.round(gstAmount / 2).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>SGST ({selectedFolio.gstRate / 2}%):</span>
                <span>₹{Math.round(gstAmount / 2).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Advance Paid at Check-In:</span>
                <span>- ₹{selectedFolio.advanceDepositPaid.toLocaleString()}</span>
              </div>

              <div className="pt-2 border-t border-purple-100 flex justify-between font-bold text-sm text-purple-950">
                <span>Net Balance Due:</span>
                <span className="text-lg text-[#5B21B6]">₹{balanceDue.toLocaleString()}</span>
              </div>
            </div>

            {/* UPI QR Payment Block */}
            <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 text-center space-y-2">
              <div className="w-24 h-24 mx-auto bg-white p-2 rounded-lg border border-purple-200 flex items-center justify-center">
                <QrCode className="w-20 h-20 text-[#5B21B6]" />
              </div>
              <div className="text-[11px] text-gray-600">Scan via GPay / PhonePe / Paytm / Card</div>
              <div className="text-xs font-bold text-[#5B21B6] font-mono">hotelgrand@hdfcbank</div>
            </div>

            <div className="space-y-2 pt-2">
              {selectedFolio.paymentStatus !== 'Settled & Paid' ? (
                <button 
                  onClick={() => settleCheckout(selectedFolio.id)}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm"
                >
                  Settle & Express Checkout
                </button>
              ) : (
                <div className="py-2 bg-emerald-50 text-emerald-800 text-center text-xs font-bold rounded-xl border border-emerald-200">
                  ✓ Folio Fully Settled & Key Returned
                </div>
              )}

              <button 
                onClick={() => { window.print(); onNotify?.(`Printed Corporate GST Tax Invoice for ${selectedFolio.guestName}`); }}
                className="w-full py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" /> Print GST Tax Bill
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add Folio Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Create Guest Folio</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Room Number</label>
                  <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.roomNumber} onChange={e => setFormData({ ...formData, roomNumber: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Guest Name</label>
                  <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.guestName} onChange={e => setFormData({ ...formData, guestName: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Company Name</label>
                  <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.corporateCompany} onChange={e => setFormData({ ...formData, corporateCompany: e.target.value })} placeholder="e.g. Infosys" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">GSTIN</label>
                  <input className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.corporateGstin} onChange={e => setFormData({ ...formData, corporateGstin: e.target.value })} placeholder="Company GST" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Room Tariff (₹)</label>
                  <input type="number" required className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.roomTariffTotal} onChange={e => setFormData({ ...formData, roomTariffTotal: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Advance Paid (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.advanceDepositPaid} onChange={e => setFormData({ ...formData, advanceDepositPaid: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Dining POS (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.restaurantDiningTotal || 0} onChange={e => setFormData({ ...formData, restaurantDiningTotal: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Laundry &amp; Cab (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.laundryAndCabTotal || 0} onChange={e => setFormData({ ...formData, laundryAndCabTotal: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Nights Stayed</label>
                  <input type="number" min="1" className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.nightsStayed || 1} onChange={e => setFormData({ ...formData, nightsStayed: Number(e.target.value) || 1 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">GST Rate (%)</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={formData.gstRate || 12} onChange={e => setFormData({ ...formData, gstRate: Number(e.target.value) })}>
                    <option value={12}>12% GST</option>
                    <option value={18}>18% GST</option>
                    <option value={0}>0% GST</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Create Folio</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Folio Modal */}
      {editingFolio && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-gray-900">Edit Guest Folio</h3>
              <button onClick={() => setEditingFolio(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Room Number</label>
                  <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingFolio.roomNumber} onChange={e => setEditingFolio({ ...editingFolio, roomNumber: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Guest Name</label>
                  <input required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingFolio.guestName} onChange={e => setEditingFolio({ ...editingFolio, guestName: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Room Tariff (₹)</label>
                  <input type="number" required className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingFolio.roomTariffTotal} onChange={e => setEditingFolio({ ...editingFolio, roomTariffTotal: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Dining Total (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingFolio.restaurantDiningTotal} onChange={e => setEditingFolio({ ...editingFolio, restaurantDiningTotal: Number(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-700">Advance Paid (₹)</label>
                  <input type="number" className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingFolio.advanceDepositPaid} onChange={e => setEditingFolio({ ...editingFolio, advanceDepositPaid: Number(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700">Status</label>
                  <select className="w-full mt-1 border rounded-lg p-2 text-xs" value={editingFolio.paymentStatus} onChange={e => setEditingFolio({ ...editingFolio, paymentStatus: e.target.value as any })}>
                    <option value="Pending Checkout">Pending Checkout</option>
                    <option value="Settled & Paid">Settled & Paid</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingFolio(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded-xl text-xs font-bold">Update Folio</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteFolioId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Delete Guest Folio?</h3>
            <p className="text-xs text-gray-500 mt-1">This billing folio will be permanently deleted.</p>
            <div className="flex justify-center gap-3 mt-5">
              <button onClick={() => setDeleteFolioId(null)} className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};