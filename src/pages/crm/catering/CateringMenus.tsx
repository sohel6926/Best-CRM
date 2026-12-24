import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Utensils, Plus, Trash2, Edit3, CheckCircle, 
  Sparkles, DollarSign, ChefHat, Eye, Download, Copy, Search, X, ArrowLeft
} from 'lucide-react';
import { PaginatedTable } from '../../../components/PaginatedTable';

export interface DishIngredient {
  name: string;
  type: string;
  amount: string;
}

const INGREDIENT_TYPES = [
  'Dairy',
  'Vegetables',
  'Spices & Masala',
  'Meat & Seafood',
  'Grains & Flour',
  'Oil & Ghee',
  'Dry Fruits',
  'Sweetener',
  'Condiments & Sauces',
  'Other',
];

interface MenuItem {
  id: string;
  name: string;
  category: 'Welcome Drinks' | 'Starters' | 'Main Course' | 'Breads & Rice' | 'Desserts' | 'Live Counters';
  cuisine: 'North Indian' | 'South Indian' | 'Mughlai' | 'Continental' | 'Chinese' | 'Gujarati/Rajasthani';
  diet: 'Veg' | 'Non-Veg';
  approxCostPerPlate: number;
  ingredients?: DishIngredient[];
}

interface MenuPackage {
  id: string;
  name: string;
  badge: string;
  ratePerPlate: number;
  minGuests: number;
  description: string;
  items: string[];
}

