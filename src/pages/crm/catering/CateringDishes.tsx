import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  BookOpen, Search, Plus, Sparkles, ChefHat, 
  Utensils, Clock, Flame, CheckCircle2, ChevronRight, Eye,
  Edit3, Trash2, X, Save
} from 'lucide-react';

interface DishRecipe {
  id: string;
  name: string;
  regionalName: string;
  category: 'Biryani' | 'Curry & Gravy' | 'Snacks' | 'Dessert' | 'Tiffin & Bread';
  per100paxYield: string;
  prepTimeMinutes: number;
  cookingTimeMinutes: number;
  spiceLevel: 'Mild' | 'Medium' | 'Authentic Spicy';
  keyIngredients: string[];
  secretTechnique: string;
  costPerPlateEstimate: number;
}

const RECIPE_DATABASE: DishRecipe[] = [
  {
    id: 'DISH-01',
    name: 'Kacchi Mutton Dum Biryani',
    regionalName: 'ఖచ్చి మటన్ దమ్ బిర్యానీ',
    category: 'Biryani',
    per100paxYield: '14 kg Raw Mutton + 10 kg Daawat Classic Basmati',
    prepTimeMinutes: 120,
    cookingTimeMinutes: 90,
    spiceLevel: 'Authentic Spicy',
    keyIngredients: ['Potla tender goat meat', 'Potli masala potpourri', 'Shahjeera', 'Pure Desi Ghee', 'Raw Papaya paste', 'Saffron milk'],
    secretTechnique: 'Marinate overnight with raw green papaya and thick strained curd. Seal deg with wheat dough and steam on slow wood embers.',
    costPerPlateEstimate: 145,
  },
  {
    id: 'DISH-02',
    name: 'Gongura Mamsam (Andhra Style)',
    regionalName: 'గోంగూర మాంసం',
    category: 'Curry & Gravy',
    per100paxYield: '12 kg Tender Goat Meat + 4 kg Red Sorrel Leaves (Gongura)',
    prepTimeMinutes: 45,
    cookingTimeMinutes: 60,
    spiceLevel: 'Authentic Spicy',
    keyIngredients: ['Red stem sour Gongura', 'Guntur dry red chillies', 'Garlic cloves', 'Mustard oil tadka', 'Fenugreek-coriander powder'],
    secretTechnique: 'Cook gongura leaves separately in a kadhai till mushy with green chillies, mash lightly, and blend into slow-braised mutton gravy.',
    costPerPlateEstimate: 125,
  },
  {
    id: 'DISH-03',
    name: 'Paneer Pasanda in Rich Cashew Korma',
    regionalName: 'పనీర్ పసందా',
    category: 'Curry & Gravy',
    per100paxYield: '8 kg Malai Paneer Slabs + 2 kg Cashew paste',
    prepTimeMinutes: 60,
    cookingTimeMinutes: 45,
    spiceLevel: 'Mild',
    keyIngredients: ['Malai paneer sandwich triangles', 'Khoya & dry fruit stuffing', 'Kashmiri chilli extract', 'Cardamom-Mace javitri powder'],
    secretTechnique: 'Stuff paneer with khoya, chopped raisins and mint, shallow fry in pure ghee, and finish in white cashew-onion velvet gravy.',
    costPerPlateEstimate: 95,
  },
  {
    id: 'DISH-04',
    name: 'Khubani Ka Meetha with Fresh Malai',
    regionalName: 'ఖుబానీ కా మీఠా',
    category: 'Dessert',
    per100paxYield: '6 kg Dried Afghani Apricots + 3.5 kg Sugar',
    prepTimeMinutes: 180,
    cookingTimeMinutes: 45,
    spiceLevel: 'Mild',
    keyIngredients: ['Imported dried apricots', 'Cracked apricot badam kernels', 'Gulab jal (rose water)', 'Heavy clotted malai'],
    secretTechnique: 'Soak apricots in cold water for 12 hours. Extract sweet kernels from inner seeds. Simmer till compote reaches thick glaze consistency.',
    costPerPlateEstimate: 55,
  },
  {
    id: 'DISH-05',
    name: 'Mirchi Bajji with Stuffed Ajwain Onion',
    regionalName: 'మిరపకాయ బజ్జి',
    category: 'Snacks',
    per100paxYield: '150 Long Bhavnagri Chillies + 4 kg Besan batter',
    prepTimeMinutes: 30,
    cookingTimeMinutes: 30,
    spiceLevel: 'Medium',
    keyIngredients: ['Fat light-green bajjis', 'Ajwain-tamarind stuffing', 'Double-filtered groundnut oil', 'Finely diced red onions & lemon'],
    secretTechnique: 'Slit chillies and core inner seeds. Fill with roasted ajwain tamarind salt paste. Double fry for signature roadside crunch.',
    costPerPlateEstimate: 35,
  },
  {
    id: 'DISH-06',
    name: 'Live Tawa Butter Rumali Roti',
    regionalName: 'రుమాలి రోటీ',
    category: 'Tiffin & Bread',
    per100paxYield: '7 kg High-gluten Maida + 1 kg Cow Milk',
    prepTimeMinutes: 90,
    cookingTimeMinutes: 20,
    spiceLevel: 'Mild',
    keyIngredients: ['Fine sifted maida', 'Luke-warm cow milk', 'Ghee wash', 'Salt brine spray for inverted tawa'],
    secretTechnique: 'Knead soft pliable dough with milk and let rest under wet muslin cloth. Toss airborne paper-thin over inverted heated clay tawa.',
    costPerPlateEstimate: 18,
  },
];

