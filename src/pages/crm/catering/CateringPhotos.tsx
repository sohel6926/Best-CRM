import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Camera, Image, Sparkles, Plus, Share2, 
  ExternalLink, CheckCircle2, Eye, Filter, Heart,
  Edit3, Trash2, X, Save
} from 'lucide-react';

interface PhotoItem {
  id: string;
  title: string;
  category: 'Wedding Buffets' | 'Live Counters' | 'Royal Plating' | 'Dessert Extravaganza';
  dishHighlights: string;
  platesScale: string;
  tags: string[];
  views: number;
}

const INITIAL_PHOTOS: PhotoItem[] = [
  {
    id: 'PH-101',
    title: 'Grand Telugu Royal Wedding Buffet Counter',
    category: 'Wedding Buffets',
    dishHighlights: 'Live Brass Handi Pulao, 12 Traditional Podi Display, Avakaya Jaadi counter',
    platesScale: '1,600 Plates • N Convention',
    tags: ['Traditional', 'Brass Degs', 'Royal'],
    views: 340,
  },
  {
    id: 'PH-102',
    title: 'Interactive Live Jalebi & Rabdi Tawa Counter',
    category: 'Live Counters',
    dishHighlights: 'Hot Golden Kesar Jalebis served on earthen clay kulhads with thickened rabdi',
    platesScale: '800 Guests • Fort Grand',
    tags: ['Live Sweet', 'Clay Kulhad', 'Crowd Favorite'],
    views: 520,
  },
  {
    id: 'PH-103',
    title: 'VIP 24-Course Silver Thali Banquet Plating',
    category: 'Royal Plating',
    dishHighlights: 'Silver katoris with Gutti Vankaya, Pulao, Ghee Podi, Kheer & Paan Shots',
    platesScale: '150 VIP Dignitaries',
    tags: ['Silver Service', 'Fine Dining', 'Sit-down'],
    views: 290,
  },
  {
    id: 'PH-104',
    title: 'Artisan Hyderabadi Dessert & Paan Studio',
    category: 'Dessert Extravaganza',
    dishHighlights: 'Double Ka Meetha, Apricot Delight, Badam Halwa & Flambéed Malpua',
    platesScale: '1,200 Plates • Hitex Hall 2',
    tags: ['Desserts', 'Flambé', 'Luxury'],
    views: 410,
  },
];

