import React, { useState } from 'react';
import {
  Package,
  Search,
  Plus,
  Edit3,
  Archive,
  MapPin,
  ArrowRightLeft,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useRbac } from '../../context/RbacContext';
import { PaginatedTable } from '../../components/PaginatedTable';

interface MasterItem {
  id: string;
  name: string;
  aliases: string[];
  folder:
    | 'Kirana'
    | 'Vegetables'
    | 'Fruits'
    | 'Non-Veg'
    | 'Dairy'
    | 'Spices'
    | 'Gas'
    | 'Water'
    | 'Disposables';
  baseUom: string;
  packUom: string;
  conversionFactor: number;
  location: string; // Store > Zone > Rack > Shelf > Bin
  currentStock: number;
  batchNo: string;
  expiryDate: string;
  quarantined: boolean;
  lastPrice: number;
  archived?: boolean;
}

interface StockMovement {
  id: string;
  itemId: string;
  itemName: string;
  type:
    | 'Opening Stock'
    | 'GRN Receipt'
    | 'Event Issue'
    | 'Event Return'
    | 'Store Transfer'
    | 'Physical Variance'
    | 'Quarantine Lock'
    | 'Wastage';
  qty: number;
  wasteReason?: string;
  reference: string;
  date: string;
  by: string;
}

const PURCHASE_FOLDERS = [
  'ALL',
  'Kirana',
  'Vegetables',
  'Fruits',
  'Non-Veg',
  'Dairy',
  'Spices',
  'Gas',
  'Water',
  'Disposables',
] as const;

const WASTE_REASONS_14 = [
  'Overcooked / Burnt',
  'Expired Batch',
  'Spillage in Transit',
  'Cold Storage Failure',
  'Pest / Contamination',
  'Guest Count Drop',
  'Rain / Weather Spoilage',
  'Improper Handling',
  'Vendor Quality Reject',
  'Prep Trim Loss',
  'Plate Leftover',
  'Power Outage',
  'Packaging Tear',
  'Sample / Tasting',
];

