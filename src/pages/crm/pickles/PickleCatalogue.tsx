import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Package, Search, Plus, Tag, Flame, Layers, 
  ShoppingBag, ShieldCheck, Download, CheckCircle2, Edit3, Trash2, X
} from 'lucide-react';

interface PickleProduct {
  id: string;
  name: string;
  type: 'Veg Traditional' | 'Non-Veg Gourmet' | 'Seasonal Harvest' | 'Gift Hamper';
  baseOil: 'Cold-Pressed Sesame (Gingelly)' | 'Groundnut Oil' | 'Mustard Oil';
  shelfLife: string;
  fssaiCategory: string;
  skus: {
    packaging: '250g Glass Jar' | '500g Ceramic Bharani' | '1kg Food-Grade Pouch' | '5kg Bulk Tin';
    mrp: number;
    wholesaleRate: number;
    stockJars: number;
  }[];
}

export const PickleCatalogue: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<PickleProduct | null>(null);
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null);

  const [products, setProducts] = useSyncedCrmState<PickleProduct>('pickles-sales-crm', 'catalogue', [
    {
      id: 'PKL-01',
      name: 'Nuzvid Aam Avakaya (Cut Mango with Mustard & Guntur Chilli)',
      type: 'Veg Traditional',
      baseOil: 'Cold-Pressed Sesame (Gingelly)',
      shelfLife: '12 Months',
      fssaiCategory: 'Pickled Fruit / Vegetables',
      skus: [
        { packaging: '250g Glass Jar', mrp: 180, wholesaleRate: 130, stockJars: 420 },
        { packaging: '500g Ceramic Bharani', mrp: 350, wholesaleRate: 260, stockJars: 280 },
        { packaging: '1kg Food-Grade Pouch', mrp: 620, wholesaleRate: 470, stockJars: 150 },
        { packaging: '5kg Bulk Tin', mrp: 2800, wholesaleRate: 2150, stockJars: 25 }
      ]
    },
    {
      id: 'PKL-02',
      name: 'Godavari Gongura Pachadi (Pure Sesame Oil & Red Chillies)',
      type: 'Veg Traditional',
      baseOil: 'Cold-Pressed Sesame (Gingelly)',
      shelfLife: '9 Months',
      fssaiCategory: 'Pickled Fruit / Vegetables',
      skus: [
        { packaging: '250g Glass Jar', mrp: 160, wholesaleRate: 115, stockJars: 380 },
        { packaging: '500g Ceramic Bharani', mrp: 310, wholesaleRate: 230, stockJars: 190 }
      ]
    },
    {
      id: 'PKL-03',
      name: 'Guntur Boneless Chicken Pickle (Deep Fried in Groundnut Oil)',
      type: 'Non-Veg Gourmet',
      baseOil: 'Groundnut Oil',
      shelfLife: '6 Months',
      fssaiCategory: 'Cooked & Preserved Meat Product',
      skus: [
        { packaging: '250g Glass Jar', mrp: 280, wholesaleRate: 210, stockJars: 240 },
        { packaging: '500g Ceramic Bharani', mrp: 540, wholesaleRate: 410, stockJars: 180 },
        { packaging: '1kg Food-Grade Pouch', mrp: 990, wholesaleRate: 760, stockJars: 75 }
      ]
    },
    {
      id: 'PKL-04',
      name: 'Royal Sea Prawn Pickle (Tiger Prawns with Ginger-Garlic Blend)',
      type: 'Non-Veg Gourmet',
      baseOil: 'Groundnut Oil',
      shelfLife: '6 Months',
      fssaiCategory: 'Cooked & Preserved Fish Product',
      skus: [
        { packaging: '250g Glass Jar', mrp: 340, wholesaleRate: 255, stockJars: 160 },
        { packaging: '500g Ceramic Bharani', mrp: 650, wholesaleRate: 490, stockJars: 110 }
      ]
    }
  ]);

  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<PickleProduct['type']>('Veg Traditional');
  const [newOil, setNewOil] = useState<PickleProduct['baseOil']>('Cold-Pressed Sesame (Gingelly)');
  const [newRate250g, setNewRate250g] = useState(190);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    const newProd: PickleProduct = {
      id: `PKL-0${products.length + 1}`,
      name: newName,
      type: newType,
      baseOil: newOil,
      shelfLife: newType === 'Non-Veg Gourmet' ? '6 Months' : '12 Months',
      fssaiCategory: newType === 'Non-Veg Gourmet' ? 'Preserved Meat/Fish' : 'Pickled Vegetables',
      skus: [
        { packaging: '250g Glass Jar', mrp: newRate250g, wholesaleRate: Math.round(newRate250g * 0.75), stockJars: 150 },
        { packaging: '500g Ceramic Bharani', mrp: Math.round(newRate250g * 1.9), wholesaleRate: Math.round(newRate250g * 1.9 * 0.75), stockJars: 80 }
      ]
    };
    setProducts([...products, newProd]);
    setShowModal(false);
    setNewName('');
    onNotify?.(`New pickle product "${newName}" added to Master Catalogue!`);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setProducts(products.map(p => p.id === editingProduct.id ? editingProduct : p));
    onNotify?.(`Pickle variety "${editingProduct.name}" updated!`);
    setEditingProduct(null);
  };

  const handleDelete = () => {
    if (!deleteProductId) return;
    setProducts(products.filter(p => p.id !== deleteProductId));
    onNotify?.(`Pickle variety removed!`);
    setDeleteProductId(null);
  };

  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'ALL' || p.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Title Card */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Package className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-extrabold text-gray-900">Pickle Catalogue & SKU Matrix</h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Standardized packaging across 250g/500g ceramic jars, 1kg pouches, and bulk 5kg commercial tins.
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
            <span>Add Pickle Recipe</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search pickle varieties..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#5B21B6]"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Veg Traditional', 'Non-Veg Gourmet'].map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                typeFilter === t ? 'bg-[#5B21B6] text-white shadow-xs' : 'bg-white border text-gray-600 hover:bg-gray-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Catalogue Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-gray-200">
              <th className="py-3 px-4">Product &amp; Type</th>
              <th className="py-3 px-4">Base Oil &amp; Shelf Life</th>
              <th className="py-3 px-4">SKUs (Pack • MRP • Wholesale • Stock)</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-500">
                  No pickle varieties match your search.
                </td>
              </tr>
            ) : (
              filtered.map(p => (
                <tr key={p.id} className="hover:bg-purple-50/20 transition align-top">
                  <td className="py-3.5 px-4 max-w-[230px]">
                    <span className="text-[10px] font-extrabold text-[#5B21B6] bg-purple-50 px-2 py-0.5 rounded-md">
                      {p.id} • {p.type}
                    </span>
                    <p className="font-extrabold text-gray-900 mt-1">{p.name}</p>
                    <p className="text-[11px] text-gray-500">{p.fssaiCategory}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-semibold text-gray-800">{p.baseOil}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">Shelf Life: {p.shelfLife}</p>
                  </td>
                  <td className="py-3.5 px-4 min-w-[320px]">
                    <div className="space-y-1">
                      {p.skus.map((sku, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-3 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100 text-[11px]">
                          <span className="font-bold text-gray-900">{sku.packaging}</span>
                          <span className="text-gray-700">MRP: ₹{sku.mrp}</span>
                          <span className="text-emerald-700 font-extrabold">Whl: ₹{sku.wholesaleRate}</span>
                          <span className="text-gray-600 font-bold">{sku.stockJars} jars</span>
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
              ))
            )}
          </tbody>
        </PaginatedTable>
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="font-extrabold text-base text-gray-900">Add New Pickle Variety</h3>
            <form onSubmit={handleAddProduct} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Pickle Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Allam Pachadi (Ginger Pickle)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-xl bg-white"
                  >
                    <option value="Veg Traditional">Veg Traditional</option>
                    <option value="Non-Veg Gourmet">Non-Veg Gourmet</option>
                    <option value="Seasonal Harvest">Seasonal Harvest</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Base Oil</label>
                  <select
                    value={newOil}
                    onChange={(e) => setNewOil(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-xl bg-white"
                  >
                    <option value="Cold-Pressed Sesame (Gingelly)">Cold-Pressed Gingelly</option>
                    <option value="Groundnut Oil">Groundnut Oil</option>
                    <option value="Mustard Oil">Mustard Oil</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">250g Jar MRP (₹)</label>
                <input
                  type="number"
                  value={newRate250g}
                  onChange={(e) => setNewRate250g(Number(e.target.value))}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Pickle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-extrabold text-base text-gray-900">Edit Pickle Variety</h3>
            <form onSubmit={handleEditSubmit} className="space-y-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Pickle Name</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Type</label>
                <select
                  value={editingProduct.type}
                  onChange={(e) => setEditingProduct({ ...editingProduct, type: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-xl bg-white"
                >
                  <option value="Veg Traditional">Veg Traditional</option>
                  <option value="Non-Veg Gourmet">Non-Veg Gourmet</option>
                  <option value="Seasonal Harvest">Seasonal Harvest</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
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

      {/* Delete Confirmation Modal */}
      {deleteProductId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Variety</h3>
            <p className="text-gray-600">Remove pickle entry <span className="font-bold text-gray-900">{deleteProductId}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteProductId(null)}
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
