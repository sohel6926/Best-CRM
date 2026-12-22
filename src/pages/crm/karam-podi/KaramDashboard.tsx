import React from 'react';
import { 
  Flame, Package, ShoppingCart, Store, Coffee, Truck, 
  Plane, BarChart3, Trophy, TrendingUp, ArrowUpRight, 
  CheckCircle2, AlertCircle, Clock
} from 'lucide-react';
import type { KaramSubPage } from './KaramFullSuite';

interface KaramDashboardProps {
  onNavigate: (tab: KaramSubPage) => void;
  onNotify?: (msg: string) => void;
}

export const KaramDashboard: React.FC<KaramDashboardProps> = ({ onNavigate, onNotify }) => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#1E1B4B] via-[#3B0764] to-[#5B21B6] rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
          <Flame className="w-64 h-64 text-white" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-purple-200 text-xs font-bold mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Roastery & Wholesale Hub • Active Batch Roasting
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Karam Podi Business Dashboard</h1>
          <p className="text-sm text-purple-200 mt-2 leading-relaxed">
            Real-time roaster batch telemetry, retail SKU stock, wholesale supermarket distribution, and export consignments.
          </p>
          <div className="flex flex-wrap gap-2.5 mt-5">
            <button
              type="button"
              onClick={() => onNavigate('batches')}
              className="px-4 py-2 bg-white text-[#1E1B4B] hover:bg-purple-50 font-extrabold text-xs rounded-xl transition shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Flame className="w-3.5 h-3.5 text-[#5B21B6]" />
              <span>Batches</span>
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => onNavigate('batches')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>Live Roasting</span>
            <Flame className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">4 Batches</div>
          <div className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>Kandi & Garlic In Vats</span>
          </div>
        </div>

        <div 
          onClick={() => onNavigate('inventory')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>Finished Stock</span>
            <Package className="w-4 h-4 text-[#5B21B6]" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">2,070 Units</div>
          <div className="text-[11px] text-purple-700 font-bold mt-1">
            Across 8 active SKUs
          </div>
        </div>

        <div 
          onClick={() => onNavigate('wholesale')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>B2B Supermarkets</span>
            <Store className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">4 Chains</div>
          <div className="text-[11px] text-emerald-600 font-bold mt-1">
            Ratnadeep, Vijetha & More
          </div>
        </div>

        <div 
          onClick={() => onNavigate('targets')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>Monthly Pacing</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-[#5B21B6] mt-2">₹9.20 L</div>
          <div className="text-[11px] text-emerald-600 font-bold mt-1">
            92% of ₹10.0 L Target
          </div>
        </div>
      </div>

      {/* Grid: Production Status & Quick Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Production Batches */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-sm text-[#1E1B4B]">Current Roastery Batches & Vats</h3>
              <p className="text-xs text-[#64748B]">Wood-fired & electric drum roaster roasting schedules</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('batches')}
              className="text-xs font-bold text-[#5B21B6] hover:underline inline-flex items-center gap-1 shrink-0 whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <span>View All Batches</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { batch: 'Batch #KP-401: Kandi Podi', size: '120 Kg', stage: 'Grinding & Sifting', temp: 'Roasting Complete', status: 'Ready to Pack', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
              { batch: 'Batch #KP-402: Vellulli Karam', size: '80 Kg', stage: 'Garlic Peeling & Frying', temp: '160°C Hot Vat', status: 'In Roaster', color: 'text-amber-700 bg-amber-50 border-amber-200' },
              { batch: 'Batch #KP-403: Idli Dosa Karam', size: '150 Kg', stage: 'Cooling Trays', temp: '32°C Cooled', status: 'Packaging', color: 'text-purple-700 bg-purple-50 border-purple-200' },
              { batch: 'Batch #KP-404: Nalla Karam', size: '50 Kg', stage: 'Sesame Roasting', temp: '140°C Drum', status: 'Active Flame', color: 'text-orange-700 bg-orange-50 border-orange-200' },
            ].map((b, idx) => (
              <div key={idx} className="p-3.5 rounded-xl border border-gray-100 bg-slate-50/50 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
                  <span className="font-extrabold text-[#1E1B4B]">{b.batch}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border self-start shrink-0 ${b.color}`}>
                    {b.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                  <span className="font-bold text-[#1E1B4B]">{b.size} Batch</span>
                  <span>{b.temp}</span>
                </div>
                <div className="text-[11px] text-gray-500 font-medium">
                  Stage: {b.stage}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Operations */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
          <h3 className="font-extrabold text-sm text-[#1E1B4B]">Quick Operations</h3>
          <div className="space-y-2">
            {[
              { id: 'batches', label: 'Batches', icon: Flame, desc: 'Drum roasters and cooling' },
              { id: 'inventory', label: 'Inventory', icon: Package, desc: 'Finished pouches and packs' },
              { id: 'orders', label: 'Orders', icon: ShoppingCart, desc: 'Retail and direct consumer orders' },
              { id: 'wholesale', label: 'Wholesale', icon: Store, desc: 'Supermarkets and distributor POs' },
              { id: 'tiffin-supply', label: 'Contracts', icon: Coffee, desc: 'Weekly 125kg bulk supply' },
              { id: 'export', label: 'Exports', icon: Plane, desc: 'Air cargo to USA, UK, UAE' },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onNavigate(tool.id as KaramSubPage)}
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
