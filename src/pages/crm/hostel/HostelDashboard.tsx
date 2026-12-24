import React from 'react';
import { 
  BedDouble, Users, CreditCard, ShieldAlert, Wrench, 
  Clock, Plus, ArrowRight, CheckCircle2, AlertTriangle, 
  Sparkles, IndianRupee, Utensils, Zap, Package, Trophy
} from 'lucide-react';

export const HostelDashboard: React.FC<{ onNavigate?: (tab: string) => void; onNotify?: (msg: string) => void }> = ({ onNavigate, onNotify }) => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 rounded-2xl p-6 text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Hostel & PG Control Center
          </div>
          <h1 className="text-2xl font-black">Hostel Command Dashboard</h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Real-time bed occupancy, rent collection pacing, biometric curfew passes, and facility repairs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate?.('residents')}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Admit Resident
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('billing')}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            Collect Rent
          </button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div 
          onClick={() => onNavigate?.('rooms')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[11px] font-bold uppercase">Bed Occupancy</span>
            <BedDouble className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-purple-900 mt-1">120 / 132</p>
          <span className="text-[10px] text-emerald-600 font-bold">91% Full • 12 Beds Vacant</span>
        </div>

        <div 
          onClick={() => onNavigate?.('billing')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[11px] font-bold uppercase">Monthly Rent Collected</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">₹9.60 Lakhs</p>
          <span className="text-[10px] text-gray-500 font-medium">Pending: ₹1.20L (14 Dues)</span>
        </div>

        <div 
          onClick={() => onNavigate?.('gate-pass')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[11px] font-bold uppercase">Today's Gate Passes</span>
            <ShieldAlert className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-1">14 Issued</p>
          <span className="text-[10px] text-gray-500 font-medium">09:30 PM Curfew Lock</span>
        </div>

        <div 
          onClick={() => onNavigate?.('complaints')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[11px] font-bold uppercase">Repair Requests</span>
            <Wrench className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-blue-600 mt-1">2 Open</p>
          <span className="text-[10px] text-gray-500 font-medium">Plumbing & Geyser</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Quick Shortcuts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Inventory', tab: 'inventory', icon: Package, count: 'Linen & Spares' },
              { label: 'Targets', tab: 'targets', icon: Trophy, count: '95% Occupancy' },
              { label: 'Today Tasks', tab: 'tasks', icon: Clock, count: '6 Shift Duties' },
              { label: 'Mess Menu', tab: 'mess', icon: Utensils, count: '7-Day Rotation' },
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

          {/* Occupancy and Rent Watch */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Floor-Wise Occupancy & Dues</h3>
                <p className="text-xs text-gray-500">Live bed allocation and pending fee collection status</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate?.('rooms')}
                className="text-xs font-bold text-purple-700 hover:underline inline-flex items-center gap-1 shrink-0 whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                <span>View All Rooms</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl border border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-xs text-gray-900 block">Ground Floor (AC Deluxe 2-Sharing)</span>
                  <span className="text-[11px] text-gray-500">Rooms G01-G10 • 20/20 Beds Occupied</span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 self-start sm:self-auto shrink-0">
                  100% Full
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-xs text-gray-900 block">1st Floor (Non-AC 3-Sharing)</span>
                  <span className="text-[11px] text-gray-500">Rooms 101-112 • 34/36 Beds Occupied</span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 self-start sm:self-auto shrink-0">
                  2 Vacant Beds
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-xs text-gray-900 block">2nd Floor (Standard 4-Sharing)</span>
                  <span className="text-[11px] text-gray-500">Rooms 201-212 • 42/48 Beds Occupied</span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800 self-start sm:self-auto shrink-0">
                  6 Vacant Beds
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Warden Watch & Safety */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-3">
            <h3 className="font-extrabold text-sm text-gray-900">Today's Warden Schedule</h3>

            <div className="space-y-2 text-xs">
              <div 
                onClick={() => onNavigate?.('tasks')}
                className="p-3 rounded-xl bg-purple-50 border border-purple-200 space-y-1 cursor-pointer hover:bg-purple-100 transition"
              >
                <div className="flex items-center gap-1.5 font-bold text-purple-900">
                  <Clock className="w-3.5 h-3.5 text-purple-600" />
                  <span>06:00 AM Sump Pump</span>
                </div>
                <p className="text-purple-800 text-[11px]">Overhead 5000L tanks filled by Caretaker Ramesh.</p>
              </div>

              <div 
                onClick={() => onNavigate?.('mess')}
                className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1 cursor-pointer hover:bg-amber-100 transition"
              >
                <div className="flex items-center gap-1.5 font-bold text-amber-900">
                  <Utensils className="w-3.5 h-3.5 text-amber-600" />
                  <span>Mess Lunch & Dinner</span>
                </div>
                <p className="text-amber-800 text-[11px]">Today: Paneer Butter Masala, Sambar, Hot Rotis.</p>
              </div>

              <div 
                onClick={() => onNavigate?.('gate-pass')}
                className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-1 cursor-pointer hover:bg-red-100 transition"
              >
                <div className="flex items-center gap-1.5 font-bold text-red-900">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                  <span>09:30 PM Night Roll Call</span>
                </div>
                <p className="text-red-800 text-[11px]">Biometric gate locking. SMS alert parents of missing students.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
