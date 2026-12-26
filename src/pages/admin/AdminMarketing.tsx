import React, { useEffect, useState } from 'react';
import { 
  Megaphone, DollarSign, TrendingUp, Calendar, Target, 
  Sparkles, CheckCircle2, ArrowUpRight, BarChart3, Plus, Download, Edit3, Trash2, X
} from 'lucide-react';
import { apiRequest } from '../../lib/api';

interface AdCampaign {
  id: string;
  code?: string;
  channel: 'Meta (Instagram & Facebook)' | 'Google Ads (Local Search)' | 'WhatsApp API Broadcast';
  campaignName: string;
  monthlyBudget: number;
  actualSpend: number;
  leadsGenerated: number;
  conversions: number;
  costPerLead: number;
  roas: string;
  status: 'Active' | 'Optimizing' | 'Paused';
}

const DEMO_CAMPAIGNS: AdCampaign[] = [
  { id: 'CMP-101', code: 'META-CAT-01', channel: 'Meta (Instagram & Facebook)', campaignName: 'Wedding Catering CRM Launch Ads', monthlyBudget: 35000, actualSpend: 24500, leadsGenerated: 185, conversions: 24, costPerLead: 132, roas: '6.4x', status: 'Active' },
  { id: 'CMP-102', code: 'GADS-HST-02', channel: 'Google Ads (Local Search)', campaignName: 'Hostel & PG Management Software Search', monthlyBudget: 25000, actualSpend: 19200, leadsGenerated: 112, conversions: 16, costPerLead: 171, roas: '5.1x', status: 'Active' },
  { id: 'CMP-103', code: 'WA-PICK-03', channel: 'WhatsApp API Broadcast', campaignName: 'Pickle & Karam-Podi Business Owners', monthlyBudget: 12000, actualSpend: 8400, leadsGenerated: 94, conversions: 14, costPerLead: 89, roas: '7.2x', status: 'Optimizing' },
];

