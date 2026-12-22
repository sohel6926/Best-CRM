import React, { useState } from 'react';
import { 
  Calendar, Flame, Users, IndianRupee, Clock, 
  MapPin, CheckCircle2, AlertTriangle, ArrowRight, Plus, 
  Share2, Printer, Sparkles, TrendingUp, Package, Truck
} from 'lucide-react';

export const CateringDashboard: React.FC<{ onNavigate?: (tab: string) => void; onNotify?: (msg: string) => void }> = ({ onNavigate, onNotify }) => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Operations Command Center
          </div>
          <h1 className="text-2xl font-black">Catering Master Dashboard</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Real-time wedding contracts, kitchen floor production, venue dispatches, and financial revenue pacing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate?.('events')}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Book Event
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('quotes')}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            New Quote
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => onNavigate?.('events')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 text-gray-500">
            <span className="text-[11px] font-bold uppercase tracking-wide">Active Bookings</span>
            <Calendar className="w-4 h-4 shrink-0 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-gray-900 mt-1">5 Events</p>
          <span className="text-[10px] text-emerald-600 font-bold">2,750 Plates this week</span>
        </div>

        <div 
          onClick={() => onNavigate?.('cooking')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 text-gray-500">
            <span className="text-[11px] font-bold uppercase tracking-wide">Kitchen Bhatthi</span>
            <Flame className="w-4 h-4 shrink-0 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-1">6 Batches</p>
          <span className="text-[10px] text-gray-500 font-medium">4 Degs active on dum</span>
        </div>

        <div 
          onClick={() => onNavigate?.('dispatch')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 text-gray-500">
            <span className="text-[11px] font-bold uppercase tracking-wide">Transit Dispatches</span>
            <Truck className="w-4 h-4 shrink-0 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-blue-600 mt-1">3 Vans</p>
          <span className="text-[10px] text-gray-500 font-medium">18 Hot-boxes on road</span>
        </div>

        <div 
          onClick={() => onNavigate?.('costing')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 text-gray-500">
            <span className="text-[11px] font-bold uppercase tracking-wide">Monthly Realized</span>
            <TrendingUp className="w-4 h-4 shrink-0 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">₹18.2 Lakhs</p>
          <span className="text-[10px] text-purple-700 font-bold">Target 74% Achieved</span>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Today's Operations & Live Functions */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Today & Upcoming Muhurtham Events</h3>
                <p className="text-xs text-gray-500">Live contracts, plate headcounts, venue timings and advances</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate?.('events')}
                className="text-xs font-bold text-purple-700 hover:underline inline-flex items-center gap-1 shrink-0 whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                <span>All Events</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl border border-purple-100 bg-purple-50/40 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <span className="font-black text-gray-900 text-sm">
                    Srikanth & Deepthi Grand Wedding
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 self-start shrink-0">
                    Confirmed • Cooking Underway
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1.5 sm:gap-3 text-xs text-gray-600">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0 text-purple-600" />
                    <span>Tomorrow 08:45 AM (Dhanur Lagnam)</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-red-500" />
                    <span>N Convention, Madhapur</span>
                  </span>
                  <span className="font-bold text-purple-900">1,600 Plates</span>
                </div>
                <div className="pt-2 border-t border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                  <span className="text-gray-600">Client: M. Varma (+91 98490 22334)</span>
                  <span className="font-black text-gray-900">Contract: ₹8,80,000 (Advance ₹3.5L)</span>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <span className="font-black text-gray-900 text-sm">
                    Dr. Rahul & Sneha Sangeet Night
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 self-start shrink-0">
                    Confirmed • Menu Locked
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1.5 sm:gap-3 text-xs text-gray-600">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0 text-purple-600" />
                    <span>Friday 07:00 PM Dinner</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-red-500" />
                    <span>Fort Grand, Shamshabad</span>
                  </span>
                  <span className="font-bold text-purple-900">800 Plates</span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                  <span className="text-gray-600">Client: Dr. K. S. Rao (+91 97001 88992)</span>
                  <span className="font-black text-gray-900">Contract: ₹4,80,000 (Advance ₹2.0L)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Shortcuts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Inventory', tab: 'inventory', icon: Package, count: '32 Items' },
              { label: 'Bhatthi Plan', tab: 'cooking', icon: Flame, count: '6 Batches' },
              { label: 'Van Loading', tab: 'dispatch', icon: Truck, count: '3 Vans' },
              { label: 'Targets', tab: 'targets', icon: TrendingUp, count: '₹25L Goal' },
            ].map(shortcut => {
              const Icon = shortcut.icon;
              return (
                <button
                  key={shortcut.label}
                  type="button"
                  onClick={() => onNavigate?.(shortcut.tab)}
                  className="p-3 bg-white rounded-xl border border-gray-200 hover:border-purple-400 hover:shadow-xs transition text-left cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-purple-700 mb-1" />
                  <span className="font-bold text-xs text-gray-900 block">{shortcut.label}</span>
                  <span className="text-[10px] text-gray-400">{shortcut.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Floor Alerts & Godown Summary */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-3">
            <h3 className="font-extrabold text-sm text-gray-900">Kitchen & Mandi Alerts</h3>

            <div className="space-y-2 text-xs">
              <div 
                onClick={() => onNavigate?.('inventory')}
                className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1 cursor-pointer hover:bg-amber-100 transition"
              >
                <div className="flex items-center gap-1.5 font-bold text-amber-900">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Low Stock in Central Godown</span>
                </div>
                <p className="text-amber-800 text-[11px]">
                  Pure Desi Cow Ghee (Tins) is at 18kg, below 30kg buffer. Reorder required.
                </p>
              </div>

              <div 
                onClick={() => onNavigate?.('cooking')}
                className="p-3 rounded-xl bg-purple-50 border border-purple-200 space-y-1 cursor-pointer hover:bg-purple-100 transition"
              >
                <div className="flex items-center gap-1.5 font-bold text-purple-900">
                  <Clock className="w-3.5 h-3.5 text-purple-600" />
                  <span>Bhatthi 1 Dum Seal Ready</span>
                </div>
                <p className="text-purple-800 text-[11px]">
                  Ustad Ahmed Hussain waiting for supervisor tasting check before hotbox sealing.
                </p>
              </div>

              <div 
                onClick={() => onNavigate?.('dispatch')}
                className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1 cursor-pointer hover:bg-emerald-100 transition"
              >
                <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tata Ace (TS 09 UA 4421)</span>
                </div>
                <p className="text-emerald-800 text-[11px]">
                  Van loaded with 18 hot-boxes, gate pass cleared for N Convention venue.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Print Summary */}
          <div className="p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl border border-purple-100 space-y-2 text-xs">
            <span className="font-extrabold text-purple-950 block">Daily Kitchen Standing Order</span>
            <p className="text-purple-700 text-[11px]">
              Print combined morning mandi indent, bhatthi sequence, and delivery loading pass.
            </p>
            <button
              type="button"
              onClick={() => onNotify?.("Daily catering schedule printed for head chef!")}
              className="w-full py-2 bg-purple-900 hover:bg-purple-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Day Plan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
