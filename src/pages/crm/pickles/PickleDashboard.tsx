import React from 'react';
import { 
  Layers, Package, ShoppingCart, Store, Flame, Truck, 
  Plane, BarChart3, Trophy, TrendingUp, ArrowUpRight, 
  CheckCircle2, AlertCircle, ShieldCheck
} from 'lucide-react';
import type { PickleSubPage } from './PickleFullSuite';

interface PickleDashboardProps {
  onNavigate: (tab: PickleSubPage) => void;
  onNotify?: (msg: string) => void;
}

export const PickleDashboard: React.FC<PickleDashboardProps> = ({ onNavigate, onNotify }) => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#1E1B4B] via-[#3B0764] to-[#5B21B6] rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
          <Layers className="w-64 h-64 text-white" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-purple-200 text-xs font-bold mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Ceramic Bharani Depot • Active Oil Fermentation & Curing
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Pickle Sales & Dispatch Dashboard</h1>
          <p className="text-sm text-purple-200 mt-2 leading-relaxed">
            Real-time ceramic bharani curing logs, bottled SKU inventory, B2B supermarket chains, and induction-sealed export consignments.
          </p>
          <div className="flex flex-wrap gap-2.5 mt-5">
            <button
              type="button"
              onClick={() => onNavigate('curing')}
              className="px-4 py-2 bg-white text-[#1E1B4B] hover:bg-purple-50 font-extrabold text-xs rounded-xl transition shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-[#5B21B6]" />
              <span>Curing</span>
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
          onClick={() => onNavigate('curing')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>Ceramic Curing</span>
            <Layers className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">4 Bharanis</div>
          <div className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>Avakaya & Gongura Curing</span>
          </div>
        </div>

        <div 
          onClick={() => onNavigate('inventory')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>Bottled Stock</span>
            <Package className="w-4 h-4 text-[#5B21B6]" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">1,630 Jars</div>
          <div className="text-[11px] text-purple-700 font-bold mt-1">
            Across 8 active SKUs
          </div>
        </div>

        <div 
          onClick={() => onNavigate('wholesale')}
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#64748B] text-xs font-bold">
            <span>Supermarket Chains</span>
            <Store className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">4 Chains</div>
          <div className="text-[11px] text-emerald-600 font-bold mt-1">
            Vijetha, Ratnadeep & Spencers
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
          <div className="text-2xl font-black text-[#5B21B6] mt-2">₹11.80 L</div>
          <div className="text-[11px] text-emerald-600 font-bold mt-1">
            94% of ₹12.5 L Target
          </div>
        </div>
      </div>

      {/* Grid: Active Curing Bharanis & Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Bharanis */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-sm text-[#1E1B4B]">Ceramic Curing Bharanis & Oil Level</h3>
              <p className="text-xs text-[#64748B]">Traditional clay jar aging with cold-pressed sesame oil seal</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('curing')}
              className="text-xs font-bold text-[#5B21B6] hover:underline inline-flex items-center gap-1 shrink-0 whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <span>View All Bharanis</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { jar: 'Bharani #BH-101: Avakaya Mango', capacity: '200 Kg', day: 'Day 18 / 21 Cured', oil: '2.5 inch Floating Oil Layer', status: 'Near Ready', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
              { jar: 'Bharani #BH-102: Sour Gongura Pachadi', capacity: '150 Kg', day: 'Day 12 / 14 Cured', oil: 'Pure Sesame Oil Infusion', status: 'Fermenting', color: 'text-amber-700 bg-amber-50 border-amber-200' },
              { jar: 'Bharani #BH-103: Vellulli (Garlic) Pickle', capacity: '120 Kg', day: 'Day 24 / 30 Cured', oil: 'Cold Pressed Groundnut Oil', status: 'Mellowing', color: 'text-purple-700 bg-purple-50 border-purple-200' },
              { jar: 'Bharani #BH-104: Usirikaya (Amla) Achar', capacity: '100 Kg', day: 'Day 8 / 21 Cured', oil: 'High Acidity Mustard Seal', status: 'Early Stage', color: 'text-blue-700 bg-blue-50 border-blue-200' },
            ].map((b, idx) => (
              <div key={idx} className="p-3.5 rounded-xl border border-gray-100 bg-slate-50/50 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
                  <span className="font-extrabold text-[#1E1B4B]">{b.jar}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border self-start shrink-0 ${b.color}`}>
                    {b.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                  <span className="font-bold text-[#1E1B4B]">{b.capacity}</span>
                  <span>{b.day}</span>
                </div>
                <div className="text-[11px] text-gray-500 font-medium">
                  {b.oil}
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
              { id: 'curing', label: 'Curing', icon: Layers, desc: 'Clay bharanis and oil tests' },
              { id: 'inventory', label: 'Inventory', icon: Package, desc: '300g, 500g, 1kg induction jars' },
              { id: 'orders', label: 'Orders', icon: ShoppingCart, desc: 'Direct consumer orders and dispatch' },
              { id: 'wholesale', label: 'Wholesale', icon: Store, desc: 'Supermarkets and retail distributor POs' },
              { id: 'non-veg', label: 'Kitchen', icon: Flame, desc: 'HACCP bone-dry chicken and prawn' },
              { id: 'export', label: 'Exports', icon: Plane, desc: 'USA, UK, UAE air cargo' },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onNavigate(tool.id as PickleSubPage)}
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
