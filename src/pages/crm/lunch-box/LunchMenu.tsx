import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Utensils, Calendar, Sparkles, Send, Flame, 
  CheckCircle2, Share2, Info, ChevronRight, Apple, Plus, Edit3, Trash2, X
} from 'lucide-react';

interface DayMenu {
  id: string;
  day: string;
  theme: string;
  vegSabzi: string;
  dal: string;
  bread: string;
  rice: string;
  dessertOrSalad: string;
  nonVegSpecial?: string;
  calories: number;
  protein: string;
}

const INITIAL_SCHEDULE: DayMenu[] = [
  {
    id: 'MENU-01',
    day: 'Monday',
    theme: 'Pind De Swaad (North Comfort)',
    vegSabzi: 'Paneer Butter Masala & Aloo Gobi Matar',
    dal: 'Dal Tadka (Yellow Lentil tempered with Cumin & Ghee)',
    bread: '3 Soft Whole Wheat Phulkas',
    rice: 'Steamed Sona Masoori Rice',
    dessertOrSalad: 'Cucumber-Carrot Crunch Salad + Sweet Gulab Jamun',
    calories: 620,
    protein: '19g Protein',
  },
  {
    id: 'MENU-02',
    day: 'Tuesday',
    theme: 'Godavari Ruchulu (Andhra Flavors)',
    vegSabzi: 'Gutti Vankaya (Stuffed Brinjal Curry) & Dondakaya Fry',
    dal: 'Tomato Pappu with Ghee & Crispy Appadam',
    bread: '2 Fresh Jowar Rotis (Gluten-Free)',
    rice: 'Bagara Rice with Fried Onions',
    dessertOrSalad: 'Homemade Lemon Pickle + Sweet Semiya Payasam',
    calories: 590,
    protein: '16g Protein',
  },
  {
    id: 'MENU-03',
    day: 'Wednesday',
    theme: 'Royal Feast Day (Non-Veg Optional)',
    vegSabzi: 'Shahi Paneer Korma & Methi Chaman',
    dal: 'Dal Makhani Slow-cooked Overnight',
    bread: '3 Ghee Phulkas',
    rice: 'Jeera Samba Basmati Rice',
    dessertOrSalad: 'Fresh Mint Raita + Roasted Papad',
    nonVegSpecial: 'Telangana Kodi Kura (Homestyle Chicken Curry 200g)',
    calories: 680,
    protein: '28g (Non-Veg) / 22g (Veg)',
  },
  {
    id: 'MENU-04',
    day: 'Thursday',
    theme: 'Sattvik & Wholesome (Light Day)',
    vegSabzi: 'Kadai Bhindi & Lauki Chana Dal Dry Sabzi',
    dal: 'Moong Dal Tadka with Hing & Ginger',
    bread: '3 Multigrain Rotis (Oats + Wheat)',
    rice: 'Steamed Brown Rice / White Rice Option',
    dessertOrSalad: 'Boiled Chana Sprouts Salad with Lemon Dressing',
    calories: 540,
    protein: '18g Protein',
  },
  {
    id: 'MENU-05',
    day: 'Friday',
    theme: 'Coastal & Biryani Day',
    vegSabzi: 'Mushroom Pepper Fry & Mirchi Ka Salan',
    dal: 'Khatti Dal (Hyderabadi Tamarind Dal)',
    bread: '2 Butter Naanette / Phulkas',
    rice: 'Vegetable Dum Biryani with Saffron',
    dessertOrSalad: 'Onion-Tomato Raita + Double Ka Meetha',
    nonVegSpecial: 'Hyderabadi Mutton Curry (Tender Goat Meat in Rich Gravy)',
    calories: 740,
    protein: '31g (Non-Veg) / 20g (Veg)',
  },
];

