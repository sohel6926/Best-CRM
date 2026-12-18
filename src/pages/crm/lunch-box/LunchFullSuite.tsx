import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Utensils, Users, Calendar, Truck, Sparkles, 
  RotateCcw, Building2, MessageSquare, Package, 
  ChevronRight, Printer, Share2, CheckCircle2, ShieldCheck, Clock,
  Menu, X, ChevronDown, CreditCard, Smartphone, BarChart3,
  LayoutDashboard, Trophy
} from 'lucide-react';
import { LunchDashboard } from './LunchDashboard';
import { LunchTargets } from './LunchTargets';
import { LunchManifest } from './LunchManifest';
import { LunchSubscribers } from './LunchSubscribers';
import { LunchCalendar } from './LunchCalendar';
import { LunchRoutes } from './LunchRoutes';
import { LunchMenu } from './LunchMenu';
import { TiffinSlots } from './TiffinSlots';
import { TiffinCounterPos } from './TiffinCounterPos';
import { LunchFeedback } from './LunchFeedback';
import { LunchInventory } from './LunchInventory';
import { LunchPlans } from './LunchPlans';
import { LunchWallet } from './LunchWallet';
import { LunchCustomerPortal } from './LunchCustomerPortal';
import { LunchReports } from './LunchReports';
import { LunchCooking } from './LunchCooking';
import { LunchDispatch } from './LunchDispatch';
import { LunchPayroll } from './LunchPayroll';
import { UserCheck, DollarSign } from 'lucide-react';
import { Flame } from 'lucide-react';

export type LunchSubPage = 
  | 'dashboard'
  | 'targets'
  | 'manifest' 
  | 'subscribers' 
  | 'calendar' 
  | 'cooking'
  | 'dispatch'
  | 'routes' 
  | 'menu' 
  | 'slots'
  | 'counter'
  | 'feedback' 
  | 'inventory'
  | 'plans'
  | 'wallet'
  | 'attendance'
  | 'payroll'
  | 'portal'
  | 'reports';