export const CateringPhotos: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [photos, setPhotos] = useSyncedCrmState<PhotoItem>('catering-crm', 'photos', INITIAL_PHOTOS);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<PhotoItem | null>(null);
  const [deletePhotoId, setDeletePhotoId] = useState<string | null>(null);

  const [newPhoto, setNewPhoto] = useState({
    title: '',
    category: 'Wedding Buffets' as PhotoItem['category'],
    dishHighlights: '',
    platesScale: '',
    tagsString: 'Royal, Traditional',
  });

  const handleAddPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhoto.title.trim()) return;

    const created: PhotoItem = {
      id: `PH-${photos.length + 101}`,
      title: newPhoto.title,
      category: newPhoto.category,
      dishHighlights: newPhoto.dishHighlights || 'Exquisite setup presentation',
      platesScale: newPhoto.platesScale || '500 Plates',
      tags: newPhoto.tagsString.split(',').map(t => t.trim()).filter(Boolean),
      views: 0,
    };

    setPhotos(prev => [created, ...prev]);
    setShowAddModal(false);
    setNewPhoto({
      title: '',
      category: 'Wedding Buffets',
      dishHighlights: '',
      platesScale: '',
      tagsString: 'Royal, Traditional',
    });
    onNotify?.(`Photo showcase "${created.title}" added to portfolio!`);
  };

  const handleUpdatePhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;

    setPhotos(prev => prev.map(p => p.id === editingPhoto.id ? editingPhoto : p));
    setEditingPhoto(null);
    onNotify?.(`Portfolio item "${editingPhoto.title}" updated!`);
  };

  const handleDeletePhoto = (id: string) => {
    const p = photos.find(item => item.id === id);
    setPhotos(prev => prev.filter(item => item.id !== id));
    setDeletePhotoId(null);
    onNotify?.(`Removed "${p?.title || id}" from portfolio.`);
  };

  const filtered = photos.filter(p => activeCategory === 'ALL' || p.category === activeCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Client Sales Presentation</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Food Photos & High-Res Portfolio Showcase</h2>
          <p className="text-xs text-[#64748B]">
            Present authentic buffet setups, live counters & silver thali banquets to prospective wedding clients.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>+ Upload Photo</span>
          </button>
          <button
            type="button"
            onClick={() => onNotify?.('WhatsApp digital portfolio link copied to clipboard!')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share Portfolio with Client</span>
          </button>
        </div>
      </div>

      {/* Categories Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['ALL', 'Wedding Buffets', 'Live Counters', 'Royal Plating', 'Dessert Extravaganza'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              activeCategory === cat
                ? 'bg-[#5B21B6] text-white shadow-xs'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Photo Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-3">
            <div className="h-44 rounded-xl bg-gradient-to-br from-purple-100 via-indigo-50 to-amber-50 flex flex-col items-center justify-center border border-purple-100 relative group overflow-hidden">
              <Camera className="h-10 w-10 text-[#5B21B6]/50 mb-2" />
              <span className="text-xs font-extrabold text-[#1E1B4B]">{item.title}</span>
              <span className="text-[11px] text-gray-500">{item.platesScale}</span>
              <span className="absolute top-3 right-3 flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-sm text-[10px] font-bold text-[#5B21B6] shadow-xs">
                  {item.category}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingPhoto(item)}
                  className="p-1 bg-white/90 hover:bg-white text-[#5B21B6] rounded-md shadow-xs"
                  title="Edit Photo"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeletePhotoId(item.id)}
                  className="p-1 bg-white/90 hover:bg-white text-red-600 rounded-md shadow-xs"
                  title="Delete Photo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            </div>

            <div>
              <h4 className="font-extrabold text-sm text-[#1E1B4B]">{item.title}</h4>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">{item.dishHighlights}</p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
              <div className="flex items-center gap-1.5 flex-wrap">
                {item.tags.map(t => (
                  <span key={t} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">
                    #{t}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNotify?.(`Generated client quote deck slide for ${item.title}!`)}
                className="font-bold text-[#5B21B6] hover:underline"
              >
                Add to Quote Deck →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Photo Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleAddPhoto} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Upload Portfolio Showcase</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Showcase Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Nawabi Dastarkhwan Setup"
                  value={newPhoto.title}
                  onChange={e => setNewPhoto({ ...newPhoto, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={newPhoto.category}
                    onChange={e => setNewPhoto({ ...newPhoto, category: e.target.value as PhotoItem['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Wedding Buffets">Wedding Buffets</option>
                    <option value="Live Counters">Live Counters</option>
                    <option value="Royal Plating">Royal Plating</option>
                    <option value="Dessert Extravaganza">Dessert Extravaganza</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Plates Scale / Venue</label>
                  <input
                    type="text"
                    placeholder="e.g. 1,000 Plates • Taj Krishna"
                    value={newPhoto.platesScale}
                    onChange={e => setNewPhoto({ ...newPhoto, platesScale: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Dish Highlights / Presentation Notes</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Handi Biryani with silver leaf, live warqi paratha counter"
                  value={newPhoto.dishHighlights}
                  onChange={e => setNewPhoto({ ...newPhoto, dishHighlights: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Royal, Handi, Biryani, Traditional"
                  value={newPhoto.tagsString}
                  onChange={e => setNewPhoto({ ...newPhoto, tagsString: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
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
                className="px-4 py-2 bg-amber-500 text-purple-950 rounded-xl text-xs font-bold hover:bg-amber-400"
              >
                Add Showcase
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Photo Modal */}
      {editingPhoto && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <form onSubmit={handleUpdatePhoto} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-[#1E1B4B] text-lg">Edit Portfolio Showcase</h3>
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Showcase Title</label>
                <input
                  type="text"
                  required
                  value={editingPhoto.title}
                  onChange={e => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={editingPhoto.category}
                    onChange={e => setEditingPhoto({ ...editingPhoto, category: e.target.value as PhotoItem['category'] })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  >
                    <option value="Wedding Buffets">Wedding Buffets</option>
                    <option value="Live Counters">Live Counters</option>
                    <option value="Royal Plating">Royal Plating</option>
                    <option value="Dessert Extravaganza">Dessert Extravaganza</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Plates Scale</label>
                  <input
                    type="text"
                    value={editingPhoto.platesScale}
                    onChange={e => setEditingPhoto({ ...editingPhoto, platesScale: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Dish Highlights</label>
                <textarea
                  rows={2}
                  required
                  value={editingPhoto.dishHighlights}
                  onChange={e => setEditingPhoto({ ...editingPhoto, dishHighlights: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl text-xs font-bold hover:bg-purple-800 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Showcase
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletePhotoId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-red-600 text-lg flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Remove Showcase Item?
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to remove this photo from your client presentation portfolio?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletePhotoId(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeletePhoto(deletePhotoId)}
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
