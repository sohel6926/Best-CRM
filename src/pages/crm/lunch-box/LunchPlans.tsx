import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { PaginatedTable } from '../../../components/PaginatedTable';
import { 
  Calendar, CheckCircle2, Search, Plus, Tag, 
  Utensils, Users, DollarSign, ArrowRight, ShieldCheck, Download, Edit3, Trash2, X
} from 'lucide-react';

interface MealPlan {
  id: string;
  name: string;
  duration: 'Weekly (5 Days)' | 'Monthly (22 Days)' | 'Monthly (26 Days)' | 'Daily Trial';
  dietType: 'Pure Veg' | 'Non-Veg (3 Days/wk)' | 'Diet / High Protein' | 'South Indian Traditional';
  mealTiming: 'Lunch Only' | 'Dinner Only' | 'Lunch + Dinner';
  price: number;
  perMealCost: number;
  activeSubscribers: number;
  features: string[];
}

export const LunchPlans: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MealPlan | null>(null);
  const [deletePlanId, setDeletePlanId] = useState<string | null>(null);

  const [plans, setPlans] = useSyncedCrmState<MealPlan>('lunch-box-crm', 'plans', [
    {
      id: 'PLN-01',
      name: 'Homestyle Standard Veg Lunch',
      duration: 'Monthly (22 Days)',
      dietType: 'Pure Veg',
      mealTiming: 'Lunch Only',
      price: 2400,
      perMealCost: 109,
      activeSubscribers: 64,
      features: ['3 Ghee Phulkas or Steamed Rice', 'Dal Tadka / Sambar', 'Seasonal Dry Sabzi', 'Curd & Salad']
    },
    {
      id: 'PLN-02',
      name: 'Executive Non-Veg Power Meal',
      duration: 'Monthly (22 Days)',
      dietType: 'Non-Veg (3 Days/wk)',
      mealTiming: 'Lunch Only',
      price: 3200,
      perMealCost: 145,
      activeSubscribers: 32,
      features: ['Chicken Curry / Egg Curry (3x/wk)', 'Ghee Rotis + Flavored Rice', 'High Protein Dal', 'Spiced Buttermilk']
    },
    {
      id: 'PLN-03',
      name: 'Health & Calorie-Counted Millet Box',
      duration: 'Monthly (22 Days)',
      dietType: 'Diet / High Protein',
      mealTiming: 'Lunch Only',
      price: 3600,
      perMealCost: 163,
      activeSubscribers: 28,
      features: ['Foxtail / Kodo Millet Bowl', 'Grilled Tofu / Paneer Tikka', 'Sprouted Moong Salad', 'Flaxseed Raita']
    },
    {
      id: 'PLN-04',
      name: 'South Indian Andhra Traditional Thali',
      duration: 'Monthly (26 Days)',
      dietType: 'South Indian Traditional',
      mealTiming: 'Lunch Only',
      price: 2900,
      perMealCost: 111,
      activeSubscribers: 45,
      features: ['Authentic Pappu & Pulusu', '2 Veg Curries + Fry', 'Ghee + Podi + Appadam', 'Fresh Curd & Majjiga']
    }
  ]);

  const [formData, setFormData] = useState<Partial<MealPlan>>({
    name: '',
    duration: 'Monthly (22 Days)',
    dietType: 'Pure Veg',
    mealTiming: 'Lunch Only',
    price: 2500,
    perMealCost: 115,
    activeSubscribers: 10,
    features: ['3 Phulkas', 'Dal Tadka', 'Seasonal Sabzi', 'Curd & Salad'],
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    const newP: MealPlan = {
      id: `PLN-0${plans.length + 1}`,
      name: formData.name || '',
      duration: formData.duration as any || 'Monthly (22 Days)',
      dietType: formData.dietType as any || 'Pure Veg',
      mealTiming: formData.mealTiming as any || 'Lunch Only',
      price: Number(formData.price) || 2500,
      perMealCost: Number(formData.perMealCost) || 115,
      activeSubscribers: Number(formData.activeSubscribers) || 0,
      features: Array.isArray(formData.features) ? formData.features : ['Wholesome Meal', 'Fresh Daily'],
    };
    setPlans([...plans, newP]);
    setShowAddModal(false);
    onNotify?.(`Meal plan ${newP.name} created!`);
    setFormData({
      name: '',
      duration: 'Monthly (22 Days)',
      dietType: 'Pure Veg',
      mealTiming: 'Lunch Only',
      price: 2500,
      perMealCost: 115,
      activeSubscribers: 10,
      features: ['3 Phulkas', 'Dal Tadka', 'Seasonal Sabzi', 'Curd & Salad'],
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    setPlans(plans.map(p => p.id === editingPlan.id ? editingPlan : p));
    onNotify?.(`Plan ${editingPlan.name} updated!`);
    setEditingPlan(null);
  };

  const handleDelete = () => {
    if (!deletePlanId) return;
    setPlans(plans.filter(p => p.id !== deletePlanId));
    onNotify?.(`Plan ${deletePlanId} deleted!`);
    setDeletePlanId(null);
  };

  const filtered = plans.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.dietType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Recurring Subscriptions</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Tiffin Subscription Plans & Pricing</h2>
          <p className="text-xs text-[#64748B]">
            Configure fixed 22-day corporate packages, calorie-counted bowls, trial days and auto-debit pricing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Plan</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Available Plans</span>
          <p className="text-2xl font-black text-[#5B21B6] mt-1">{plans.length} Tiers</p>
          <span className="text-[11px] text-emerald-600 font-semibold">100% Active</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Total Plan Members</span>
          <p className="text-2xl font-black text-gray-900 mt-1">
            {plans.reduce((acc, p) => acc + p.activeSubscribers, 0)} Subscribers
          </p>
          <span className="text-[11px] text-gray-500">Across 4 tech parks</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Average Monthly Ticket</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            ₹{plans.length > 0 ? Math.round(plans.reduce((acc, p) => acc + p.price, 0) / plans.length).toLocaleString('en-IN') : 0} / Sub
          </p>
          <span className="text-[11px] text-gray-500">Includes thermal packaging</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Cost Per Meal Average</span>
          <p className="text-2xl font-black text-blue-600 mt-1">
            ₹{plans.length > 0 ? Math.round(plans.reduce((acc, p) => acc + p.perMealCost, 0) / plans.length).toLocaleString('en-IN') : 0} / Box
          </p>
          <span className="text-[11px] text-blue-700 font-medium">Balanced margin</span>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative w-full sm:w-80">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search meal plan by name or diet type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#5B21B6]"
        />
      </div>

      {/* Plans Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-x-auto">
        <PaginatedTable defaultPageSize={5} className="w-full text-left border-collapse min-w-[950px]">
          <thead>
            <tr className="bg-purple-50/70 text-[11px] font-extrabold text-[#5B21B6] uppercase tracking-wider border-b border-[#E2E8F0]">
              <th className="py-3 px-4">Plan &amp; Duration</th>
              <th className="py-3 px-4">Diet &amp; Meal Timing</th>
              <th className="py-3 px-4">Price &amp; Per Meal</th>
              <th className="py-3 px-4">Subscribers</th>
              <th className="py-3 px-4">Included Features</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  No meal plans match your search.
                </td>
              </tr>
            ) : (
              filtered.map((plan) => (
                <tr key={plan.id} className="hover:bg-purple-50/20 transition align-top">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="text-[10px] font-mono font-bold text-[#5B21B6] bg-purple-50 px-2 py-0.5 rounded-md">
                      {plan.id} • {plan.duration}
                    </span>
                    <p className="font-extrabold text-[#1E1B4B] mt-1">{plan.name}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-bold text-gray-800">{plan.dietType}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">{plan.mealTiming}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-black text-[#5B21B6]">₹{plan.price}</p>
                    <p className="text-[11px] text-gray-600 mt-0.5">₹{plan.perMealCost} / meal</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap font-extrabold text-[#5B21B6]">
                    {plan.activeSubscribers} Users
                  </td>
                  <td className="py-3.5 px-4 max-w-[260px]">
                    <ul className="space-y-0.5">
                      {plan.features.map((f, i) => (
                        <li key={i} className="flex items-center gap-1 text-[11px] text-gray-600">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingPlan(plan)}
                        className="p-1.5 text-gray-500 hover:text-purple-700 rounded-lg hover:bg-purple-50 cursor-pointer"
                        title="Edit Plan"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletePlanId(plan.id)}
                        className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                        title="Delete Plan"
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
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Create Meal Plan</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Plan Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Keto High-Protein Plan"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Duration</label>
                  <select
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Weekly (5 Days)">Weekly (5 Days)</option>
                    <option value="Monthly (22 Days)">Monthly (22 Days)</option>
                    <option value="Monthly (26 Days)">Monthly (26 Days)</option>
                    <option value="Daily Trial">Daily Trial</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Diet Type</label>
                  <select
                    value={formData.dietType}
                    onChange={(e) => setFormData({ ...formData, dietType: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Pure Veg">Pure Veg</option>
                    <option value="Non-Veg (3 Days/wk)">Non-Veg (3 Days/wk)</option>
                    <option value="Diet / High Protein">Diet / High Protein</option>
                    <option value="South Indian Traditional">South Indian Traditional</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Per Meal Cost (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.perMealCost}
                    onChange={(e) => setFormData({ ...formData, perMealCost: Number(e.target.value) })}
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
                  Save Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Plan ({editingPlan.name})</h3>
              <button onClick={() => setEditingPlan(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Plan Name</label>
                <input
                  type="text"
                  required
                  value={editingPlan.name}
                  onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingPlan.price}
                    onChange={(e) => setEditingPlan({ ...editingPlan, price: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Per Meal Cost (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingPlan.perMealCost}
                    onChange={(e) => setEditingPlan({ ...editingPlan, perMealCost: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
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
      {deletePlanId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Plan</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to remove plan <span className="font-bold text-gray-900">{deletePlanId}</span>?
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeletePlanId(null)}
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
