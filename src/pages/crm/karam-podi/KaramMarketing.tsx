import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Send, MessageSquare, Tag, Users, Sparkles, 
  Clock, CheckCircle2, AlertCircle, Plus, Calendar, Gift, Edit3, Trash2, X
} from 'lucide-react';

interface CampaignItem {
  id: string;
  name: string;
  audience: string;
  reachCount: number;
  openRate: string;
  dateSent: string;
  status: 'Sent' | 'Scheduled' | 'Draft';
  messagePreview: string;
}

export const KaramMarketing: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [activeTab, setActiveTab] = useState<'broadcasts' | 'coupons'>('broadcasts');
  const [showModal, setShowModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<CampaignItem | null>(null);
  const [deleteCampaignId, setDeleteCampaignId] = useState<string | null>(null);

  const [campaigns, setCampaigns] = useSyncedCrmState<CampaignItem>('karam-podi-crm', 'marketing', [
    {
      id: 'CMP-01',
      name: 'Weekend Gunpowder Feast Offer',
      audience: 'All Repeat Retail Buyers (2,450 Numbers)',
      reachCount: 2450,
      openRate: '88.4%',
      dateSent: '2026-11-27',
      status: 'Sent',
      messagePreview: 'Hot Idli with pure Ghee & Nalla Karam Podi! Get Flat 15% OFF on our 500g family pack this weekend. Use code GUNTUR15.'
    },
    {
      id: 'CMP-02',
      name: 'Automated 21-Day Pouch Reorder Alert',
      audience: 'Customers who bought 21 days ago',
      reachCount: 140,
      openRate: '92.1%',
      dateSent: 'Daily Trigger (11:00 AM)',
      status: 'Sent',
      messagePreview: 'Running low on your Vellulli Karam? Your jar was delivered 3 weeks ago. Tap here to refill in 1 click via WhatsApp!'
    },
    {
      id: 'CMP-03',
      name: 'Corporate Gifting Festive Brochure',
      audience: 'B2B Facilities & HR Managers (380 Leads)',
      reachCount: 380,
      openRate: '74.2%',
      dateSent: 'Scheduled for 05 Dec 2026',
      status: 'Scheduled',
      messagePreview: 'Gift artisanal Telangana Karam Podi gift boxes (Set of 4 brass-look jars) to your corporate employees this season.'
    }
  ]);

  const [formData, setFormData] = useState<Partial<CampaignItem>>({
    name: '',
    audience: 'All Retail Subscribers',
    reachCount: 1000,
    openRate: '85%',
    dateSent: '2026-11-30',
    status: 'Scheduled',
    messagePreview: '',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    const item: CampaignItem = {
      id: `CMP-0${campaigns.length + 1}`,
      name: formData.name || '',
      audience: formData.audience || 'All Subscribers',
      reachCount: Number(formData.reachCount) || 500,
      openRate: formData.openRate || '85%',
      dateSent: formData.dateSent || 'Today',
      status: formData.status as any || 'Scheduled',
      messagePreview: formData.messagePreview || 'Special offer!',
    };
    setCampaigns([...campaigns, item]);
    setShowModal(false);
    onNotify?.(`Broadcast campaign "${item.name}" created!`);
    setFormData({
      name: '',
      audience: 'All Retail Subscribers',
      reachCount: 1000,
      openRate: '85%',
      dateSent: '2026-11-30',
      status: 'Scheduled',
      messagePreview: '',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign) return;
    setCampaigns(campaigns.map(c => c.id === editingCampaign.id ? editingCampaign : c));
    onNotify?.(`Campaign "${editingCampaign.name}" updated!`);
    setEditingCampaign(null);
  };

  const handleDelete = () => {
    if (!deleteCampaignId) return;
    setCampaigns(campaigns.filter(c => c.id !== deleteCampaignId));
    onNotify?.(`Campaign deleted!`);
    setDeleteCampaignId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Direct WhatsApp Marketing</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">WhatsApp Broadcasts & Repeat Reorders</h2>
          <p className="text-xs text-[#64748B]">
            21-day automatic reorder reminders, weekend flash discount coupons and B2B corporate gift catalogues.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New WhatsApp Campaign</span>
          </button>
        </div>
      </div>

      {/* Campaigns Grid */}
      <div className="space-y-4">
        {campaigns.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-[#5B21B6]">
                  {c.id}
                </span>
                <h3 className="font-extrabold text-sm text-[#1E1B4B]">{c.name}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  c.status === 'Sent' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  {c.status}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingCampaign(c)}
                  className="p-1 text-gray-400 hover:text-purple-700 rounded-lg hover:bg-purple-50"
                  title="Edit Campaign"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteCampaignId(c.id)}
                  className="p-1 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Delete Campaign"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
              <span className="text-gray-400 block text-[10px] font-bold uppercase mb-1">Message Preview:</span>
              <p className="text-gray-700 italic font-medium">"{c.messagePreview}"</p>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-gray-500">Audience: <b>{c.audience}</b></span>
              <span className="text-emerald-700 font-bold">{c.openRate} Read Rate • {c.reachCount} Delivered</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">New WhatsApp Broadcast</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. Ugadi Festival Special Discount"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Target Audience</label>
                <input
                  type="text"
                  required
                  value={formData.audience}
                  onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="e.g. All Past Buyers"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Message Body</label>
                <textarea
                  rows={3}
                  required
                  value={formData.messagePreview}
                  onChange={(e) => setFormData({ ...formData, messagePreview: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                  placeholder="Enter message text..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Reach Estimate</label>
                  <input
                    type="number"
                    value={formData.reachCount}
                    onChange={(e) => setFormData({ ...formData, reachCount: Number(e.target.value) })}
                    className="w-full border rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full border rounded-lg p-2 bg-white"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Sent">Sent Immediately</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl font-bold shadow-xs"
                >
                  Launch Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingCampaign && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-lg text-gray-900">Edit Campaign</h3>
              <button onClick={() => setEditingCampaign(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={editingCampaign.name}
                  onChange={(e) => setEditingCampaign({ ...editingCampaign, name: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Audience</label>
                <input
                  type="text"
                  required
                  value={editingCampaign.audience}
                  onChange={(e) => setEditingCampaign({ ...editingCampaign, audience: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Message Body</label>
                <textarea
                  rows={3}
                  required
                  value={editingCampaign.messagePreview}
                  onChange={(e) => setEditingCampaign({ ...editingCampaign, messagePreview: e.target.value })}
                  className="w-full border rounded-lg p-2 font-medium"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingCampaign(null)}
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
      {deleteCampaignId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-900">Delete Campaign</h3>
            <p className="text-xs text-gray-600">Remove this broadcast campaign?</p>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setDeleteCampaignId(null)}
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