export const LunchFullSuite: React.FC<{ onNotify?: (msg: string) => void; banner?: React.ReactNode; statusNotification?: React.ReactNode }> = ({ onNotify, banner, statusNotification }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const validTabs: LunchSubPage[] = [
    'dashboard', 'targets', 'manifest', 'subscribers', 'calendar', 'cooking', 'dispatch', 'routes', 'menu', 
    'slots', 'counter', 'feedback', 'inventory',
    'plans', 'wallet', 'attendance', 'payroll', 'portal', 'reports'
  ];
  const tabFromUrl = searchParams.get('tab') as LunchSubPage;
  const activeSubPage: LunchSubPage = validTabs.includes(tabFromUrl) ? tabFromUrl : 'dashboard';

  const setActiveSubPage = (tab: LunchSubPage) => {
    setSearchParams({ tab });
    setMobileMenuOpen(false);
  };

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: 'Overview' },
    { id: 'targets', label: 'Targets', icon: Trophy, badge: '300/Day' },
    { id: 'manifest', label: 'Manifest', icon: Utensils, badge: '9:00 AM Lock' },
    { id: 'subscribers', label: 'Subscribers', icon: Users, badge: '112 Active' },
    { id: 'calendar', label: 'Pauses', icon: Calendar, badge: '8:30 AM Cut' },
    { id: 'cooking', label: 'Cooking', icon: Flame, badge: 'Live Vats' },
    { id: 'dispatch', label: 'Dispatch', icon: Truck, badge: 'Runsheets' },
    { id: 'routes', label: 'Routes', icon: Truck, badge: '4 Corridors' },
    { id: 'menu', label: 'Menu', icon: Sparkles, badge: 'Week 1 Live' },
    { id: 'slots', label: 'Slots', icon: Clock, badge: '4 Slots' },
    { id: 'counter', label: 'Counter', icon: CreditCard, badge: 'Walk-in POS' },
    { id: 'feedback', label: 'Ratings', icon: MessageSquare, badge: '4.85 ★' },
    { id: 'inventory', label: 'Inventory', icon: Package, badge: 'Begum Bazar' },
    { id: 'plans', label: 'Plans', icon: Calendar, badge: 'Packages' },
    { id: 'wallet', label: 'Wallet', icon: CreditCard, badge: 'Prepaid' },
    { id: 'attendance', label: 'Attendance', icon: UserCheck, badge: 'Daily' },
    { id: 'payroll', label: 'Payroll', icon: DollarSign, badge: 'Salaries' },
    { id: 'portal', label: 'Portal', icon: Smartphone, badge: 'App View' },
    { id: 'reports', label: 'Reports', icon: BarChart3, badge: 'Analytics' },
  ];

  const currentNav = navigationItems.find(n => n.id === activeSubPage) || navigationItems[0];

  return (
    <div className="flex flex-col lg:flex-row flex-1 w-full min-h-[calc(100vh-57px)]">
      {/* Mobile-Only Navigation Bar & Quick Tabs */}
      <div className="lg:hidden w-full space-y-2.5">
        <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex items-center gap-2 text-xs font-extrabold text-[#1E1B4B] bg-[#F1F5F9] hover:bg-[#E2E8F0] px-3 py-2 rounded-xl transition cursor-pointer"
          >
            <Menu className="h-4 w-4 text-[#5B21B6]" />
            <span className="truncate max-w-[170px]">{currentNav.label}</span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px] bg-[#5B21B6] text-white">
              {currentNav.badge}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="text-xs font-bold text-[#5B21B6] px-3 py-2 rounded-xl border border-purple-200 bg-purple-50 cursor-pointer"
          >
            All 17 Modules ▾
          </button>
        </div>

        {/* Mobile Swipeable Quick Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 -mx-1 px-1">
          {navigationItems.map(item => {
            const Icon = item.icon;
            const isActive = activeSubPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSubPage(item.id as LunchSubPage)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#5B21B6] text-white shadow-xs'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-[#5B21B6]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden animate-in fade-in">
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs" 
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl p-4 overflow-y-auto z-10 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Lunch Boxes OS</span>
                  <h3 className="font-extrabold text-sm text-[#1E1B4B]">Navigation Menu</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Links */}
              <nav className="space-y-1">
                {navigationItems.map(item => {
                  const Icon = item.icon;
                  const isActive = activeSubPage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSubPage(item.id as LunchSubPage)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold transition cursor-pointer text-left ${
                        isActive
                          ? 'bg-[#5B21B6] text-white shadow-xs'
                          : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#1E1B4B]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-[#5B21B6]'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            isActive ? 'bg-white text-[#5B21B6]' : 'bg-[#EDE9FE] text-[#5B21B6]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Quick Action Button in Drawer */}
            <div className="pt-3 border-t border-gray-100 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNotify?.("Daily Route Manifest & Rider Bag Badges Generated!");
                }}
                className="w-full py-2.5 px-3 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-[#5B21B6] text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Dispatch Manifest</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Left Navigation Sidebar - Docked to left edge like Admin Panel */}
      <aside className="hidden lg:block w-64 lg:w-72 shrink-0 border-r border-[#E2E8F0] bg-white p-4 space-y-4 lg:sticky lg:top-[57px] h-[calc(100vh-57px)] overflow-y-auto">
        <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Lunch Box OS</span>
            <h3 className="font-extrabold text-sm text-[#1E1B4B]">Navigation Menu</h3>
          </div>
          <span className="px-2 py-0.5 bg-[#EDE9FE] text-[#5B21B6] text-[10px] font-extrabold rounded-full border border-purple-200">
            17 Modules
          </span>
        </div>

        {/* Vertical Navigation Buttons */}
        <nav className="space-y-1">
          {navigationItems.map(item => {
            const Icon = item.icon;
            const isActive = activeSubPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSubPage(item.id as LunchSubPage)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold transition cursor-pointer text-left ${
                  isActive
                    ? 'bg-[#5B21B6] text-white shadow-xs'
                    : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#1E1B4B]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-[#5B21B6]'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      isActive ? 'bg-white text-[#5B21B6]' : 'bg-[#EDE9FE] text-[#5B21B6]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Kitchen Operations Card */}
        <div className="p-3.5 bg-gradient-to-br from-[#FAF8FF] to-[#EDE9FE]/40 rounded-xl border border-[#DDD6FE] space-y-2 text-xs">
          <div className="flex items-center justify-between font-bold text-[#1E1B4B]">
            <span>Today's Lunch Dispatch</span>
            <span className="text-emerald-700 font-extrabold">264 Boxes</span>
          </div>
          <div className="space-y-1 text-[11px] text-[#475569]">
            <div className="flex justify-between">
              <span>Veg Deluxe:</span>
              <span className="font-semibold text-gray-800">160 Boxes</span>
            </div>
            <div className="flex justify-between">
              <span>Non-Veg Special:</span>
              <span className="font-semibold text-red-700">52 Boxes</span>
            </div>
            <div className="flex justify-between">
              <span>High-Protein / Diet:</span>
              <span className="font-semibold text-purple-700">52 Boxes</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-purple-200/60 text-purple-900 font-bold">
              <span>Riders in Transit:</span>
              <span>4 Corridors</span>
            </div>
          </div>
        </div>

        {/* Quick Dispatch Action Button */}
        <button
          type="button"
          onClick={() => onNotify?.('Triggered all corridor route manifests to delivery riders via WhatsApp!')}
          className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#1E1B4B] hover:bg-[#2E1065] text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs"
        >
          <Clock className="h-3.5 w-3.5 text-amber-300" />
          <span>Dispatch Rider Alert</span>
        </button>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-6 space-y-5">
        {banner}
        {statusNotification}

        {/* Breadcrumb Header */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] px-5 py-3 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-gray-500">Tiffin CRM</span>
            <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
            <span className="font-extrabold text-[#5B21B6]">{currentNav.label}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNotify?.(`Generated daily run report for ${currentNav.label}`)}
              className="inline-flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-[#5B21B6] bg-gray-50 hover:bg-purple-50 px-3 py-1.5 rounded-lg border border-gray-200 transition"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print Daily Sheet</span>
            </button>
          </div>
        </div>

        {/* Dynamic Sub-Page Content */}
        {activeSubPage === 'dashboard' && <LunchDashboard onNavigate={setActiveSubPage} onNotify={onNotify} />}
        {activeSubPage === 'targets' && <LunchTargets onNotify={onNotify} />}
        {activeSubPage === 'manifest' && <LunchManifest onNotify={onNotify} />}
        {activeSubPage === 'subscribers' && <LunchSubscribers onNotify={onNotify} />}
        {activeSubPage === 'calendar' && <LunchCalendar onNotify={onNotify} />}
        {activeSubPage === 'cooking' && <LunchCooking onNotify={onNotify} />}
        {activeSubPage === 'dispatch' && <LunchDispatch onNotify={onNotify} />}
        {activeSubPage === 'routes' && <LunchRoutes onNotify={onNotify} />}
        {activeSubPage === 'menu' && <LunchMenu onNotify={onNotify} />}
        {activeSubPage === 'slots' && <TiffinSlots onNotify={onNotify} />}
        {activeSubPage === 'counter' && <TiffinCounterPos onNotify={onNotify} />}
        {activeSubPage === 'feedback' && <LunchFeedback onNotify={onNotify} />}
        {activeSubPage === 'inventory' && <LunchInventory onNotify={onNotify} />}
        {activeSubPage === 'plans' && <LunchPlans onNotify={onNotify} />}
        {activeSubPage === 'wallet' && <LunchWallet onNotify={onNotify} />}
        {activeSubPage === 'attendance' && <LunchPayroll onNotify={onNotify} initialTab="attendance" />}
        {activeSubPage === 'payroll' && <LunchPayroll onNotify={onNotify} initialTab="salary" />}
        {activeSubPage === 'portal' && <LunchCustomerPortal onNotify={onNotify} />}
        {activeSubPage === 'reports' && <LunchReports onNotify={onNotify} />}
      </main>
    </div>
  );
};