export const AdminMarketing: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ads' | 'calendar'>('ads');
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const [campaigns, setCampaigns] = useState<AdCampaign[]>(DEMO_CAMPAIGNS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void apiRequest<{ campaigns: AdCampaign[] }>('/api/admin/marketing')
      .then((res) => {
        if (active && Array.isArray(res.campaigns) && res.campaigns.length > 0) {
          setCampaigns(res.campaigns);
        }
      })
      .catch((err) => {
        if (active) notify(err instanceof Error ? err.message : 'Failed to load campaigns');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<AdCampaign | null>(null);
  const [deleteCampaignId, setDeleteCampaignId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<AdCampaign, 'id' | 'costPerLead'>>({
    channel: 'Meta (Instagram & Facebook)',
    campaignName: '',
    monthlyBudget: 25000,
    actualSpend: 15000,
    leadsGenerated: 100,
    conversions: 15,
    roas: '5.5x',
    status: 'Active'
  });

  const handleOpenAdd = () => {
    setFormData({
      channel: 'Meta (Instagram & Facebook)',
      campaignName: '',
      monthlyBudget: 25000,
      actualSpend: 15000,
      leadsGenerated: 100,
      conversions: 15,
      roas: '5.5x',
      status: 'Active'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (c: AdCampaign) => {
    setEditingCampaign(c);
    setFormData({
      channel: c.channel,
      campaignName: c.campaignName,
      monthlyBudget: c.monthlyBudget,
      actualSpend: c.actualSpend,
      leadsGenerated: c.leadsGenerated,
      conversions: c.conversions,
      roas: c.roas,
      status: c.status
    });
  };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.campaignName.trim()) return;
    try {
      const res = await apiRequest<{ campaign: AdCampaign }>('/api/admin/marketing', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          monthlyBudget: Number(formData.monthlyBudget),
          actualSpend: Number(formData.actualSpend),
          leadsGenerated: Number(formData.leadsGenerated) || 0,
          conversions: Number(formData.conversions) || 0,
        }),
      });
      setCampaigns((prev) => [res.campaign, ...prev]);
      setShowAddModal(false);
      notify(`Ad Campaign "${res.campaign.campaignName}" created!`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create campaign');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign || !formData.campaignName.trim()) return;
    try {
      const res = await apiRequest<{ campaign: AdCampaign }>(
        `/api/admin/marketing/${encodeURIComponent(editingCampaign.id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            ...formData,
            monthlyBudget: Number(formData.monthlyBudget),
            actualSpend: Number(formData.actualSpend),
            leadsGenerated: Number(formData.leadsGenerated) || 0,
            conversions: Number(formData.conversions) || 0,
          }),
        },
      );
      setCampaigns((prev) => prev.map((c) => (c.id === res.campaign.id ? res.campaign : c)));
      setEditingCampaign(null);
      notify(`Campaign ${res.campaign.code || res.campaign.id} updated!`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update campaign');
    }
  };

  const handleDelete = async () => {
    if (!deleteCampaignId) return;
    const c = campaigns.find((x) => x.id === deleteCampaignId);
    try {
      await apiRequest(`/api/admin/marketing/${encodeURIComponent(deleteCampaignId)}`, {
        method: 'DELETE',
      });
      setCampaigns((prev) => prev.filter((x) => x.id !== deleteCampaignId));
      setDeleteCampaignId(null);
      notify(`Campaign ${c?.campaignName || deleteCampaignId} deleted.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete campaign');
    }
  };

  return (
    <div className="space-y-6">
      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl shadow-xs flex items-center justify-between animate-in fade-in">
          <span>{notification}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Megaphone className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Growth Marketing & Ad Spend Tracking</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Meta Ads (Instagram / FB), Google Search PPC, and WhatsApp API broadcasts.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Campaign</span>
        </button>
      </div>

      {/* Campaigns Grid */}
      {loading && campaigns.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center text-xs text-gray-500">
          Loading marketing campaigns...
        </div>
      ) : campaigns.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center text-xs text-gray-500">
          No marketing campaigns yet. Click &ldquo;Add Campaign&rdquo; to create your first campaign.
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {campaigns.map(c => (
          <div key={c.id} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                  {c.code || c.id}
                </span>
                <h3 className="font-extrabold text-sm text-[#1E1B4B] mt-1">{c.campaignName}</h3>
                <p className="text-xs text-gray-500">{c.channel}</p>
              </div>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                c.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {c.status}
              </span>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">Spend:</span>
                <span className="font-bold text-gray-900">₹{c.actualSpend.toLocaleString('en-IN')} / ₹{c.monthlyBudget.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Leads:</span>
                <span className="font-bold text-emerald-700">{c.leadsGenerated} leads (₹{c.costPerLead}/lead)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">ROAS:</span>
                <span className="font-extrabold text-[#5B21B6]">{c.roas}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-100">
              <span className="text-gray-400 text-[11px]">{c.conversions} Conversions</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(c)}
                  className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-50 rounded-lg transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteCampaignId(c.id)}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Add / Edit Modal */}
      {(showAddModal || editingCampaign) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingCampaign ? 'Edit Campaign' : 'New Ad Campaign'}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingCampaign(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={editingCampaign ? handleSaveEdit : handleSaveAdd} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Campaign Name</label>
                <input
                  type="text"
                  required
                  value={formData.campaignName}
                  onChange={e => setFormData({ ...formData, campaignName: e.target.value })}
                  placeholder="e.g. Wedding Season Muhurtham Leads"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Channel</label>
                <select
                  value={formData.channel}
                  onChange={e => setFormData({ ...formData, channel: e.target.value as any })}
                  className="w-full mt-1 p-2 border rounded-xl"
                >
                  <option value="Meta (Instagram & Facebook)">Meta (Instagram & Facebook)</option>
                  <option value="Google Ads (Local Search)">Google Ads (Local Search)</option>
                  <option value="WhatsApp API Broadcast">WhatsApp API Broadcast</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Monthly Budget (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.monthlyBudget}
                    onChange={e => setFormData({ ...formData, monthlyBudget: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Actual Spend (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.actualSpend}
                    onChange={e => setFormData({ ...formData, actualSpend: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Leads Generated</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.leadsGenerated}
                    onChange={e => setFormData({ ...formData, leadsGenerated: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Conversions</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.conversions}
                    onChange={e => setFormData({ ...formData, conversions: Number(e.target.value) })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">ROAS</label>
                  <input
                    type="text"
                    value={formData.roas}
                    onChange={e => setFormData({ ...formData, roas: e.target.value })}
                    placeholder="e.g. 6.2x"
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full mt-1 p-2 border rounded-xl"
                  >
                    <option value="Active">Active</option>
                    <option value="Optimizing">Optimizing</option>
                    <option value="Paused">Paused</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingCampaign(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteCampaignId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Campaign</h3>
            <p className="text-gray-600">Remove campaign <span className="font-bold text-gray-900">{campaigns.find(c => c.id === deleteCampaignId)?.campaignName}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCampaignId(null)}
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