export const CateringDishes: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [recipes, setRecipes] = useSyncedCrmState<DishRecipe>('catering-crm', 'dishes', RECIPE_DATABASE);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRecipe, setActiveRecipe] = useState<DishRecipe | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDish, setEditingDish] = useState<DishRecipe | null>(null);
  const [deleteDishId, setDeleteDishId] = useState<string | null>(null);

  const [newDish, setNewDish] = useState({
    name: '',
    regionalName: '',
    category: 'Curry & Gravy',
    per100paxYield: '',
    prepTimeMinutes: 45,
    cookingTimeMinutes: 45,
    keyIngredientsText: '',
    secretTechnique: '',
    spiceLevel: 'Medium' as DishRecipe['spiceLevel'],
    costPerPlateEstimate: 80,
  });

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDish.name.trim()) return;

    const ingredientsList = newDish.keyIngredientsText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const dish: DishRecipe = {
      id: `DISH-${String(recipes.length + 1).padStart(2, '0')}`,
      name: newDish.name,
      regionalName: newDish.regionalName || newDish.name,
      category: newDish.category as DishRecipe['category'],
      per100paxYield: newDish.per100paxYield || '10 kg raw base per 100 pax',
      prepTimeMinutes: Number(newDish.prepTimeMinutes) || 45,
      cookingTimeMinutes: Number(newDish.cookingTimeMinutes) || 45,
      spiceLevel: newDish.spiceLevel,
      keyIngredients: ingredientsList.length > 0 ? ingredientsList : ['Standard catering masala', 'Fresh produce', 'Cooking oil'],
      secretTechnique: newDish.secretTechnique || 'Follow head chef SOP standards.',
      costPerPlateEstimate: Number(newDish.costPerPlateEstimate) || 75,
    };

    setRecipes(prev => [dish, ...prev]);
    setShowAddModal(false);
    onNotify?.(`New dish "${dish.name}" added to master learning dictionary!`);
  };

  const handleUpdateDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDish) return;

    setRecipes(prev => prev.map(d => d.id === editingDish.id ? editingDish : d));
    setEditingDish(null);
    onNotify?.(`Dish "${editingDish.name}" updated successfully!`);
  };

  const handleDeleteDish = (id: string) => {
    const dish = recipes.find(d => d.id === id);
    setRecipes(prev => prev.filter(d => d.id !== id));
    setDeleteDishId(null);
    onNotify?.(`Dish "${dish?.name || id}" removed from catalogue!`);
  };

  const filteredRecipes = recipes.filter(r => {
    const matchCat = selectedCategory === 'All' || r.category === selectedCategory;
    const matchSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        r.regionalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        r.secretTechnique.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            Kitchen Culinary Dictionary
          </div>
          <h1 className="text-2xl font-black">Dishes & Standard Recipes</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Standard 100-pax ingredient yields, secret spice ratios, prep guidelines, and cook training guides.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Add Master Recipe
        </button>
      </div>

      {/* Categories & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {['All', 'Biryani', 'Curry & Gravy', 'Snacks', 'Dessert', 'Tiffin & Bread'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                selectedCategory === cat
                  ? 'bg-purple-900 text-white shadow-2xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search dish or ingredient..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
          />
        </div>
      </div>

      {/* Recipe Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-purple-900 uppercase tracking-wider border-b border-gray-200">
              <th className="py-3 px-4">Dish &amp; Regional Name</th>
              <th className="py-3 px-4">Category &amp; Spice</th>
              <th className="py-3 px-4">100 Pax Yield</th>
              <th className="py-3 px-4">Time &amp; Cost</th>
              <th className="py-3 px-4">Chef Technique</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filteredRecipes.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  No recipes match your search or category.
                </td>
              </tr>
            ) : (
              filteredRecipes.map(dish => (
                <tr key={dish.id} className="hover:bg-purple-50/30 transition align-top">
                  <td className="py-3.5 px-4 max-w-[220px]">
                    <p className="font-black text-gray-900">{dish.name}</p>
                    <p className="text-[11px] text-purple-800 font-medium mt-0.5">{dish.regionalName}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap space-y-1">
                    <div>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-purple-50 text-purple-700 border border-purple-100">
                        {dish.category}
                      </span>
                    </div>
                    <div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        dish.spiceLevel === 'Authentic Spicy'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : dish.spiceLevel === 'Medium'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}>
                        {dish.spiceLevel}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 max-w-[220px] font-semibold text-gray-800">
                    {dish.per100paxYield}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-black text-emerald-700">₹{dish.costPerPlateEstimate} / plate</p>
                    <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-purple-600" />
                      {dish.prepTimeMinutes + dish.cookingTimeMinutes}m Total
                    </p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[240px] text-gray-600 italic">
                    "{dish.secretTechnique}"
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveRecipe(dish)}
                        className="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold text-[11px] inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>SOP</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingDish(dish)}
                        className="p-1.5 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#5B21B6] cursor-pointer"
                        title="Edit Dish"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteDishId(dish.id)}
                        className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                        title="Delete Dish"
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

      {/* Recipe Details Modal */}
      {activeRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b pb-3">
              <div>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-purple-100 text-purple-700">
                  {activeRecipe.category}
                </span>
                <h3 className="font-black text-xl text-gray-900 mt-1">{activeRecipe.name}</h3>
                <p className="text-xs text-purple-700 font-semibold">{activeRecipe.regionalName}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRecipe(null)}
                className="text-gray-400 hover:text-gray-600 text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-purple-50 rounded-xl">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Prep & Marinade</span>
                  <p className="font-black text-purple-900 text-sm mt-0.5">{activeRecipe.prepTimeMinutes} mins</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Cooking Time</span>
                  <p className="font-black text-purple-900 text-sm mt-0.5">{activeRecipe.cookingTimeMinutes} mins</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Per 100 Pax Ratio</span>
                  <p className="font-black text-purple-900 text-sm mt-0.5">{activeRecipe.per100paxYield}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Food Cost / Plate</span>
                  <p className="font-black text-emerald-700 text-sm mt-0.5">₹{activeRecipe.costPerPlateEstimate}</p>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-gray-900 mb-2">Key Ingredients Breakdown:</h4>
                <div className="flex flex-wrap gap-1.5">
                  {activeRecipe.keyIngredients.map((item, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-gray-100 rounded-lg text-gray-700 font-semibold text-[11px]">
                      • {item}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-gray-900 mb-1">Standard Cooking Technique & Ustaad Secrets:</h4>
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 leading-relaxed font-medium">
                  {activeRecipe.secretTechnique}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
              <button
                type="button"
                onClick={() => {
                  onNotify?.(`Recipe SOP printed for kitchen training file!`);
                  setActiveRecipe(null);
                }}
                className="px-4 py-2 border border-purple-200 text-purple-800 rounded-xl text-xs font-bold hover:bg-purple-50"
              >
                Print SOP Card
              </button>
              <button
                type="button"
                onClick={() => setActiveRecipe(null)}
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Dish Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAddDish} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Add New Master Recipe</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Dish Name (English)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nellore Chepala Pulusu"
                  value={newDish.name}
                  onChange={e => setNewDish({ ...newDish, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Regional Script / Telugu Name</label>
                <input
                  type="text"
                  placeholder="e.g. నెల్లూరు చేపల పులుసు"
                  value={newDish.regionalName}
                  onChange={e => setNewDish({ ...newDish, regionalName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-hidden focus:border-purple-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={newDish.category}
                    onChange={e => setNewDish({ ...newDish, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Biryani">Biryani</option>
                    <option value="Curry & Gravy">Curry & Gravy</option>
                    <option value="Snacks">Snacks</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Tiffin & Bread">Tiffin & Bread</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Spice Level</label>
                  <select
                    value={newDish.spiceLevel}
                    onChange={e => setNewDish({ ...newDish, spiceLevel: e.target.value as DishRecipe['spiceLevel'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Mild">Mild</option>
                    <option value="Medium">Medium</option>
                    <option value="Authentic Spicy">Authentic Spicy</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Per 100 Pax Raw Ingredients Yield</label>
                <input
                  type="text"
                  placeholder="e.g. 12 kg Raw Fish + 1.5 kg Tamarind Pulp"
                  value={newDish.per100paxYield}
                  onChange={e => setNewDish({ ...newDish, per100paxYield: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Prep (Mins)</label>
                  <input
                    type="number"
                    min="0"
                    value={newDish.prepTimeMinutes}
                    onChange={e => setNewDish({ ...newDish, prepTimeMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Cook (Mins)</label>
                  <input
                    type="number"
                    min="0"
                    value={newDish.cookingTimeMinutes}
                    onChange={e => setNewDish({ ...newDish, cookingTimeMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Cost/Plate (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={newDish.costPerPlateEstimate}
                    onChange={e => setNewDish({ ...newDish, costPerPlateEstimate: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Key Ingredients (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Basmati Rice, Pure Ghee, Saffron, Cardamom"
                  value={newDish.keyIngredientsText}
                  onChange={e => setNewDish({ ...newDish, keyIngredientsText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Cooking Technique & Notes</label>
                <textarea
                  rows={2}
                  placeholder="Clay pot simmering with shallots and fenugreek tadka..."
                  value={newDish.secretTechnique}
                  onChange={e => setNewDish({ ...newDish, secretTechnique: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
                />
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
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800"
              >
                Save Recipe
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Recipe Modal */}
      {editingDish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdateDish} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-gray-900">Edit Dish Recipe: {editingDish.name}</h3>
              <button
                type="button"
                onClick={() => setEditingDish(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Dish Name (English)</label>
                <input
                  type="text"
                  required
                  value={editingDish.name}
                  onChange={e => setEditingDish({ ...editingDish, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Regional Script / Telugu Name</label>
                <input
                  type="text"
                  value={editingDish.regionalName}
                  onChange={e => setEditingDish({ ...editingDish, regionalName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={editingDish.category}
                    onChange={e => setEditingDish({ ...editingDish, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Biryani">Biryani</option>
                    <option value="Curry & Gravy">Curry & Gravy</option>
                    <option value="Snacks">Snacks</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Tiffin & Bread">Tiffin & Bread</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Spice Profile</label>
                  <select
                    value={editingDish.spiceLevel}
                    onChange={e => setEditingDish({ ...editingDish, spiceLevel: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Mild">Mild</option>
                    <option value="Medium">Medium</option>
                    <option value="Authentic Spicy">Authentic Spicy</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Per 100 Pax Ratio</label>
                  <input
                    type="text"
                    value={editingDish.per100paxYield}
                    onChange={e => setEditingDish({ ...editingDish, per100paxYield: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Cost / Plate (₹)</label>
                  <input
                    type="number"
                    value={editingDish.costPerPlateEstimate}
                    onChange={e => setEditingDish({ ...editingDish, costPerPlateEstimate: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Ustaad Cooking Technique</label>
                <textarea
                  rows={2}
                  value={editingDish.secretTechnique}
                  onChange={e => setEditingDish({ ...editingDish, secretTechnique: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingDish(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-900 text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteDishId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-extrabold text-base text-gray-900">Confirm Deletion</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove this dish recipe from the catalogue?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteDishId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteDish(deleteDishId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
              >
                Delete Recipe
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