export function AdminItemMaster() {
  const { maskAmount } = useRbac();
  const [activeTab, setActiveTab] = useState<'items' | 'movements' | 'locations'>('items');
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState<string>('ALL');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const [items, setItems] = useState<MasterItem[]>([
    {
      id: 'ITM-0001',
      name: 'Kandi Pappu (Toor Dal)',
      aliases: ['Kandi', 'Toor Dal', 'Arhar Dal'],
      folder: 'Kirana',
      baseUom: 'kg',
      packUom: 'Bag',
      conversionFactor: 25,
      location: 'Main Store > Zone A > Rack 2 > Shelf 1 > Bin B4',
      currentStock: 175,
      batchNo: 'BCH-2603-A',
      expiryDate: '2026-09-30',
      quarantined: false,
      lastPrice: 142,
    },
    {
      id: 'ITM-0002',
      name: 'Sonamasuri Aged Rice',
      aliases: ['Sona Rice', 'Biyyam', 'Steamed Rice'],
      folder: 'Kirana',
      baseUom: 'kg',
      packUom: 'Bag',
      conversionFactor: 25,
      location: 'Main Store > Zone A > Rack 1 > Shelf 1 > Bin A1',
      currentStock: 650,
      batchNo: 'BCH-2602-R',
      expiryDate: '2026-12-15',
      quarantined: false,
      lastPrice: 58,
    },
    {
      id: 'ITM-0003',
      name: 'Fresh Farm Paneer',
      aliases: ['Paneer', 'Cottage Cheese'],
      folder: 'Dairy',
      baseUom: 'kg',
      packUom: 'Crate',
      conversionFactor: 10,
      location: 'Cold Room > Zone C > Rack 1 > Shelf 2 > Bin C2',
      currentStock: 18,
      batchNo: 'BCH-2601-OLD',
      expiryDate: '2026-02-20',
      quarantined: true,
      lastPrice: 360,
    },
    {
      id: 'ITM-0004',
      name: 'Guntur Sannam Chilli Powder',
      aliases: ['Mirchi', 'Karam', 'Red Chilli'],
      folder: 'Spices',
      baseUom: 'kg',
      packUom: 'Sack',
      conversionFactor: 20,
      location: 'Spice Vault > Zone B > Rack 4 > Shelf 2 > Bin S1',
      currentStock: 120,
      batchNo: 'BCH-2603-S',
      expiryDate: '2027-01-10',
      quarantined: false,
      lastPrice: 280,
    },
    {
      id: 'ITM-0005',
      name: 'Commercial LPG Cylinder',
      aliases: ['Gas', '19kg Cylinder'],
      folder: 'Gas',
      baseUom: 'unit',
      packUom: 'Cylinder',
      conversionFactor: 1,
      location: 'Gas Yard > Zone G > Rack 1 > Shelf 1 > Bin G1',
      currentStock: 24,
      batchNo: 'LPG-09',
      expiryDate: '2027-06-01',
      quarantined: false,
      lastPrice: 1890,
    },
  ]);

  const [movements, setMovements] = useState<StockMovement[]>([
    {
      id: 'MOV-101',
      itemId: 'ITM-0001',
      itemName: 'Kandi Pappu (Toor Dal)',
      type: 'GRN Receipt',
      qty: 50,
      reference: 'GRN-2026-041',
      date: '2026-03-01',
      by: 'Receiver (GRN)',
    },
    {
      id: 'MOV-102',
      itemId: 'ITM-0003',
      itemName: 'Fresh Farm Paneer',
      type: 'Quarantine Lock',
      qty: -18,
      wasteReason: 'Expired Batch',
      reference: 'FEFO-AUTO-LOCK',
      date: '2026-03-01',
      by: 'Storekeeper',
    },
  ]);

  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterItem | null>(null);
  const [showMoveModal, setShowMoveModal] = useState(false);

  const [itemForm, setItemForm] = useState<Omit<MasterItem, 'id'>>({
    name: '',
    aliases: [],
    folder: 'Kirana',
    baseUom: 'kg',
    packUom: 'Bag',
    conversionFactor: 25,
    location: 'Main Store > Zone A > Rack 1 > Shelf 1 > Bin A2',
    currentStock: 0,
    batchNo: 'BCH-2603-NEW',
    expiryDate: '2026-12-31',
    quarantined: false,
    lastPrice: 100,
  });

  const [aliasInput, setAliasInput] = useState('');

  const [moveForm, setMoveForm] = useState<{
    itemId: string;
    type: StockMovement['type'];
    qty: number;
    wasteReason: string;
    reference: string;
  }>({
    itemId: 'ITM-0001',
    type: 'Event Issue',
    qty: 10,
    wasteReason: WASTE_REASONS_14[0],
    reference: 'EVT-0014',
  });

  const filteredItems = items.filter((item) => {
    if (item.archived) return false;
    const matchFolder = folder === 'ALL' || item.folder === folder;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.aliases.some((a) => a.toLowerCase().includes(q));
    return matchFolder && matchSearch;
  });

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.name.trim()) return;
    const aliases = aliasInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingItem) {
      setItems(
        items.map((it) =>
          it.id === editingItem.id ? { ...editingItem, ...itemForm, aliases } : it
        )
      );
      notify(`Updated ${itemForm.name} (UOM & location saved)`);
    } else {
      const nextId = `ITM-${String(items.length + 1).padStart(4, '0')}`;
      setItems([{ id: nextId, ...itemForm, aliases }, ...items]);
      notify(`Added ${itemForm.name} (${nextId})`);
    }
    setShowItemModal(false);
    setEditingItem(null);
  };

  const handleRecordMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const target = items.find((i) => i.id === moveForm.itemId);
    if (!target) return;

    const isIssue =
      moveForm.type === 'Event Issue' ||
      moveForm.type === 'Wastage' ||
      moveForm.type === 'Quarantine Lock' ||
      moveForm.type === 'Store Transfer';

    if (target.quarantined && moveForm.type === 'Event Issue') {
      notify('BLOCKED: Quarantined / expired stock cannot be issued!');
      return;
    }

    const delta = isIssue ? -Math.abs(moveForm.qty) : Math.abs(moveForm.qty);
    setItems(
      items.map((it) =>
        it.id === target.id
          ? {
              ...it,
              currentStock: Math.max(0, it.currentStock + delta),
              quarantined: moveForm.type === 'Quarantine Lock' ? true : it.quarantined,
            }
          : it
      )
    );

    setMovements([
      {
        id: `MOV-${Math.floor(100 + Math.random() * 900)}`,
        itemId: target.id,
        itemName: target.name,
        type: moveForm.type,
        qty: delta,
        wasteReason: moveForm.type === 'Wastage' ? moveForm.wasteReason : undefined,
        reference: moveForm.reference,
        date: new Date().toISOString().slice(0, 10),
        by: 'Storekeeper',
      },
      ...movements,
    ]);
    setShowMoveModal(false);
    notify(`Stock movement recorded (${moveForm.type}: ${delta} ${target.baseUom})`);
  };

  const quarantinedCount = items.filter((i) => i.quarantined && !i.archived).length;
  const wasteMovements = movements.filter((m) => m.type === 'Wastage');

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#1E1B4B] px-4 py-2.5 text-xs font-bold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">
            Point 1, 9 & 10 — Item Master & Movement-Only Stock
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-[#1E1B4B]">
            Item Master, UOM & Stock Control
          </h1>
          <p className="text-xs text-[#64748B]">
            One ID with aliases, UOM conversion, Store → Zone → Rack → Shelf → Bin locations, FEFO & quarantine locks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['items', 'movements', 'locations'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize cursor-pointer transition ${
                activeTab === tab
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-[#FAF8FF] text-gray-600 hover:bg-[#EDE9FE]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts */}
      {quarantinedCount > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
          <div className="flex items-center gap-2 font-bold">
            <ShieldAlert className="h-4 w-4 text-rose-600" />
            <span>
              {quarantinedCount} item batch(es) are Quarantined / Expired — FEFO lock prevents issuing them to any event.
            </span>
          </div>
        </div>
      )}

      {/* Items Tab */}
      {activeTab === 'items' && (
        <div className="rounded-2xl border border-[#EDE9FE] bg-white shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#EDE9FE] flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-[#FAF8FF]/60">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[230px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder='Sticky search: e.g. "Kandi"...'
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#EDE9FE] bg-white"
                />
              </div>

              <select
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-[#EDE9FE] bg-white font-semibold"
              >
                {PURCHASE_FOLDERS.map((f) => (
                  <option key={f} value={f}>
                    Folder: {f}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowMoveModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#7C3AED] px-3 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#FAF8FF] cursor-pointer"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" />
                <span>Post Movement</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setAliasInput('');
                  setItemForm({
                    name: '',
                    aliases: [],
                    folder: 'Kirana',
                    baseUom: 'kg',
                    packUom: 'Bag',
                    conversionFactor: 25,
                    location: 'Main Store > Zone A > Rack 1 > Shelf 1 > Bin A2',
                    currentStock: 0,
                    batchNo: 'BCH-2603-NEW',
                    expiryDate: '2026-12-31',
                    quarantined: false,
                    lastPrice: 100,
                  });
                  setShowItemModal(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Item</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <PaginatedTable className="w-full text-left text-xs">
              <thead className="bg-[#FAF8FF] border-b border-[#EDE9FE] text-[10px] font-bold uppercase text-gray-600">
                <tr>
                  <th className="p-3.5">Code & Item</th>
                  <th className="p-3.5">Folder</th>
                  <th className="p-3.5">UOM Conversion</th>
                  <th className="p-3.5">Bin Location</th>
                  <th className="p-3.5 text-right">Stock (Movement-Only)</th>
                  <th className="p-3.5 text-right">Last Rate</th>
                  <th className="p-3.5 text-center">FEFO Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE9FE]">
                {filteredItems.map((it) => (
                  <tr key={it.id} className="hover:bg-[#FAF8FF]/60">
                    <td className="p-3.5">
                      <span className="font-mono text-[10px] font-bold text-[#5B21B6]">{it.id}</span>
                      <div className="font-bold text-[#1E1B4B]">{it.name}</div>
                      <div className="text-[10px] text-gray-400">
                        Aliases: {it.aliases.join(', ') || '—'}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span className="rounded-md bg-[#EDE9FE] px-2 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                        {it.folder}
                      </span>
                    </td>
                    <td className="p-3.5 font-semibold text-gray-700">
                      1 {it.packUom} = {it.conversionFactor} {it.baseUom}
                    </td>
                    <td className="p-3.5 text-[11px] text-gray-600 max-w-[210px]">{it.location}</td>
                    <td className="p-3.5 text-right font-black text-[#1E1B4B]">
                      {it.currentStock} {it.baseUom}
                    </td>
                    <td className="p-3.5 text-right font-bold text-gray-700">
                      {maskAmount(it.lastPrice)}/{it.baseUom}
                    </td>
                    <td className="p-3.5 text-center">
                      {it.quarantined ? (
                        <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-800">
                          Quarantined
                        </span>
                      ) : (
                        <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                          Exp: {it.expiryDate}
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(it);
                            setAliasInput(it.aliases.join(', '));
                            setItemForm(it);
                            setShowItemModal(true);
                          }}
                          className="p-1.5 text-gray-400 hover:text-purple-600 rounded-lg"
                          title="Edit Item"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setItems(items.map((x) => (x.id === it.id ? { ...x, archived: true } : x)));
                            notify(`Archived ${it.name} (no hard delete)`);
                          }}
                          className="p-1.5 text-gray-400 hover:text-amber-600 rounded-lg"
                          title="Archive Item"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </PaginatedTable>
          </div>
        </div>
      )}

      {/* Movements Tab */}
      {activeTab === 'movements' && (
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#1E1B4B]">Immutable Stock Movement Ledger</h2>
              <p className="text-[11px] text-gray-500">
                Direct stock editing is disabled. All changes happen via movement entries ({wasteMovements.length} wastage logs).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowMoveModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Record Movement</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <PaginatedTable className="w-full text-left text-xs">
              <thead className="bg-[#FAF8FF] border-b border-[#EDE9FE] text-[10px] font-bold uppercase text-gray-600">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Item</th>
                  <th className="p-3">Movement Type</th>
                  <th className="p-3 text-right">Qty</th>
                  <th className="p-3">Reference / Reason</th>
                  <th className="p-3">By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE9FE]">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="p-3 font-mono font-bold text-[#5B21B6]">{m.id}</td>
                    <td className="p-3 font-bold text-[#1E1B4B]">{m.itemName}</td>
                    <td className="p-3">
                      <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-800">
                        {m.type}
                      </span>
                    </td>
                    <td className={`p-3 text-right font-black ${m.qty >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {m.qty >= 0 ? `+${m.qty}` : m.qty}
                    </td>
                    <td className="p-3 text-gray-600">
                      {m.reference} {m.wasteReason ? `• ${m.wasteReason}` : ''}
                    </td>
                    <td className="p-3 text-gray-500">{m.by}</td>
                  </tr>
                ))}
              </tbody>
            </PaginatedTable>
          </div>
        </div>
      )}

      {/* Locations Tab */}
      {activeTab === 'locations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.filter((i) => !i.archived).map((it) => (
            <div key={it.id} className="rounded-2xl border border-[#EDE9FE] bg-white p-4 shadow-xs space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#5B21B6]">
                <MapPin className="h-4 w-4" />
                <span>{it.id}</span>
              </div>
              <h3 className="font-bold text-sm text-[#1E1B4B]">{it.name}</h3>
              <p className="text-xs text-gray-600 bg-[#FAF8FF] p-2.5 rounded-xl border border-[#EDE9FE]">
                {it.location}
              </p>
              <div className="flex justify-between text-[11px] text-gray-500 pt-1">
                <span>Batch: {it.batchNo}</span>
                <span className="font-bold text-[#1E1B4B]">{it.currentStock} {it.baseUom}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Item Modal */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-[#1E1B4B]">
                {editingItem ? 'Edit Master Item' : 'New Master Item'}
              </h3>
              <button onClick={() => setShowItemModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveItem} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Item Name *</label>
                <input
                  type="text"
                  required
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Aliases (comma-separated)</label>
                <input
                  type="text"
                  value={aliasInput}
                  onChange={(e) => setAliasInput(e.target.value)}
                  placeholder="e.g. Kandi, Toor Dal"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-gray-700">Folder</label>
                  <select
                    value={itemForm.folder}
                    onChange={(e) => setItemForm({ ...itemForm, folder: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    {PURCHASE_FOLDERS.filter((f) => f !== 'ALL').map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Pack UOM</label>
                  <input
                    type="text"
                    value={itemForm.packUom}
                    onChange={(e) => setItemForm({ ...itemForm, packUom: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">1 Pack = Qty ({itemForm.baseUom})</label>
                  <input
                    type="number"
                    value={itemForm.conversionFactor}
                    onChange={(e) => setItemForm({ ...itemForm, conversionFactor: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Store → Zone → Rack → Shelf → Bin</label>
                <input
                  type="text"
                  value={itemForm.location}
                  onChange={(e) => setItemForm({ ...itemForm, location: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={() => setShowItemModal(false)} className="px-4 py-2 border rounded-xl font-bold text-gray-600">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold">
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Post Stock Movement Modal */}
      {showMoveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-[#1E1B4B]">Post Stock Movement</h3>
              <button onClick={() => setShowMoveModal(false)}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleRecordMovement} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Item</label>
                <select
                  value={moveForm.itemId}
                  onChange={(e) => setMoveForm({ ...moveForm, itemId: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  {items.filter((i) => !i.archived).map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.id} — {i.name} ({i.currentStock} {i.baseUom})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Movement Type</label>
                  <select
                    value={moveForm.type}
                    onChange={(e) => setMoveForm({ ...moveForm, type: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="GRN Receipt">GRN Receipt</option>
                    <option value="Event Issue">Event Issue</option>
                    <option value="Event Return">Event Return</option>
                    <option value="Store Transfer">Store Transfer</option>
                    <option value="Physical Variance">Physical Variance</option>
                    <option value="Quarantine Lock">Quarantine Lock</option>
                    <option value="Wastage">Wastage</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={moveForm.qty}
                    onChange={(e) => setMoveForm({ ...moveForm, qty: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              {moveForm.type === 'Wastage' && (
                <div>
                  <label className="font-bold text-gray-700 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    <span>Wastage Reason (14 Standard Reasons)</span>
                  </label>
                  <select
                    value={moveForm.wasteReason}
                    onChange={(e) => setMoveForm({ ...moveForm, wasteReason: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    {WASTE_REASONS_14.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="font-bold text-gray-700">Reference (Event / PO / GRN)</label>
                <input
                  type="text"
                  required
                  value={moveForm.reference}
                  onChange={(e) => setMoveForm({ ...moveForm, reference: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={() => setShowMoveModal(false)} className="px-4 py-2 border rounded-xl font-bold text-gray-600">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-[#7C3AED] text-white rounded-xl font-bold">
                  Post Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
