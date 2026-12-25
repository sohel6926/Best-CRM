import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Package, Search, Plus, Tag, Flame, ShieldCheck, 
  Layers, ShoppingBag, Edit3, CheckCircle2, Download, Trash2, X
} from 'lucide-react';

interface PodiProduct {
  id: string;
  name: string;
  spiceLevel: 'Mild' | 'Medium' | 'Fiery Hot' | 'Extra Guntur Spice';
  hsn: string;
  shelfLife: string;
  fssaiCategory: string;
  skus: {
    size: '100g' | '250g' | '500g' | '1kg' | '5kg Bulk';
    mrp: number;
    wholesaleRate: number;
    inStockUnits: number;
  }[];
}

export const KaramCatalogue: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<PodiProduct | null>(null);
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null);

  const [products, setProducts] = useSyncedCrmState<PodiProduct>('karam-podi-crm', 'catalogue', [
    {
      id: 'PODI-01',
      name: 'Nalla Karam Podi (Black Sesame & Roasted Garlic)',
      spiceLevel: 'Fiery Hot',
      hsn: '21069099',
      shelfLife: '6 Months',
      fssaiCategory: 'Proprietary Food - Spice Mix',
      skus: [
        { size: '100g', mrp: 90, wholesaleRate: 65, inStockUnits: 340 },
        { size: '250g', mrp: 210, wholesaleRate: 155, inStockUnits: 180 },
        { size: '500g', mrp: 400, wholesaleRate: 295, inStockUnits: 95 },
        { size: '1kg', mrp: 750, wholesaleRate: 560, inStockUnits: 40 }
      ]
    },
    {
      id: 'PODI-02',
      name: 'Kandi Podi (Roasted Red Gram Gunpowder)',
      spiceLevel: 'Medium',
      hsn: '21069099',
      shelfLife: '9 Months',
      fssaiCategory: 'Proprietary Food - Spice Mix',
      skus: [
        { size: '100g', mrp: 75, wholesaleRate: 52, inStockUnits: 420 },
        { size: '250g', mrp: 180, wholesaleRate: 130, inStockUnits: 260 },
        { size: '500g', mrp: 340, wholesaleRate: 250, inStockUnits: 120 },
        { size: '5kg Bulk', mrp: 3100, wholesaleRate: 2350, inStockUnits: 15 }
      ]
    },
    {
      id: 'PODI-03',
      name: 'Karivepaku Podi (Organic Curry Leaf)',
      spiceLevel: 'Mild',
      hsn: '21069099',
      shelfLife: '6 Months',
      fssaiCategory: 'Proprietary Food - Spice Mix',
      skus: [
        { size: '100g', mrp: 85, wholesaleRate: 60, inStockUnits: 210 },
        { size: '250g', mrp: 200, wholesaleRate: 145, inStockUnits: 140 },
        { size: '500g', mrp: 380, wholesaleRate: 280, inStockUnits: 60 }
      ]
    },
    {
      id: 'PODI-04',
      name: 'Idli / Dosa Chutney Podi (Hotel Tiffin Blend)',
      spiceLevel: 'Medium',
      hsn: '21069099',
      shelfLife: '9 Months',
      fssaiCategory: 'Proprietary Food - Spice Mix',
      skus: [
        { size: '100g', mrp: 70, wholesaleRate: 48, inStockUnits: 550 },
        { size: '250g', mrp: 165, wholesaleRate: 118, inStockUnits: 310 },
        { size: '5kg Bulk', mrp: 2850, wholesaleRate: 2100, inStockUnits: 28 }
      ]
    }
  ]);

  const [newName, setNewName] = useState('');
  const [newSpice, setNewSpice] = useState<'Mild' | 'Medium' | 'Fiery Hot' | 'Extra Guntur Spice'>('Medium');
  const [new100gRate, setNew100gRate] = useState(80);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    const newProd: PodiProduct = {
      id: `PODI-0${products.length + 1}`,
      name: newName,
      spiceLevel: newSpice,
      hsn: '21069099',
      shelfLife: '6 Months',
      fssaiCategory: 'Artisanal Spice Mix',
      skus: [
        { size: '100g', mrp: new100gRate, wholesaleRate: Math.round(new100gRate * 0.72), inStockUnits: 150 },
        { size: '250g', mrp: Math.round(new100gRate * 2.3), wholesaleRate: Math.round(new100gRate * 2.3 * 0.72), inStockUnits: 80 }
      ]
    };
    setProducts([...products, newProd]);
    setShowModal(false);
    setNewName('');
    onNotify?.(`New product "${newName}" added to Master Catalogue!`);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setProducts(products.map(p => p.id === editingProduct.id ? editingProduct : p));
    onNotify?.(`Variety "${editingProduct.name}" updated!`);
    setEditingProduct(null);
  };

  const handleDelete = () => {
    if (!deleteProductId) return;
    setProducts(products.filter(p => p.id !== deleteProductId));
    onNotify?.(`Product ${deleteProductId} removed!`);
    setDeleteProductId(null);
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      {/* Title Card */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Package className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-extrabold text-gray-900">Product Catalogue & Pack Matrix</h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Standardized SKU configurations across 100g, 250g, 500g pouches and 1kg/5kg bulk hotel packs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { window.print(); onNotify?.('Price list and HSN compliance catalogue downloaded as PDF!'); }}
            className="px-3.5 py-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-gray-500" />
            <span>Download Rate Card</span>
          </button>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Variety</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative w-full sm:w-80">
        <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
        <input
          type="text"
          placeholder="Search podi varieties..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
        />
      </div>

      {/* Catalogue Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-gray-200">
              <th className="py-3 px-4">Product &amp; HSN</th>
              <th className="py-3 px-4">Spice &amp; Shelf Life</th>
              <th className="py-3 px-4">SKUs (Size • MRP • Wholesale • Stock)</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filtered.map(p => (
              <tr key={p.id} className="hover:bg-purple-50/20 transition align-top">
                <td className="py-3.5 px-4 max-w-[230px]">
                  <span className="text-[10px] font-extrabold text-[#5B21B6] bg-purple-50 px-2 py-0.5 rounded-md">
                    {p.id} • HSN {p.hsn}
                  </span>
                  <p className="font-extrabold text-gray-900 mt-1">{p.name}</p>
                  <p className="text-[11px] text-gray-500">FSSAI: 10020047000123</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
                    p.spiceLevel === 'Fiery Hot' || p.spiceLevel === 'Extra Guntur Spice'
                      ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                  }`}>
                    <Flame className="w-3 h-3" />
                    {p.spiceLevel}
                  </span>
                  <p className="text-[11px] text-gray-600 mt-1">Shelf Life: <b>{p.shelfLife}</b></p>
                </td>
                <td className="py-3.5 px-4 min-w-[320px]">
                  <div className="space-y-1">
                    {p.skus.map((sku, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100 text-[11px]">
                        <span className="font-bold text-gray-900">{sku.size}</span>
                        <span className="text-gray-700">MRP: ₹{sku.mrp}</span>
                        <span className="text-emerald-700 font-extrabold">Whl: ₹{sku.wholesaleRate}</span>
                        <span className="text-gray-600 font-bold">{sku.inStockUnits} pkts</span>
                      </div>
                    ))}
                  </div>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(p)}
                      className="p-1.5 text-gray-500 hover:text-purple-700 rounded-lg hover:bg-purple-50 cursor-pointer"
                      title="Edit Product"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteProductId(p.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                      title="Delete Product"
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

      {/* Modal: New Product */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-base text-gray-900">Add New Podi Variety</h3>
            <form onSubmit={handleAddProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Variety Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kakarakaya (Bittergourd) Podi"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Spice Intensity</label>
                <select
                  value={newSpice}
                  onChange={(e) => setNewSpice(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                >
                  <option value="Mild">Mild</option>
                  <option value="Medium">Medium Traditional</option>
                  <option value="Fiery Hot">Fiery Hot</option>
                  <option value="Extra Guntur Spice">Extra Guntur Spice</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">100g Retail MRP (₹)</label>
                <input
                  type="number"
                  value={new100gRate}
                  onChange={(e) => setNew100gRate(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white text-xs font-bold rounded-xl hover:bg-[#4C1D95] cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-base text-gray-900">Edit Podi Variety</h3>
              <button onClick={() => setEditingProduct(null)} className="text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Variety Name</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Spice Intensity</label>
                <select
                  value={editingProduct.spiceLevel}
                  onChange={(e) => setEditingProduct({ ...editingProduct, spiceLevel: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs"
                >
                  <option value="Mild">Mild</option>
                  <option value="Medium">Medium Traditional</option>
                  <option value="Fiery Hot">Fiery Hot</option>
                  <option value="Extra Guntur Spice">Extra Guntur Spice</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white text-xs font-bold rounded-xl"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteProductId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-gray-900">Delete Podi Variety</h3>
            <p className="text-xs text-gray-600">Remove product <span className="font-bold text-gray-900">{deleteProductId}</span> from the master catalogue?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteProductId(null)}
                className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-xl"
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
