import React, { useState } from 'react';
import { 
  Megaphone, DollarSign, TrendingUp, Calendar, Target, 
  Sparkles, CheckCircle2, ArrowUpRight, BarChart3, Plus, Download
} from 'lucide-react';

interface AdCampaign {
  id: string;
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

export const AdminMarketing: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ads' | 'calendar'>('ads');
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const campaigns: AdCampaign[] = [
    {
      id: 'AD-01',
      channel: 'Meta (Instagram & Facebook)',
      campaignName: 'Hyderabad Wedding Muhurtham 2027 Leads',
      monthlyBudget: 45000,
      actualSpend: 38200,
      leadsGenerated: 142,
      conversions: 18,
      costPerLead: 269,
      roas: '6.4x',
      status: 'Active'
    },
    {
      id: 'AD-02',
      channel: 'Google Ads (Local Search)',
      campaignName: 'Top Catering & Luxury PG Near Hitec City',
      monthlyBudget: 35000,
      actualSpend: 31400,
      leadsGenerated: 98,
      conversions: 24,
      costPerLead: 320,
      roas: '5.8x',
      status: 'Active'
    },
    {
      id: 'AD-03',
      channel: 'WhatsApp API Broadcast',
      campaignName: 'Authentic Andhra Podi & Pickles Reorder Drops',
      monthlyBudget: 15000,
      actualSpend: 11800,
      leadsGenerated: 420,
      conversions: 110,
      costPerLead: 28,
      roas: '8.2x',
      status: 'Active'
    }
  ];

  const festiveCalendar = [
    { date: 'Dec 25 - Jan 01', festival: 'Christmas & New Year Banquets', action: 'Run Corporate Lunch & Hotel Room Stay Promotion', target: 'Corporate HRs' },
    { date: 'Jan 14 - Jan 16', festival: 'Makar Sankranti & Pongal Harvest', action: 'Launch Sankranti Andhra Spice Gift Box Casket', target: 'NRI & Family Circles' },
    { date: 'Feb 10 - Feb 28', festival: 'Peak Muhurtham Wedding Season', action: 'Ramp Meta Ads for Wedding Catering Tasting Sessions', target: 'Bride & Groom Families' },
    { date: 'Mar 15 - Apr 10', festival: 'Ugadi Telugu New Year & Mango Harvest', action: 'New Avakaya Jar Pre-booking WhatsApp Broadcast', target: 'All Past Buyers' }
  ];

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl shadow-xs flex items-center justify-between animate-in fade-in">
          <span>{notification}</span>
        </div>
      )}

      {/* Module Title Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-[#5B21B6]">
              <Megaphone className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Ads Spend & Marketing Campaign Planner</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Track Meta and Google ad budgets, customer acquisition costs (CAC), and festive muhurtham campaigns.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('ads')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'ads' ? 'bg-[#5B21B6] text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Ad Channels & ROI
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'calendar' ? 'bg-[#5B21B6] text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Festivals & Content Plan
          </button>
        </div>
      </div>

      {activeTab === 'ads' ? (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
              <span className="text-xs font-bold text-gray-500">Monthly Marketing Spend</span>
              <div className="text-xl font-extrabold text-[#1E1B4B] mt-1">
                ₹{campaigns.reduce((sum, c) => sum + c.actualSpend, 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-gray-400">Budget: ₹95,000 / mo</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
              <span className="text-xs font-bold text-gray-500">Inbound Leads Acquired</span>
              <div className="text-xl font-extrabold text-[#5B21B6] mt-1">
                {campaigns.reduce((sum, c) => sum + c.leadsGenerated, 0)} Inquiries
              </div>
              <span className="text-[11px] text-emerald-700 font-bold">+24% vs last month</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
              <span className="text-xs font-bold text-gray-500">Blended Cost Per Lead</span>
              <div className="text-xl font-extrabold text-gray-900 mt-1">₹122 / lead</div>
              <span className="text-[11px] text-emerald-700 font-bold">Industry benchmark ₹280</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
              <span className="text-xs font-bold text-gray-500">Average Ad ROAS</span>
              <div className="text-xl font-extrabold text-emerald-700 mt-1">6.8x Return</div>
              <span className="text-[11px] text-gray-400">₹5.54 Lakhs Revenue</span>
            </div>
          </div>

          {/* Ad Channels Table */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-600 font-extrabold uppercase tracking-wider text-[10px] border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3">Channel & Campaign</th>
                    <th className="px-4 py-3">Actual Spend</th>
                    <th className="px-4 py-3">Leads</th>
                    <th className="px-4 py-3">Closed Contracts</th>
                    <th className="px-4 py-3">Cost / Lead</th>
                    <th className="px-4 py-3">ROAS</th>
                    <th className="px-4 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {campaigns.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50/80 transition">
                      <td className="px-4 py-3">
                        <div className="font-extrabold text-[#1E1B4B]">{c.campaignName}</div>
                        <div className="text-[11px] text-purple-700 font-bold">{c.channel}</div>
                      </td>
                      <td className="px-4 py-3 font-extrabold text-gray-900">
                        ₹{c.actualSpend.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 font-bold text-gray-800">
                        {c.leadsGenerated} Leads
                      </td>
                      <td className="px-4 py-3 font-extrabold text-[#5B21B6]">
                        {c.conversions} Clients
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        ₹{c.costPerLead}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-emerald-700">
                        {c.roas}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Festive Planning & Content Calendar */
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
            <h3 className="font-extrabold text-sm text-[#1E1B4B]">Upcoming Festive Milestones & Marketing Action Plan</h3>
            <p className="text-xs text-gray-500">
              Aligning operational kitchen capacities with high-demand Indian calendar dates.
            </p>

            <div className="space-y-3 pt-2">
              {festiveCalendar.map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/80 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#5B21B6] bg-purple-50 px-2.5 py-0.5 rounded-md">
                        {item.date}
                      </span>
                      <h4 className="font-extrabold text-sm text-gray-900">{item.festival}</h4>
                    </div>
                    <p className="text-xs text-gray-600">{item.action}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[11px] font-bold text-gray-500">Audience: </span>
                    <span className="text-xs font-extrabold text-gray-800">{item.target}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
