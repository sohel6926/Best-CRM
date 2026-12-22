import React from 'react';
import { 
  Users, Utensils, Truck, Package, Trophy, TrendingUp, 
  ArrowUpRight, Clock, ShieldCheck, CheckCircle2, AlertCircle, 
  Calendar, Building2, Flame, RefreshCcw
} from 'lucide-react';
import type { LunchSubPage } from './LunchFullSuite';

interface LunchDashboardProps {
  onNavigate: (tab: LunchSubPage) => void;
  onNotify?: (msg: string) => void;
}

export const LunchDashboard: React.FC<LunchDashboardProps> = ({ onNavigate, onNotify }) => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#1E1B4B] via-[#311042] to-[#5B21B6] rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
          <Utensils className="w-64 h-64 text-white" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-purple-200 text-xs font-bold mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Active Service • Today's Lunch Dispatch Live
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Lunch Box Executive Dashboard</h1>
          <p className="text-sm text-purple-200 mt-2 leading-relaxed">
            Real-time subscriber roster, 4 IT-corridor dispatch routes, raw inventory buffer, and monthly revenue targets.
          </p>
          <div className="flex flex-wrap gap-2.5 mt-5">
            <button
              type="button"
              onClick={() => onNavigate('manifest')}
              className="px-4 py-2 bg-white text-[#1E1B4B] hover:bg-purple-50 font-extrabold text-xs rounded-xl transition shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Utensils className="w-3.5 h-3.5 text-[#5B21B6]" />
              <span>Manifest</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="px-4 py-2 bg-purple-500/30 hover:bg-purple-500/50 text-white font-bold text-xs rounded-xl border border-purple-300/30 transition cursor-pointer flex items-center gap-1.5"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Inventory</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('targets')}
              className="px-4 py-2 bg-purple-500/30 hover:bg-purple-500/50 text-white font-bold text-xs rounded-xl border border-purple-300/30 transition cursor-pointer flex items-center gap-1.5"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-300" />
              <span>Targets</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => onNavigate('manifest')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>Today's Dispatch</span>
            <Utensils className="w-4 h-4 text-[#5B21B6]" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">264 Boxes</div>
          <div className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>9:00 AM Roster Locked</span>
          </div>
        </div>

        <div 
          onClick={() => onNavigate('subscribers')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>Active Subscribers</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">112 Plans</div>
          <div className="text-[11px] text-purple-700 font-bold mt-1">
            4 Corporate Tech Hubs
          </div>
        </div>

        <div 
          onClick={() => onNavigate('inventory')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>Pantry Stock Value</span>
            <Package className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">₹1,42,800</div>
          <div className="text-[11px] text-amber-600 font-bold mt-1">
            7-Day Kitchen Runway
          </div>
        </div>

        <div 
          onClick={() => onNavigate('targets')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>Monthly Pacing</span>
            <Trophy className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-[#5B21B6] mt-2">88% of Goal</div>
          <div className="text-[11px] text-emerald-600 font-bold mt-1">
            Target: 300 Boxes / Day
          </div>
        </div>
      </div>

      {/* Grid: Live Corridor Dispatch & Quick Operational Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Corridor Delivery Routes */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-sm text-[#1E1B4B]">Corridor Dispatch & Route Status</h3>
              <p className="text-xs text-[#64748B]">Live delivery runsheets for Hyderabad IT corridors</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('routes')}
              className="text-xs font-bold text-[#5B21B6] hover:underline inline-flex items-center gap-1 shrink-0 whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <span>View All Routes</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { route: 'Corridor 1: Madhapur & Mindspace', boxes: 86, rider: 'Ramesh K. (+91 98490 11223)', status: 'In Transit', time: '12:15 PM ETA', color: 'text-amber-700 bg-amber-50 border-amber-200' },
              { route: 'Corridor 2: Gachibowli & Wipro Circle', boxes: 74, rider: 'Srinivas M. (+91 97001 44556)', status: 'Dispatched', time: '12:20 PM ETA', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
              { route: 'Corridor 3: Financial District & Nanakramguda', boxes: 62, rider: 'Kalyan T. (+91 96521 88990)', status: 'Packed', time: '12:35 PM ETA', color: 'text-purple-700 bg-purple-50 border-purple-200' },
              { route: 'Corridor 4: Hitec City & Cyber Gateway', boxes: 42, rider: 'Abdul R. (+91 99880 77665)', status: 'Dispatched', time: '12:25 PM ETA', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
            ].map((r, idx) => (
              <div key={idx} className="p-3.5 rounded-xl border border-gray-100 bg-slate-50/50 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
                  <span className="font-extrabold text-[#1E1B4B]">{r.route}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border self-start shrink-0 ${r.color}`}>
                    {r.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                  <span className="font-bold text-[#1E1B4B]">{r.boxes} Meal Boxes</span>
                  <span>{r.time}</span>
                </div>
                <div className="text-[11px] text-gray-500 font-medium">
                  Rider: {r.rider}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Launch & Actions */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
          <h3 className="font-extrabold text-sm text-[#1E1B4B]">Quick Operations</h3>
          <div className="space-y-2">
            {[
              { id: 'manifest', label: 'Manifest', icon: Utensils, desc: '264 boxes locked for today' },
              { id: 'subscribers', label: 'Subscribers', icon: Users, desc: '112 customer subscriptions' },
              { id: 'inventory', label: 'Inventory', icon: Package, desc: 'Atta, rice, oil and trays' },
              { id: 'calendar', label: 'Pauses', icon: Calendar, desc: 'Cutoff at 8:30 AM daily' },
              { id: 'corporate', label: 'Corporate', icon: Building2, desc: 'Tech Mahindra and Infosys' },
              { id: 'dabba', label: 'Returns', icon: RefreshCcw, desc: '97% container return rate' },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onNavigate(tool.id as LunchSubPage)}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50 transition border border-transparent hover:border-purple-200 flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-[#5B21B6] group-hover:bg-[#5B21B6] group-hover:text-white transition">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-[#1E1B4B]">{tool.label}</div>
                      <div className="text-[10px] text-gray-500">{tool.desc}</div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#5B21B6] transition" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
