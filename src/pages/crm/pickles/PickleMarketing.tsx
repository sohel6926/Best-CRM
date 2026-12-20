import React, { useState } from 'react';
import { useSyncedCrmState } from '../../../hooks/useSyncedCrmState';
import { 
  Send, MessageSquare, Tag, Users, Sparkles, 
  Clock, CheckCircle2, AlertCircle, Plus, Calendar, Gift, Edit3, Trash2, X
} from 'lucide-react';

interface PickleCampaign {
  id: string;
  title: string;
  targetAudience: string;
  recipientCount: number;
  deliveryRate: string;
  dateSent: string;
  status: 'Sent' | 'Scheduled' | 'Draft';
  messageBody: string;
}

interface Coupon {
  id: string;
  code: string;
  discount: string;
  category: string;
  usedCount: number;
  expires: string;
}

export const PickleMarketing: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [activeTab, setActiveTab] = useState<'campaigns' | 'coupons'>('campaigns');

  const [campaigns, setCampaigns] = useSyncedCrmState<PickleCampaign>('pickles-sales-crm', 'marketing', [
    {
      id: 'CMP-PKL-01',
      title: 'New Season Nuzvid Avakaya Pre-Booking',
      targetAudience: 'All Past Jar Buyers (3,200 WhatsApp contacts)',
      recipientCount: 3200,
      deliveryRate: '94.2%',
      dateSent: '2026-11-26',
      status: 'Sent',
      messageBody: 'The legendary Nuzvid Cut Mango Avakaya Bharanis are now fermenting! Book your ceramic jar now & get 10% early-bird discount with free doorstep delivery.'
    },
    {
      id: 'CMP-PKL-02',
      title: 'Automated 30-Day Jar Reorder Alert',
      targetAudience: 'Customers whose jar is estimated 80% consumed',
      recipientCount: 185,
      deliveryRate: '96.5%',
      dateSent: 'Daily Automation',
      status: 'Sent',
      messageBody: 'Is your pickle jar running empty? Order freshly packed Natu Kodi or Tenali Gongura today and get next-day express delivery.'
    },
    {
      id: 'CMP-PKL-03',
      title: 'Diwali & New Year Assorted Gourmet Hamper',
      targetAudience: 'Corporate HR & Bulk Gifting Clients',
      recipientCount: 450,
      deliveryRate: '—',
      dateSent: '2026-12-08',
      status: 'Scheduled',
      messageBody: 'Luxury Wooden Gift Casket containing 4 miniature ceramic bharanis (Avakaya, Gongura, Chicken, Prawn) with pure brass spoons. Custom corporate branding available.'
    }
  ]);

  const [coupons, setCoupons] = useSyncedCrmState<Coupon>('pickles-sales-crm', 'marketing-coupons', [
    { id: 'c-1', code: 'AVAKAYA10', discount: '10% OFF', category: 'Seasonal Pre-booking', usedCount: 512, expires: '31 Dec 2026' },
    { id: 'c-2', code: 'KODIPICKLE', discount: 'Flat ₹75 OFF', category: 'Non-Veg 500g Jar', usedCount: 340, expires: '15 Jan 2027' },
    { id: 'c-3', code: 'BHARANI50', discount: 'Flat ₹50 OFF', category: 'First Bharani Purchase', usedCount: 780, expires: 'Ongoing' }
  ]);

  const [showAddCampaign, setShowAddCampaign] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<PickleCampaign | null>(null);
  const [deleteCampaignId, setDeleteCampaignId] = useState<string | null>(null);

  const [showAddCoupon, setShowAddCoupon] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [deleteCouponId, setDeleteCouponId] = useState<string | null>(null);

  const [campForm, setCampForm] = useState({
    title: '',
    targetAudience: 'All Past Jar Buyers (3,200 WhatsApp contacts)',
    recipientCount: 2000,
    status: 'Sent' as 'Sent' | 'Scheduled' | 'Draft',
    messageBody: ''
  });

  const [coupForm, setCoupForm] = useState({
    code: '',
    discount: '15% OFF',
    category: 'Seasonal Harvest',
    expires: '31 Dec 2026'
  });

  const handleSaveCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campForm.title || !campForm.messageBody) return;
    if (editingCampaign) {
      setCampaigns(campaigns.map(c => c.id === editingCampaign.id ? {
        ...c,
        title: campForm.title,
        targetAudience: campForm.targetAudience,
        recipientCount: campForm.recipientCount,
        status: campForm.status,
        messageBody: campForm.messageBody
      } : c));
      setEditingCampaign(null);
      onNotify?.(`Campaign "${campForm.title}" updated successfully!`);
    } else {
      const newC: PickleCampaign = {
        id: `CMP-PKL-${Date.now()}`,
        title: campForm.title,
        targetAudience: campForm.targetAudience,
        recipientCount: campForm.recipientCount,
        deliveryRate: 'Queued',
        dateSent: 'Instant Broadcast',
        status: campForm.status,
        messageBody: campForm.messageBody
      };
      setCampaigns([newC, ...campaigns]);
      setShowAddCampaign(false);
      onNotify?.(`WhatsApp pickle campaign "${campForm.title}" dispatched!`);
    }
  };

  const handleSaveCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coupForm.code) return;
    if (editingCoupon) {
      setCoupons(coupons.map(c => c.id === editingCoupon.id ? {
        ...c,
        code: coupForm.code.toUpperCase(),
        discount: coupForm.discount,
        category: coupForm.category,
        expires: coupForm.expires
      } : c));
      setEditingCoupon(null);
      onNotify?.(`Coupon "${coupForm.code.toUpperCase()}" updated!`);
    } else {
      const newCp: Coupon = {
        id: `c-${Date.now()}`,
        code: coupForm.code.toUpperCase(),
        discount: coupForm.discount,
        category: coupForm.category,
        usedCount: 0,
        expires: coupForm.expires
      };
      setCoupons([...coupons, newCp]);
      setShowAddCoupon(false);
      onNotify?.(`Coupon code "${newCp.code}" activated!`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Card */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Send className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-extrabold text-gray-900">WhatsApp Broadcast & Festival Pre-Orders</h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Broadcast seasonal Avakaya harvest bookings, 30-day consumption alerts, and gift hamper drops.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('campaigns')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'campaigns' ? 'bg-[#5B21B6] text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Campaigns ({campaigns.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('coupons')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'coupons' ? 'bg-[#5B21B6] text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Coupons ({coupons.length})
          </button>
          <button
            type="button"
            onClick={() => {
              if (activeTab === 'campaigns') {
                setCampForm({ title: '', targetAudience: 'All Past Buyers (3,200 contacts)', recipientCount: 2000, status: 'Sent', messageBody: '' });
                setShowAddCampaign(true);
              } else {
                setCoupForm({ code: '', discount: '15% OFF', category: 'Seasonal Harvest', expires: '31 Dec 2026' });
                setShowAddCoupon(true);
              }
            }}
            className="px-3 py-1.5 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{activeTab === 'campaigns' ? 'New Broadcast' : 'Add Coupon'}</span>
          </button>
        </div>
      </div>

      {activeTab === 'campaigns' ? (
        <div className="space-y-4">
          {campaigns.map((camp) => (
            <div key={camp.id} className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                    {camp.id}
                  </span>
                  <h3 className="text-sm font-extrabold text-gray-900 mt-1">{camp.title}</h3>
                  <div className="text-xs text-gray-500">{camp.targetAudience} • {camp.recipientCount.toLocaleString()} Recipients</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    camp.status === 'Sent' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    'bg-blue-50 text-blue-700 border border-blue-200'
                  }`}>
                    {camp.status} ({camp.deliveryRate})
                  </span>
                  <button
                    onClick={() => {
                      setEditingCampaign(camp);
                      setCampForm({
                        title: camp.title,
                        targetAudience: camp.targetAudience,
                        recipientCount: camp.recipientCount,
                        status: camp.status,
                        messageBody: camp.messageBody
                      });
                    }}
                    className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition"
                    title="Edit Campaign"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteCampaignId(camp.id)}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Delete Campaign"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100 font-mono">
                {camp.messageBody}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map((c) => (
            <div key={c.id} className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-mono font-bold text-sm text-[#5B21B6] bg-purple-50 px-2.5 py-1 rounded-xl border border-purple-200">
                    {c.code}
                  </span>
                  <div className="font-extrabold text-base text-gray-900 mt-2">{c.discount}</div>
                  <div className="text-xs text-gray-500">{c.category}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingCoupon(c);
                      setCoupForm({
                        code: c.code,
                        discount: c.discount,
                        category: c.category,
                        expires: c.expires
                      });
                    }}
                    className="p-1.5 text-gray-500 hover:text-[#5B21B6] hover:bg-purple-100 rounded-lg transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteCouponId(c.id)}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-500 pt-2 border-t border-gray-100">
                <span>{c.usedCount} Redemptions</span>
                <span>Expires: {c.expires}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Campaign Add/Edit Modal */}
      {(showAddCampaign || editingCampaign) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingCampaign ? 'Edit Campaign' : 'New Broadcast'}</h3>
              <button onClick={() => { setShowAddCampaign(false); setEditingCampaign(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveCampaign} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={campForm.title}
                  onChange={e => setCampForm({ ...campForm, title: e.target.value })}
                  placeholder="e.g. Avakaya Season 2026 Pre-Booking"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Target Audience</label>
                <input
                  type="text"
                  required
                  value={campForm.targetAudience}
                  onChange={e => setCampForm({ ...campForm, targetAudience: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Message Body</label>
                <textarea
                  rows={4}
                  required
                  value={campForm.messageBody}
                  onChange={e => setCampForm({ ...campForm, messageBody: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-xl font-mono"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddCampaign(false); setEditingCampaign(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  {editingCampaign ? 'Save Changes' : 'Broadcast Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Campaign Confirmation */}
      {deleteCampaignId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Campaign</h3>
            <p className="text-gray-600">Remove campaign <span className="font-bold text-gray-900">{campaigns.find(c => c.id === deleteCampaignId)?.title}</span>?</p>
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
                onClick={() => {
                  setCampaigns(campaigns.filter(c => c.id !== deleteCampaignId));
                  setDeleteCampaignId(null);
                  onNotify?.('Campaign removed.');
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-xl font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Coupon Add/Edit Modal */}
      {(showAddCoupon || editingCoupon) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-base text-gray-900">{editingCoupon ? 'Edit Coupon' : 'Add Coupon'}</h3>
              <button onClick={() => { setShowAddCoupon(false); setEditingCoupon(null); }}><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSaveCoupon} className="space-y-3">
              <div>
                <label className="font-bold text-gray-700">Coupon Code</label>
                <input
                  type="text"
                  required
                  value={coupForm.code}
                  onChange={e => setCoupForm({ ...coupForm, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. SUMMER20"
                  className="w-full mt-1 p-2 border rounded-xl font-mono uppercase"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Discount</label>
                  <input
                    type="text"
                    required
                    value={coupForm.discount}
                    onChange={e => setCoupForm({ ...coupForm, discount: e.target.value })}
                    placeholder="e.g. 15% OFF"
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Expires</label>
                  <input
                    type="text"
                    value={coupForm.expires}
                    onChange={e => setCoupForm({ ...coupForm, expires: e.target.value })}
                    placeholder="e.g. 31 Dec 2026"
                    className="w-full mt-1 p-2 border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Category</label>
                <input
                  type="text"
                  value={coupForm.category}
                  onChange={e => setCoupForm({ ...coupForm, category: e.target.value })}
                  placeholder="e.g. Seasonal Pre-booking"
                  className="w-full mt-1 p-2 border rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAddCoupon(false); setEditingCoupon(null); }}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21B6] text-white rounded-xl font-bold"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Coupon Confirmation */}
      {deleteCouponId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4 text-xs">
            <h3 className="font-bold text-base text-gray-900">Delete Coupon</h3>
            <p className="text-gray-600">Remove coupon <span className="font-bold text-gray-900">{coupons.find(c => c.id === deleteCouponId)?.code}</span>?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCouponId(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setCoupons(coupons.filter(c => c.id !== deleteCouponId));
                  setDeleteCouponId(null);
                  onNotify?.('Coupon removed.');
                }}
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