export const LunchMenu: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [schedule, setSchedule] = useSyncedCrmState<DayMenu>('lunch-box-crm', 'menu', INITIAL_SCHEDULE);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMenu, setEditingMenu] = useState<DayMenu | null>(null);
  const [deleteMenuId, setDeleteMenuId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<DayMenu>>({
    day: 'Saturday',
    theme: 'Weekend Special',
    vegSabzi: 'Mix Veg Curry',
    dal: 'Dal Fry',
    bread: '3 Phulkas',
    rice: 'Steamed Rice',
    dessertOrSalad: 'Salad + Sweet',
    calories: 600,
    protein: '18g Protein',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.day || !formData.theme) return;
    const item: DayMenu = {
      id: `MENU-0${schedule.length + 1}`,
      day: formData.day || '',
      theme: formData.theme || '',
      vegSabzi: formData.vegSabzi || '',
      dal: formData.dal || '',
      bread: formData.bread || '',
      rice: formData.rice || '',
      dessertOrSalad: formData.dessertOrSalad || '',
      nonVegSpecial: formData.nonVegSpecial,
      calories: Number(formData.calories) || 600,
      protein: formData.protein || '18g Protein',
    };
    setSchedule([...schedule, item]);
    setShowAddModal(false);
    onNotify?.(`Menu for ${item.day} added!`);
    setFormData({
      day: 'Saturday',
      theme: 'Weekend Special',
      vegSabzi: 'Mix Veg Curry',
      dal: 'Dal Fry',
      bread: '3 Phulkas',
      rice: 'Steamed Rice',
      dessertOrSalad: 'Salad + Sweet',
      calories: 600,
      protein: '18g Protein',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMenu) return;
    setSchedule(schedule.map(s => s.id === editingMenu.id ? editingMenu : s));
    onNotify?.(`Menu for ${editingMenu.day} updated!`);
    setEditingMenu(null);
  };

  const handleDelete = () => {
    if (!deleteMenuId) return;
    setSchedule(schedule.filter(s => s.id !== deleteMenuId));
    onNotify?.(`Day menu entry removed!`);
    setDeleteMenuId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Curated 4-Week Rotation</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Weekly Rotating Thali Schedule</h2>
          <p className="text-xs text-[#64748B]">
            Balanced macronutrients, home-style variety, gluten-free options and corporate menu broadcasting.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Day Menu</span>
          </button>
          <button
            type="button"
            onClick={() => onNotify?.('Menu broadcasted to WhatsApp community!')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 text-[#5B21B6] hover:bg-purple-100 text-xs font-bold transition cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Broadcast Menu</span>
          </button>
        </div>
      </div>

      {/* Day Cards */}
      <div className="space-y-4">
        {schedule.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-purple-100 text-[#5B21B6] font-extrabold rounded-xl text-xs">
                  {item.day}
                </span>
                <h3 className="font-extrabold text-sm text-[#1E1B4B]">{item.theme}</h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-500">{item.calories} kcal • {item.protein}</span>
                <button
                  onClick={() => setEditingMenu(item)}
                  className="p-1 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                  title="Edit Day"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setDeleteMenuId(item.id)}
                  className="p-1 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Delete Day"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-xl">
                <span className="text-gray-400 block text-[10px] font-bold uppercase">Main Veg Sabzi</span>
                <p className="font-semibold text-gray-800 mt-0.5">{item.vegSabzi}</p>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl">
                <span className="text-gray-400 block text-[10px] font-bold uppercase">Dal / Sambar</span>
                <p className="font-semibold text-gray-800 mt-0.5">{item.dal}</p>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl">
                <span className="text-gray-400 block text-[10px] font-bold uppercase">Breads & Grains</span>
                <p className="font-semibold text-gray-800 mt-0.5">{item.bread} • {item.rice}</p>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl">
                <span className="text-gray-400 block text-[10px] font-bold uppercase">Salad / Sweet</span>
                <p className="font-semibold text-gray-800 mt-0.5">{item.dessertOrSalad}</p>
              </div>
            </div>

            {item.nonVegSpecial && (
              <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl flex items-center justify-between text-xs">
                <span className="font-bold text-amber-900">Non-Veg Special: {item.nonVegSpecial}</span>
                <span className="text-[10px] font-extrabold uppercase bg-amber-200 text-amber-900 px-2 py-0.5 rounded-md">Optional Add-on</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Add Day Menu</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Day</label>
                  <input
                    type="text"
                    required
                    value={formData.day}
                    onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. Saturday"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Theme</label>
                  <input
                    type="text"
                    required
                    value={formData.theme}
                    onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                    placeholder="e.g. South Indian Thali"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Veg Sabzi</label>
                  <input
                    type="text"
                    required
                    value={formData.vegSabzi}
                    onChange={(e) => setFormData({ ...formData, vegSabzi: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Dal / Sambar</label>
                  <input
                    type="text"
                    required
                    value={formData.dal}
                    onChange={(e) => setFormData({ ...formData, dal: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Bread</label>
                  <input
                    type="text"
                    required
                    value={formData.bread}
                    onChange={(e) => setFormData({ ...formData, bread: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rice</label>
                  <input
                    type="text"
                    required
                    value={formData.rice}
                    onChange={(e) => setFormData({ ...formData, rice: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Dessert / Salad</label>
                <input
                  type="text"
                  required
                  value={formData.dessertOrSalad}
                  onChange={(e) => setFormData({ ...formData, dessertOrSalad: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Non-Veg Special (Optional)</label>
                <input
                  type="text"
                  value={formData.nonVegSpecial || ''}
                  onChange={(e) => setFormData({ ...formData, nonVegSpecial: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Andhra Chicken Fry"
                />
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
                  Save Day Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingMenu && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Menu ({editingMenu.day})</h3>
              <button onClick={() => setEditingMenu(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Day</label>
                  <input
                    type="text"
                    required
                    value={editingMenu.day}
                    onChange={(e) => setEditingMenu({ ...editingMenu, day: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Theme</label>
                  <input
                    type="text"
                    required
                    value={editingMenu.theme}
                    onChange={(e) => setEditingMenu({ ...editingMenu, theme: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Veg Sabzi</label>
                  <input
                    type="text"
                    required
                    value={editingMenu.vegSabzi}
                    onChange={(e) => setEditingMenu({ ...editingMenu, vegSabzi: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Dal / Sambar</label>
                  <input
                    type="text"
                    required
                    value={editingMenu.dal}
                    onChange={(e) => setEditingMenu({ ...editingMenu, dal: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Bread</label>
                  <input
                    type="text"
                    required
                    value={editingMenu.bread}
                    onChange={(e) => setEditingMenu({ ...editingMenu, bread: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Rice</label>
                  <input
                    type="text"
                    required
                    value={editingMenu.rice}
                    onChange={(e) => setEditingMenu({ ...editingMenu, rice: e.target.value })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Dessert / Salad</label>
                <input
                  type="text"
                  required
                  value={editingMenu.dessertOrSalad}
                  onChange={(e) => setEditingMenu({ ...editingMenu, dessertOrSalad: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Non-Veg Special (Optional)</label>
                <input
                  type="text"
                  value={editingMenu.nonVegSpecial || ''}
                  onChange={(e) => setEditingMenu({ ...editingMenu, nonVegSpecial: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingMenu(null)}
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
      {deleteMenuId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Remove Day Menu</h3>
            <p className="text-xs text-gray-600">
              Are you sure you want to delete this day schedule?
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteMenuId(null)}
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
