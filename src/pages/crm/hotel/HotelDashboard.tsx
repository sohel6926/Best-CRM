import React from 'react';
import { 
  Building2, UserCheck, Utensils, Sparkles, FileText, 
  Globe, Landmark, Car, Moon, Package, Trophy, Plus, 
  ArrowRight, Clock, CheckCircle2, AlertTriangle, IndianRupee
} from 'lucide-react';

export const HotelDashboard: React.FC<{ onNavigate?: (tab: string) => void; onNotify?: (msg: string) => void }> = ({ onNavigate, onNotify }) => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Front Office & Property Management System
          </div>
          <h1 className="text-2xl font-black">Hotel Command Dashboard</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Real-time tape chart occupancy, express guest check-ins, dining POS, and banquet operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate?.('check-in')}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Express Check-In
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('dining-pos')}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <Utensils className="w-4 h-4" />
            Dining POS
          </button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => onNavigate?.('tape-chart')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[11px] font-bold uppercase">Room Occupancy</span>
            <Building2 className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-purple-900 mt-1">34 / 40 Rooms</p>
          <span className="text-[10px] text-emerald-600 font-bold">85% Full • 6 Available</span>
        </div>

        <div 
          onClick={() => onNavigate?.('check-in')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[11px] font-bold uppercase">Today Check-Ins</span>
            <UserCheck className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-blue-700 mt-1">12 Arrivals</p>
          <span className="text-[10px] text-gray-500 font-medium">8 Verified • 4 Pending</span>
        </div>

        <div 
          onClick={() => onNavigate?.('folio-billing')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[11px] font-bold uppercase">Today's Revenue</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">₹1.84 Lakhs</p>
          <span className="text-[10px] text-gray-500 font-medium">Tariff + F&B Dining</span>
        </div>

        <div 
          onClick={() => onNavigate?.('complaints')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[11px] font-bold uppercase">Room Service Desk</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-1">1 In-Progress</p>
          <span className="text-[10px] text-gray-500 font-medium">Avg SLA: 11 Mins</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Quick Shortcuts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Inventory', tab: 'inventory', icon: Package, count: 'Linen & Vanity' },
              { label: 'Targets', tab: 'targets', icon: Trophy, count: 'RevPAR Goals' },
              { label: 'Tape Chart', tab: 'tape-chart', icon: Building2, count: 'Live Grid' },
              { label: 'Banquets', tab: 'banquets', icon: Landmark, count: '3 Royal Halls' },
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

          {/* Front Desk Live Feed */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Today's Arrival & Departure Schedule</h3>
                <p className="text-xs text-gray-500">Express Aadhaar digital verified check-ins and folios</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate?.('check-in')}
                className="text-xs font-bold text-purple-700 hover:underline inline-flex items-center gap-1 shrink-0 whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                <span>Full Reception List</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl border border-purple-100 bg-purple-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-black text-xs text-gray-900 block">Room 304 • Executive Suite</span>
                  <span className="text-[11px] text-gray-600">Mr. K. Rajasekhar (Business Corporate) • Check-Out Tomorrow</span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 self-start sm:self-auto shrink-0">
                  Checked In (Aadhaar OK)
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-black text-xs text-gray-900 block">Room 210 • Deluxe Double</span>
                  <span className="text-[11px] text-gray-600">Dr. Sudheer & Family • Arrival: 03:00 PM (Direct Booking)</span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 self-start sm:self-auto shrink-0">
                  Room Clean & Ready
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Hotel Alerts */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-3">
            <h3 className="font-extrabold text-sm text-gray-900">Property Alerts</h3>

            <div className="space-y-2 text-xs">
              <div 
                onClick={() => onNavigate?.('inventory')}
                className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1 cursor-pointer hover:bg-amber-100 transition"
              >
                <div className="flex items-center gap-1.5 font-bold text-amber-900">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Low Stock: Guest Vanity Kits</span>
                </div>
                <p className="text-amber-800 text-[11px]">35 bottles herbal shampoo left (buffer: 50). Restock PO due.</p>
              </div>

              <div 
                onClick={() => onNavigate?.('banquets')}
                className="p-3 rounded-xl bg-purple-50 border border-purple-200 space-y-1 cursor-pointer hover:bg-purple-100 transition"
              >
                <div className="flex items-center gap-1.5 font-bold text-purple-900">
                  <Landmark className="w-3.5 h-3.5 text-purple-600" />
                  <span>Grand Kohinoor Hall Tonight</span>
                </div>
                <p className="text-purple-800 text-[11px]">Doctors Association Medical Summit Dinner (250 pax).</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