export const CateringMenus: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'packages' | 'itemMaster' | 'customBuilder'>('packages');
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Master Items Library
  const [items, setItems] = useSyncedCrmState<MenuItem>('catering-crm', 'menus', [
    { id: '1', name: 'Paneer Tikka Angara', category: 'Starters', cuisine: 'North Indian', diet: 'Veg', approxCostPerPlate: 32 },
    { id: '2', name: 'Chicken Malai Tikka', category: 'Starters', cuisine: 'Mughlai', diet: 'Non-Veg', approxCostPerPlate: 48 },
    { id: '3', name: 'Hara Bhara Kebab', category: 'Starters', cuisine: 'North Indian', diet: 'Veg', approxCostPerPlate: 18 },
    { id: '4', name: 'Crispy Corn & Waterchestnut', category: 'Starters', cuisine: 'Chinese', diet: 'Veg', approxCostPerPlate: 22 },
    { id: '5', name: 'Dal Makhani (Slow Simmered)', category: 'Main Course', cuisine: 'North Indian', diet: 'Veg', approxCostPerPlate: 25 },
    { id: '6', name: 'Paneer Butter Masala', category: 'Main Course', cuisine: 'North Indian', diet: 'Veg', approxCostPerPlate: 38 },
    { id: '7', name: 'Hyderabadi Mutton Dum Biryani', category: 'Main Course', cuisine: 'Mughlai', diet: 'Non-Veg', approxCostPerPlate: 95 },
    { id: '8', name: 'Kashmiri Rogan Josh', category: 'Main Course', cuisine: 'North Indian', diet: 'Non-Veg', approxCostPerPlate: 85 },
    { id: '9', name: 'Subz Dum Handi Biryani', category: 'Breads & Rice', cuisine: 'Mughlai', diet: 'Veg', approxCostPerPlate: 28 },
    { id: '10', name: 'Assorted Butter Naan & Tandoori Roti', category: 'Breads & Rice', cuisine: 'North Indian', diet: 'Veg', approxCostPerPlate: 15 },
    { id: '11', name: 'Kesari Rasmalai with Saffron Foam', category: 'Desserts', cuisine: 'North Indian', diet: 'Veg', approxCostPerPlate: 35 },
    { id: '12', name: 'Hot Gulab Jamun with Rabdi', category: 'Desserts', cuisine: 'North Indian', diet: 'Veg', approxCostPerPlate: 24 },
    { id: '13', name: 'Live Chaat Counter (Pani Puri & Dahi Bhalla)', category: 'Live Counters', cuisine: 'North Indian', diet: 'Veg', approxCostPerPlate: 30 },
    { id: '14', name: 'Live Tawa Ice Cream Roll Station', category: 'Live Counters', cuisine: 'Continental', diet: 'Veg', approxCostPerPlate: 40 },
    { id: '15', name: 'Blue Curacao & Virgin Mojito Shots', category: 'Welcome Drinks', cuisine: 'Continental', diet: 'Veg', approxCostPerPlate: 16 },
  ]);

  // Dish Modal State
  const [showAddDish, setShowAddDish] = useState(false);
  const [editingDish, setEditingDish] = useState<MenuItem | null>(null);
  const [viewingDish, setViewingDish] = useState<MenuItem | null>(null);
  const [deleteDishId, setDeleteDishId] = useState<string | null>(null);

  const [dishForm, setDishForm] = useState<Omit<MenuItem, 'id'> & { ingredients: DishIngredient[] }>({
    name: '',
    category: 'Starters',
    cuisine: 'North Indian',
    diet: 'Veg',
    approxCostPerPlate: 30,
    ingredients: [{ name: '', type: 'Dairy', amount: '' }],
  });

  const handleOpenAddDish = () => {
    setDishForm({
      name: '',
      category: 'Starters',
      cuisine: 'North Indian',
      diet: 'Veg',
      approxCostPerPlate: 30,
      ingredients: [{ name: '', type: 'Dairy', amount: '' }],
    });
    setShowAddDish(true);
  };

  const handleOpenEditDish = (it: MenuItem) => {
    setEditingDish(it);
    setDishForm({
      name: it.name,
      category: it.category,
      cuisine: it.cuisine,
      diet: it.diet,
      approxCostPerPlate: it.approxCostPerPlate,
      ingredients:
        it.ingredients && it.ingredients.length > 0
          ? it.ingredients.map((ing) => ({ ...ing }))
          : [{ name: '', type: 'Dairy', amount: '' }],
    });
  };

  const updateIngredientRow = (idx: number, field: keyof DishIngredient, value: string) => {
    setDishForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    }));
  };

  const addIngredientRow = () => {
    setDishForm((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, { name: '', type: 'Vegetables', amount: '' }],
    }));
  };

  const removeIngredientRow = (idx: number) => {
    setDishForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== idx),
    }));
  };

  const cleanIngredients = (list: DishIngredient[]) =>
    list
      .map((ing) => ({
        name: ing.name.trim(),
        type: ing.type.trim() || 'Other',
        amount: ing.amount.trim(),
      }))
      .filter((ing) => ing.name.length > 0 || ing.amount.length > 0);

  const handleSaveAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishForm.name.trim()) return;
    const newIt: MenuItem = {
      id: `${Date.now()}`,
      ...dishForm,
      approxCostPerPlate: Number(dishForm.approxCostPerPlate),
      ingredients: cleanIngredients(dishForm.ingredients),
    };
    setItems([newIt, ...items]);
    setShowAddDish(false);
    onNotify?.(`New dish "${newIt.name}" added to master library!`);
  };

  const handleSaveEditDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDish || !dishForm.name.trim()) return;
    const updatedDish: MenuItem = {
      ...editingDish,
      ...dishForm,
      approxCostPerPlate: Number(dishForm.approxCostPerPlate),
      ingredients: cleanIngredients(dishForm.ingredients),
    };
    setItems(items.map(it => it.id === editingDish.id ? updatedDish : it));
    if (viewingDish?.id === editingDish.id) {
      setViewingDish(updatedDish);
    }
    setEditingDish(null);
    onNotify?.(`Dish "${dishForm.name}" updated successfully!`);
  };

  const handleDeleteDish = () => {
    if (!deleteDishId) return;
    const it = items.find(x => x.id === deleteDishId);
    setItems(items.filter(x => x.id !== deleteDishId));
    setDeleteDishId(null);
    onNotify?.(`Dish "${it?.name || deleteDishId}" deleted.`);
  };

  // Pre-configured packages
  const [packages, setPackages] = useSyncedCrmState<MenuPackage>('catering-crm', 'menus-packages', [
    {
      id: 'pkg-1',
      name: 'Silver Classic Feast',
      badge: 'Popular for Birthday & Ring Ceremony',
      ratePerPlate: 650,
      minGuests: 150,
      description: 'Well-balanced vegetarian feast with 2 starters, 3 mains, breads, live chaat & 2 desserts.',
      items: [
        'Blue Curacao & Virgin Mojito Shots',
        'Paneer Tikka Angara',
        'Hara Bhara Kebab',
        'Live Chaat Counter (Pani Puri & Dahi Bhalla)',
        'Paneer Butter Masala',
        'Dal Makhani (Slow Simmered)',
        'Subz Dum Handi Biryani',
        'Assorted Butter Naan & Tandoori Roti',
        'Hot Gulab Jamun with Rabdi'
      ]
    },
    {
      id: 'pkg-2',
      name: 'Gold Shahi Wedding Buffet',
      badge: 'Most Booked Wedding Package',
      ratePerPlate: 1100,
      minGuests: 300,
      description: 'Elaborate grand setup with 4 welcome drinks, 4 starters, live pasta & chaat, 5 premium gravies, biryani counter & 3 desserts.',
      items: [
        'Blue Curacao & Virgin Mojito Shots',
        'Paneer Tikka Angara',
        'Crispy Corn & Waterchestnut',
        'Hara Bhara Kebab',
        'Live Chaat Counter (Pani Puri & Dahi Bhalla)',
        'Paneer Butter Masala',
        'Dal Makhani (Slow Simmered)',
        'Subz Dum Handi Biryani',
        'Assorted Butter Naan & Tandoori Roti',
        'Kesari Rasmalai with Saffron Foam',
        'Hot Gulab Jamun with Rabdi',
        'Live Tawa Ice Cream Roll Station'
      ]
    },
    {
      id: 'pkg-3',
      name: 'Royal Mughal Non-Veg Dawat',
      badge: 'High-End Nikah & Reception',
      ratePerPlate: 1450,
      minGuests: 250,
      description: 'Signature Nawabi menu featuring Dum Pukht mutton biryani, chicken malai tikkas, Kashmiri mutton rogan josh and royal dessert spread.',
      items: [
        'Blue Curacao & Virgin Mojito Shots',
        'Chicken Malai Tikka',
        'Paneer Tikka Angara',
        'Hyderabadi Mutton Dum Biryani',
        'Kashmiri Rogan Josh',
        'Dal Makhani (Slow Simmered)',
        'Assorted Butter Naan & Tandoori Roti',
        'Kesari Rasmalai with Saffron Foam',
        'Live Tawa Ice Cream Roll Station'
      ]
    }
  ]);

  // Custom Menu Builder State
  const [customClientName, setCustomClientName] = useState('Rahul & Pooja Sangeet');
  const [customGuestCount, setCustomGuestCount] = useState(400);
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>(['1', '3', '5', '6', '10', '12', '13', '15']);
  const [targetMarginPercent, setTargetMarginPercent] = useState(45);

  const toggleItemSelection = (id: string) => {
    setSelectedItemIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectedMenuItems = items.filter(it => selectedItemIds.includes(it.id));
  const rawFoodCostPerPlate = selectedMenuItems.reduce((sum, it) => sum + it.approxCostPerPlate, 0);
  const suggestedSellingRate = Math.round(rawFoodCostPerPlate / (1 - (targetMarginPercent / 100)));
  const totalContractValue = suggestedSellingRate * customGuestCount;
  const estimatedGrossProfit = Math.round(totalContractValue - (rawFoodCostPerPlate * customGuestCount));

  const filteredItems = items.filter(it => {
    const matchesCat = selectedCategory === 'All' || it.category === selectedCategory;
    const matchesSearch = it.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          it.cuisine.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (viewingDish && !editingDish) {
    const dishIngredients = viewingDish.ingredients || [];
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setViewingDish(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B21B6] hover:underline cursor-pointer mb-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dish Library</span>
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-black text-[#1E1B4B]">{viewingDish.name}</h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  viewingDish.diet === 'Veg'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {viewingDish.diet}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Complete culinary recipe card, benchmark cost, and ingredient quantities
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleOpenEditDish(viewingDish)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Dish & Ingredients</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl p-3 border border-purple-100 shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-gray-500">Category</span>
            <p className="text-sm font-extrabold text-[#1E1B4B] mt-0.5">{viewingDish.category}</p>
          </div>
          <div className="bg-white rounded-xl p-3 border border-purple-100 shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-gray-500">Cuisine</span>
            <p className="text-sm font-extrabold text-[#1E1B4B] mt-0.5">{viewingDish.cuisine}</p>
          </div>
          <div className="bg-white rounded-xl p-3 border border-purple-100 shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-gray-500">Diet Type</span>
            <p className="text-sm font-extrabold text-[#1E1B4B] mt-0.5">{viewingDish.diet}</p>
          </div>
          <div className="bg-white rounded-xl p-3 border border-purple-100 shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-gray-500">Cost / Plate</span>
            <p className="text-sm font-extrabold text-purple-800 mt-0.5">₹{viewingDish.approxCostPerPlate} / plate</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-purple-100 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-purple-50 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-[#1E1B4B]">Ingredients & Quantities Used</h3>
              <p className="text-xs text-gray-500">
                Breakdown of ingredient types and exact quantity/amount used per plate
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-purple-50 text-[#5B21B6] text-xs font-bold border border-purple-100 self-start sm:self-auto">
              {dishIngredients.length} Ingredient{dishIngredients.length === 1 ? '' : 's'} Listed
            </span>
          </div>

          {dishIngredients.length === 0 ? (
            <div className="rounded-xl border border-dashed border-purple-200 bg-purple-50/40 p-6 text-center space-y-2">
              <p className="text-xs font-semibold text-gray-600">
                No ingredients have been added for this dish yet.
              </p>
              <button
                type="button"
                onClick={() => handleOpenEditDish(viewingDish)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-700 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Ingredients Now</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-purple-50/60 text-purple-900 font-bold border-b border-purple-100">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Ingredient Name</th>
                    <th className="py-3 px-4">Ingredient Type</th>
                    <th className="py-3 px-4">Amount / Quantity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50">
                  {dishIngredients.map((ing, i) => (
                    <tr key={i} className="hover:bg-purple-50/30">
                      <td className="py-3 px-4 font-bold text-gray-500">{i + 1}</td>
                      <td className="py-3 px-4 font-bold text-[#1E1B4B]">{ing.name || '—'}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[#5B21B6] border border-purple-100 text-[11px] font-bold">
                          {ing.type || 'Other'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-extrabold text-emerald-700">{ing.amount || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header and Mode switcher */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
              <Utensils className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Menu Engineering & Package Architect</h2>
              <p className="text-sm text-gray-500">Design signature thalis, buffets, and calculate food cost per plate in real-time</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:inline-flex w-full md:w-auto gap-1.5 bg-purple-50 p-1.5 rounded-xl border border-purple-100">
          <button 
            onClick={() => setActiveTab('packages')} 
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'packages' ? 'bg-purple-700 text-white shadow-sm' : 'text-purple-700 hover:bg-purple-100'
            }`}
          >
            Fixed Packages ({packages.length})
          </button>
          <button 
            onClick={() => setActiveTab('customBuilder')} 
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'customBuilder' ? 'bg-purple-700 text-white shadow-sm' : 'text-purple-700 hover:bg-purple-100'
            }`}
          >
            Quote Builder
          </button>
          <button 
            onClick={() => setActiveTab('itemMaster')} 
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'itemMaster' ? 'bg-purple-700 text-white shadow-sm' : 'text-purple-700 hover:bg-purple-100'
            }`}
          >
            Item Library ({items.length})
          </button>
        </div>
      </div>

      {/* TAB 1: FIXED PACKAGES */}
      {activeTab === 'packages' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold text-gray-900">Standard Catering Buffet Templates</h3>
            <button 
              onClick={() => onNotify?.("Package creation modal opened")}
              className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add New Package Template
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packages.map(pkg => (
              <div key={pkg.id} className="bg-white rounded-2xl border border-purple-100 shadow-sm p-6 flex flex-col justify-between hover:border-purple-300 transition-all">
                <div>
                  <span className="px-3 py-1 bg-purple-50 text-purple-700 text-[11px] font-semibold rounded-full border border-purple-200">
                    {pkg.badge}
                  </span>
                  <h4 className="text-lg font-bold text-gray-900 mt-3">{pkg.name}</h4>
                  <p className="text-xs text-gray-500 mt-1 mb-4 leading-relaxed">{pkg.description}</p>
                  
                  <div className="p-3 bg-purple-50/60 rounded-xl mb-4 border border-purple-100 flex justify-between items-center">
                    <div>
                      <div className="text-[11px] text-gray-500 font-medium">Standard Rate</div>
                      <div className="text-xl font-bold text-purple-900">₹{pkg.ratePerPlate} <span className="text-xs font-normal text-gray-500">/ plate</span></div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-gray-500 font-medium">Min Guarantee</div>
                      <div className="text-sm font-semibold text-gray-800">{pkg.minGuests} Guests</div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-6">
                    <div className="text-xs font-bold text-gray-700 uppercase tracking-wide">Included Delicacies ({pkg.items.length})</div>
                    <ul className="space-y-1.5 text-xs text-gray-600 max-h-48 overflow-y-auto pr-1">
                      {pkg.items.map((it, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span className="truncate">{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-purple-50 flex gap-2">
                  <button 
                    onClick={() => {
                      onNotify?.(`Loaded "${pkg.name}" into Custom Builder`);
                      setActiveTab('customBuilder');
                    }}
                    className="flex-1 py-2.5 bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold rounded-xl text-center shadow-sm"
                  >
                    Customize for Client
                  </button>
                  <button 
                    onClick={() => onNotify?.(`Exported PDF Menu for ${pkg.name}`)}
                    className="p-2.5 bg-purple-50 text-purple-700 rounded-xl hover:bg-purple-100"
                    title="Export Client Menu"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE CUSTOM BUILDER */}
      {activeTab === 'customBuilder' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Item Selector */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
                <div className="sm:col-span-6">
                  <label className="text-[11px] font-bold text-gray-500 uppercase block mb-1">Event / Client Name</label>
                  <input 
                    type="text" 
                    value={customClientName} 
                    onChange={e => setCustomClientName(e.target.value)}
                    placeholder="e.g. Rahul & Pooja Sangeet"
                    className="w-full px-3 py-2 text-sm font-bold text-gray-900 border border-purple-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:col-span-6">
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase block mb-1">Expected Plates</label>
                    <input 
                      type="number" 
                      value={customGuestCount} 
                      onChange={e => setCustomGuestCount(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 text-sm font-semibold border border-purple-200 rounded-xl text-gray-900 focus:outline-none focus:ring-1 focus:ring-purple-600"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase block mb-1">Target Margin %</label>
                    <input 
                      type="number" 
                      value={targetMarginPercent} 
                      onChange={e => setTargetMarginPercent(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 text-sm font-semibold border border-purple-200 rounded-xl text-gray-900 focus:outline-none focus:ring-1 focus:ring-purple-600"
                    />
                  </div>
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-2 pt-3 border-t border-purple-50">
                {['All', 'Welcome Drinks', 'Starters', 'Main Course', 'Breads & Rice', 'Desserts', 'Live Counters'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      selectedCategory === cat 
                        ? 'bg-purple-700 text-white' 
                        : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Menu Items Grid to Select From */}
            <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2 pb-1">
                <span className="text-xs font-bold text-gray-700 uppercase">Tap Dishes to Select ({filteredItems.length})</span>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-xs font-bold border border-purple-100 shrink-0 whitespace-nowrap">
                  {selectedItemIds.length} Selected
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
                {filteredItems.map(item => {
                  const isSelected = selectedItemIds.includes(item.id);
                  return (
                    <div 
                      key={item.id}
                      onClick={() => toggleItemSelection(item.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-2 ${
                        isSelected 
                          ? 'border-purple-600 bg-purple-50/50 shadow-sm ring-1 ring-purple-600' 
                          : 'border-purple-100 bg-white hover:border-purple-200'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${item.diet === 'Veg' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                          <div className="text-xs font-bold text-gray-900">{item.name}</div>
                        </div>
                        <div className="text-[11px] text-gray-500 flex items-center gap-2">
                          <span>{item.category}</span>
                          <span>•</span>
                          <span>{item.cuisine}</span>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div className="text-xs font-semibold text-purple-900">₹{item.approxCostPerPlate}</div>
                        <div className="text-[10px] text-gray-400">raw cost</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Col: Cost Summary & Live Quote Card */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-purple-50">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <h4 className="text-sm font-bold text-gray-900">Live Plate Costing</h4>
                </div>
                <span className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded">
                  {targetMarginPercent}% Margin
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Selected Delicacies:</span>
                  <span className="font-semibold text-gray-900">{selectedMenuItems.length} dishes</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Raw Material Cost / Plate:</span>
                  <span className="font-semibold text-gray-900">₹{rawFoodCostPerPlate}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Est. Preparation & Gas / Plate:</span>
                  <span className="font-semibold text-gray-900">₹{Math.round(rawFoodCostPerPlate * 0.12)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Service Staff & Transport / Plate:</span>
                  <span className="font-semibold text-gray-900">₹{Math.round(rawFoodCostPerPlate * 0.15)}</span>
                </div>
                <div className="pt-2 border-t border-purple-100 flex justify-between items-baseline">
                  <span className="font-bold text-purple-900">Recommended Quote / Plate:</span>
                  <span className="text-xl font-bold text-purple-700">₹{suggestedSellingRate}</span>
                </div>
              </div>

              {/* Total Financials */}
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 space-y-2">
                <div className="text-xs font-bold text-purple-900">Event Financial Projection</div>
                <div className="flex justify-between text-xs text-purple-800">
                  <span>Total Deal ({customGuestCount} plates):</span>
                  <span className="font-bold">₹{totalContractValue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs text-emerald-700 font-semibold">
                  <span>Est. Gross Profit:</span>
                  <span>₹{estimatedGrossProfit.toLocaleString()}</span>
                </div>
              </div>

              {/* Selected Items Quick List */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-gray-700 uppercase">Included in this Proposal</div>
                <div className="max-h-40 overflow-y-auto space-y-1 pr-1 text-xs text-gray-600">
                  {selectedMenuItems.map((it, idx) => (
                    <div key={idx} className="flex justify-between items-center py-1 border-b border-gray-50">
                      <span className="truncate">{it.name}</span>
                      <button 
                        onClick={() => toggleItemSelection(it.id)}
                        className="text-gray-400 hover:text-red-500 ml-2"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <button 
                  type="button"
                  onClick={() => {
                    if (selectedMenuItems.length === 0) {
                      onNotify?.('Please select at least 1 dish first.');
                      return;
                    }
                    setShowProposalModal(true);
                  }}
                  className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Generate WhatsApp & PDF Quote
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    if (selectedMenuItems.length === 0) {
                      onNotify?.('Please select at least 1 dish to transfer.');
                      return;
                    }
                    try {
                      window.localStorage.setItem(
                        'bestcrm_kirana_transfer',
                        JSON.stringify({
                          clientName: customClientName,
                          guestCount: customGuestCount,
                          dishes: selectedMenuItems.map((d) => ({
                            name: d.name,
                            category: d.category,
                            ingredients: d.ingredients || [],
                          })),
                          transferredAt: new Date().toISOString(),
                        })
                      );
                    } catch {}
                    onNotify?.(`Transferred ${selectedMenuItems.length} dishes for ${customGuestCount} plates to Kirana Estimator!`);
                    setSearchParams({ tab: 'grocery' });
                  }}
                  className="w-full py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-xs font-semibold border border-purple-200 cursor-pointer"
                >
                  Transfer to Kirana Estimator
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Proposal Preview & Share Modal */}
      {showProposalModal && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-black/50 backdrop-blur-xs p-4">
          <div className="my-auto bg-white rounded-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-3 border-b">
              <div>
                <h3 className="font-extrabold text-base text-[#1E1B4B]">Proposal Quote Ready</h3>
                <p className="text-xs text-gray-500">{customClientName} • {customGuestCount} Plates</p>
              </div>
              <button type="button" onClick={() => setShowProposalModal(false)} className="p-1 text-gray-400 hover:text-gray-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-purple-50/70 border border-purple-100 p-4 space-y-2">
              <div className="flex justify-between font-bold text-[#1E1B4B]">
                <span>Quote Rate / Plate:</span>
                <span className="text-purple-700">₹{suggestedSellingRate}</span>
              </div>
              <div className="flex justify-between font-extrabold text-sm text-[#1E1B4B]">
                <span>Total Proposal Value:</span>
                <span className="text-purple-900">₹{totalContractValue.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-purple-100">
                <span className="font-bold text-gray-700 block mb-1">Selected Menu ({selectedMenuItems.length} Dishes):</span>
                <ul className="space-y-1 text-gray-700 max-h-40 overflow-y-auto">
                  {selectedMenuItems.map((d, i) => (
                    <li key={d.id}>• {i + 1}. {d.name} ({d.category})</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `*Catering Proposal: ${customClientName}*\nGuests: ${customGuestCount} Plates\nRate: ₹${suggestedSellingRate}/plate\nTotal Value: ₹${totalContractValue.toLocaleString('en-IN')}\n\n*Menu Included (${selectedMenuItems.length} Dishes):*\n${selectedMenuItems.map((d, i) => `${i + 1}. ${d.name}`).join('\n')}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-center"
              >
                Send on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  onNotify?.('Print / Save as PDF opened!');
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold cursor-pointer"
              >
                Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  const text = `Catering Proposal: ${customClientName}\nGuests: ${customGuestCount} Plates\nRate: ₹${suggestedSellingRate}/plate\nTotal: ₹${totalContractValue.toLocaleString('en-IN')}\nDishes: ${selectedMenuItems.map((d) => d.name).join(', ')}`;
                  navigator.clipboard?.writeText(text).catch(() => {});
                  onNotify?.('Proposal copied to clipboard!');
                }}
                className="py-2.5 px-4 rounded-xl border border-purple-200 bg-purple-50 text-purple-700 font-bold cursor-pointer"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MASTER ITEM LIBRARY */}
      {activeTab === 'itemMaster' && (
        <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <h3 className="text-base font-bold text-gray-900">Culinary Dish Master Library</h3>
              <p className="text-xs text-gray-500">Configure ingredient benchmarks and raw cost per plate</p>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input 
                  type="text" 
                  placeholder="Search dishes or cuisines..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-9 pr-3 py-1.5 text-xs border border-purple-200 rounded-xl text-gray-900 focus:outline-none focus:ring-1 focus:ring-purple-600"
                />
              </div>
              <button 
                onClick={handleOpenAddDish}
                className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Add Dish</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <PaginatedTable className="w-full text-left text-xs">
              <thead className="bg-purple-50/60 text-purple-900 font-semibold border-b border-purple-100">
                <tr>
                  <th className="py-3 px-4">Dish Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Cuisine</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Benchmark Raw Cost</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-50">
                {filteredItems.map(it => (
                  <tr key={it.id} className="hover:bg-purple-50/30 transition-all">
                    <td className="py-3 px-4 font-bold text-gray-900">{it.name}</td>
                    <td className="py-3 px-4 text-gray-600">{it.category}</td>
                    <td className="py-3 px-4 text-gray-600">{it.cuisine}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        it.diet === 'Veg' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {it.diet}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-purple-900">₹{it.approxCostPerPlate} / plate</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingDish(it)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-[#5B21B6] hover:bg-purple-100 border border-purple-200 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                          title="View Dish Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button 
                          onClick={() => handleOpenEditDish(it)}
                          className="p-1.5 text-gray-400 hover:text-purple-700 hover:bg-purple-100 rounded-lg transition"
                          title="Edit Dish"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => setDeleteDishId(it.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Delete Dish"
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
      )}

      {/* Add / Edit Dish Modal */}
      {(showAddDish || editingDish) && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-black/40 backdrop-blur-xs p-4">
          <div className="my-auto bg-white rounded-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingDish ? 'Edit Dish' : 'Add New Culinary Dish'}</h3>
              <button onClick={() => { setShowAddDish(false); setEditingDish(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingDish ? handleSaveEditDish : handleSaveAddDish} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Dish Name</label>
                <input
                  type="text"
                  required
                  value={dishForm.name}
                  onChange={e => setDishForm({ ...dishForm, name: e.target.value })}
                  placeholder="e.g. Paneer Butter Masala"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Category</label>
                  <select
                    value={dishForm.category}
                    onChange={e => setDishForm({ ...dishForm, category: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Welcome Drinks">Welcome Drinks</option>
                    <option value="Starters">Starters</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Breads & Rice">Breads & Rice</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Live Counters">Live Counters</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Cuisine</label>
                  <select
                    value={dishForm.cuisine}
                    onChange={e => setDishForm({ ...dishForm, cuisine: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="North Indian">North Indian</option>
                    <option value="South Indian">South Indian</option>
                    <option value="Mughlai">Mughlai</option>
                    <option value="Continental">Continental</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Gujarati/Rajasthani">Gujarati/Rajasthani</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Diet Type</label>
                  <select
                    value={dishForm.diet}
                    onChange={e => setDishForm({ ...dishForm, diet: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Veg">Veg</option>
                    <option value="Non-Veg">Non-Veg</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Benchmark Cost / Plate (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={dishForm.approxCostPerPlate}
                    onChange={e => setDishForm({ ...dishForm, approxCostPerPlate: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="font-bold text-gray-800">Ingredients Used (Type & Amount)</label>
                  <button
                    type="button"
                    onClick={addIngredientRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-[#5B21B6] border border-purple-200 font-bold hover:bg-purple-100 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Ingredient</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {dishForm.ingredients.map((ing, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl bg-purple-50/40 border border-purple-100 items-center">
                      <input
                        type="text"
                        placeholder="Ingredient (e.g. Paneer)"
                        value={ing.name}
                        onChange={(e) => updateIngredientRow(idx, 'name', e.target.value)}
                        className="sm:col-span-4 w-full p-2 border rounded-lg bg-white text-xs"
                      />
                      <select
                        value={ing.type}
                        onChange={(e) => updateIngredientRow(idx, 'type', e.target.value)}
                        className="sm:col-span-4 w-full p-2 border rounded-lg bg-white text-xs"
                      >
                        {INGREDIENT_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      <div className="sm:col-span-4 flex items-center gap-1.5">
                        <input
                          type="text"
                          placeholder="Amount (e.g. 120 g)"
                          value={ing.amount}
                          onChange={(e) => updateIngredientRow(idx, 'amount', e.target.value)}
                          className="w-full p-2 border rounded-lg bg-white text-xs"
                        />
                        {dishForm.ingredients.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeIngredientRow(idx)}
                            className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg shrink-0 cursor-pointer"
                            title="Remove Ingredient"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddDish(false); setEditingDish(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-700 text-white rounded-xl font-bold"
                >
                  Save Dish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Dish Confirmation */}
      {deleteDishId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Dish</h3>
            <p className="text-gray-600">Remove dish <span className="font-bold text-gray-900">{items.find(x => x.id === deleteDishId)?.name}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteDishId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteDish}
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
