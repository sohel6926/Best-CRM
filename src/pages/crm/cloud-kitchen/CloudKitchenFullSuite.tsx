import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { CrmMobileWorkspaceTools } from '../shared/CrmWorkspaceActionsContext';
import {
  LayoutDashboard,
  Trophy,
  Store,
  ShoppingCart,
  BookOpen,
  Flame,
  Package,
  ShoppingBag,
  Truck,
  FileText,
  ShieldCheck,
  AlertCircle,
  UserCheck,
  DollarSign,
  BarChart3,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  Plus,
  Clock,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { CrmModuleBoard, ModuleConfig } from '../shared/CrmModuleBoard';

const CLOUD_MODULE_CONFIGS: Record<string, ModuleConfig> = {
  brands: {
    title: 'Virtual Brands & Aggregator Channels',
    subtitle: 'Manage multiple virtual brands, Swiggy/Zomato commissions, and kitchen hub mapping.',
    addLabel: 'Add Brand',
    statusOptions: ['Live', 'Paused', 'Onboarding'],
    fields: [
      { key: 'brand', label: 'Brand Name' },
      { key: 'hub', label: 'Kitchen Hub' },
      { key: 'channels', label: 'Channels' },
      { key: 'commission', label: 'Aggregator %' },
    ],
    initialRows: [
      { id: 'BRD-01', brand: 'Biryani House Express', hub: 'Madhapur Central', channels: 'Swiggy, Zomato, ONDC', commission: '22%', status: 'Live' },
      { id: 'BRD-02', brand: 'Healthy Bowl Co.', hub: 'Gachibowli Hub', channels: 'Swiggy, Direct', commission: '18%', status: 'Live' },
      { id: 'BRD-03', brand: 'Midnight Chinese Wok', hub: 'Kondapur Hub', channels: 'Zomato, Direct', commission: '20%', status: 'Live' },
    ],
  },
  orders: {
    title: 'Multi-Brand Live KDS Orders',
    subtitle: 'Track incoming aggregator & direct orders from prep to rider handover.',
    addLabel: 'Add Order',
    statusOptions: ['Prep', 'Packing', 'Dispatched', 'Cancelled'],
    fields: [
      { key: 'brand', label: 'Virtual Brand' },
      { key: 'channel', label: 'Channel', type: 'select', options: ['Swiggy', 'Zomato', 'ONDC', 'Direct'] },
      { key: 'items', label: 'Order Items' },
      { key: 'amount', label: 'Bill (₹)', type: 'number' },
    ],
    initialRows: [
      { id: 'CK-901', brand: 'Biryani House Express', channel: 'Swiggy', items: '2x Chicken Dum Biryani + Raita', amount: 640, status: 'Prep' },
      { id: 'CK-902', brand: 'Healthy Bowl Co.', channel: 'Zomato', items: '1x Quinoa Paneer Bowl', amount: 320, status: 'Packing' },
      { id: 'CK-903', brand: 'Midnight Chinese Wok', channel: 'Direct', items: '3x Schezwan Noodles', amount: 890, status: 'Dispatched' },
    ],
  },
  menu: {
    title: 'Menu Catalogue & Recipe BOM Costing',
    subtitle: 'Dish selling prices, sub-recipe portion cost, and gross margin %.',
    addLabel: 'Add Dish',
    statusOptions: ['Active', 'Out of Stock', 'Draft'],
    fields: [
      { key: 'dish', label: 'Dish Name' },
      { key: 'brand', label: 'Brand' },
      { key: 'price', label: 'Price (₹)', type: 'number' },
      { key: 'foodCost', label: 'BOM Cost (₹)', type: 'number' },
    ],
    initialRows: [
      { id: 'DSH-101', dish: 'Hyderabadi Chicken Dum Biryani', brand: 'Biryani House', price: 320, foodCost: 112, status: 'Active' },
      { id: 'DSH-102', dish: 'Peri-Peri Paneer Quinoa Bowl', brand: 'Healthy Bowl Co.', price: 310, foodCost: 98, status: 'Active' },
      { id: 'DSH-103', dish: 'Veg Hakka Noodles & Manchurian', brand: 'Midnight Wok', price: 260, foodCost: 78, status: 'Active' },
    ],
  },
  cooking: {
    title: 'Kitchen Prep Stations & Live Batches',
    subtitle: 'Monitor biryani handis, wok stations, tandoor prep, and cooked vs leftover yield.',
    addLabel: 'Add Batch',
    statusOptions: ['Cooking', 'Ready', 'Closed'],
    fields: [
      { key: 'station', label: 'Prep Station', type: 'select', options: ['Biryani Bhatthi', 'Chinese Wok', 'Tandoor', 'Cold Prep'] },
      { key: 'batchItem', label: 'Batch Dish' },
      { key: 'portions', label: 'Portions', type: 'number' },
      { key: 'chef', label: 'Station Chef' },
    ],
    initialRows: [
      { id: 'BAT-201', station: 'Biryani Bhatthi', batchItem: 'Chicken Dum Handi (25kg)', portions: 80, chef: 'Master Chef Karthik', status: 'Cooking' },
      { id: 'BAT-202', station: 'Cold Prep', batchItem: 'Quinoa & Roasted Veggies', portions: 50, chef: 'Chef Ananya', status: 'Ready' },
    ],
  },
  inventory: {
    title: 'Cloud Kitchen Stockroom & FEFO',
    subtitle: 'Raw materials, packaging boxes, expiry dates, and safety stock alerts.',
    addLabel: 'Add Stock Item',
    statusOptions: ['Healthy', 'Low Stock', 'FEFO Today', 'Quarantined'],
    fields: [
      { key: 'item', label: 'Ingredient / Packaging' },
      { key: 'category', label: 'Category', type: 'select', options: ['Kirana', 'Non-Veg', 'Vegetables', 'Dairy', 'Disposables'] },
      { key: 'qty', label: 'Available Qty' },
      { key: 'expiry', label: 'Expiry / Batch' },
    ],
    initialRows: [
      { id: 'SKU-101', item: 'Aged Basmati Rice', category: 'Kirana', qty: '180 kg', expiry: '2026-12-30', status: 'Healthy' },
      { id: 'SKU-102', item: 'Fresh Chicken Cuts', category: 'Non-Veg', qty: '45 kg', expiry: 'Today FEFO', status: 'FEFO Today' },
      { id: 'SKU-103', item: 'Leak-Proof 750ml Containers', category: 'Disposables', qty: '1,200 pcs', expiry: 'N/A', status: 'Healthy' },
    ],
  },
  purchases: {
    title: 'Mandi Purchases & Vendor POs',
    subtitle: 'Daily raw material procurement, GRN verification, and vendor bills.',
    addLabel: 'Add Purchase',
    statusOptions: ['PO Issued', 'GRN Verified', 'Paid'],
    fields: [
      { key: 'vendor', label: 'Vendor / Mandi' },
      { key: 'items', label: 'Items' },
      { key: 'amount', label: 'Amount (₹)', type: 'number' },
      { key: 'date', label: 'Date' },
    ],
    initialRows: [
      { id: 'PO-301', vendor: 'Bowenpally Veg Mandi', items: 'Onions, Tomatoes, Coriander', amount: 14500, date: '2026-12-17', status: 'GRN Verified' },
      { id: 'PO-302', vendor: 'Sri Meat Wholesale', items: 'Fresh Chicken (50kg)', amount: 11200, date: '2026-12-17', status: 'Paid' },
    ],
  },
  dispatch: {
    title: 'Rider Pickup & Tamper-Seal Dispatch',
    subtitle: 'Track rider arrival, tamper-proof seal numbers, and handover SLA.',
    addLabel: 'Add Dispatch',
    statusOptions: ['Waiting Rider', 'Picked Up', 'Delivered'],
    fields: [
      { key: 'orderRef', label: 'Order ID' },
      { key: 'rider', label: 'Rider Name & Fleet' },
      { key: 'sealNo', label: 'Tamper Seal #' },
      { key: 'handoverTime', label: 'Handover Time' },
    ],
    initialRows: [
      { id: 'DSP-401', orderRef: 'CK-901', rider: 'Mahesh (Swiggy)', sealNo: 'SL-8821', handoverTime: '01:12 PM', status: 'Picked Up' },
      { id: 'DSP-402', orderRef: 'CK-903', rider: 'Raju (Direct Fleet)', sealNo: 'SL-8822', handoverTime: '01:20 PM', status: 'Delivered' },
    ],
  },
  billing: {
    title: 'Aggregator Settlements & GST Invoices',
    subtitle: 'Gross sales, aggregator commission deductions, GST, and net bank payouts.',
    addLabel: 'Add Settlement',
    statusOptions: ['Settled', 'Pending', 'Disputed'],
    fields: [
      { key: 'channel', label: 'Platform / Customer' },
      { key: 'period', label: 'Cycle' },
      { key: 'gross', label: 'Gross Sales (₹)', type: 'number' },
      { key: 'netPayout', label: 'Net Payout (₹)', type: 'number' },
    ],
    initialRows: [
      { id: 'INV-501', channel: 'Swiggy Weekly Payout', period: 'Dec 08 - Dec 14', gross: 248000, netPayout: 193440, status: 'Settled' },
      { id: 'INV-502', channel: 'Zomato Weekly Payout', period: 'Dec 08 - Dec 14', gross: 185000, netPayout: 148000, status: 'Pending' },
    ],
  },
  safety: {
    title: 'FSSAI Hygiene, Temp Logs & Waste Check',
    subtitle: 'Chiller temperatures, oil TDS, and >8% wastage monitoring.',
    addLabel: 'Add Safety Log',
    statusOptions: ['Passed', 'Action Needed'],
    fields: [
      { key: 'checkpoint', label: 'FSSAI Checkpoint' },
      { key: 'reading', label: 'Reading / Value' },
      { key: 'wastePct', label: 'Waste %' },
      { key: 'inspector', label: 'Checked By' },
    ],
    initialRows: [
      { id: 'FSS-601', checkpoint: 'Walk-in Chiller Temp', reading: '3.2 °C', wastePct: '2.4%', inspector: 'QA Lavanya', status: 'Passed' },
      { id: 'FSS-602', checkpoint: 'Frying Oil TPM Check', reading: '14% TPM', wastePct: '3.1%', inspector: 'Chef Karthik', status: 'Passed' },
    ],
  },
  complaints: {
    title: 'Order Complaints & Refund Recovery',
    subtitle: 'Track missing items, spillage, or late delivery tickets with root cause.',
    addLabel: 'Add Complaint',
    statusOptions: ['Open', 'Resolved', 'Refunded'],
    fields: [
      { key: 'orderRef', label: 'Order #' },
      { key: 'issue', label: 'Issue / Root Cause' },
      { key: 'channel', label: 'Channel' },
      { key: 'amount', label: 'Credit / Refund (₹)', type: 'number' },
    ],
    initialRows: [
      { id: 'CMP-701', orderRef: 'CK-884', issue: 'Missing Raita Cup (Packing)', channel: 'Swiggy', amount: 40, status: 'Resolved' },
    ],
  },
  attendance: {
    title: 'Cloud Kitchen Staff Attendance',
    subtitle: 'Daily shift punch-in, late marks, and overtime tracking for kitchen & packing crew.',
    addLabel: 'Mark Attendance',
    statusOptions: ['Present', 'Late', 'Half-Day', 'Absent'],
    fields: [
      { key: 'name', label: 'Staff Name' },
      { key: 'role', label: 'Station / Role' },
      { key: 'shift', label: 'Shift Timing' },
      { key: 'otHours', label: 'Overtime (hrs)', type: 'number' },
    ],
    initialRows: [
      { id: 'ATT-101', name: 'Chef Karthik', role: 'KDS Lead', shift: '10:00 AM - 08:00 PM', otHours: 2, status: 'Present' },
      { id: 'ATT-102', name: 'Raju Yadav', role: 'Tandoor & Wok', shift: '11:00 AM - 09:00 PM', otHours: 0, status: 'Present' },
      { id: 'ATT-103', name: 'Suresh Kumar', role: 'Dispatch Packer', shift: '12:00 PM - 10:00 PM', otHours: 1, status: 'Late' },
    ],
  },
  payroll: {
    title: 'Cloud Kitchen Staff Salary Management',
    subtitle: 'Monthly base salaries, overtime bonuses, advance deductions, and bank payouts.',
    addLabel: 'Add Voucher',
    statusOptions: ['Paid', 'Processing', 'Pending'],
    fields: [
      { key: 'name', label: 'Employee Name' },
      { key: 'role', label: 'Role' },
      { key: 'baseSalary', label: 'Base Salary (₹)', type: 'number' },
      { key: 'netPayable', label: 'Net Payable (₹)', type: 'number' },
    ],
    initialRows: [
      { id: 'SAL-101', name: 'Chef Karthik', role: 'KDS Lead', baseSalary: 34000, netPayable: 36500, status: 'Paid' },
      { id: 'SAL-102', name: 'Raju Yadav', role: 'Tandoor & Wok', baseSalary: 24000, netPayable: 22500, status: 'Paid' },
      { id: 'SAL-103', name: 'Suresh Kumar', role: 'Dispatch Packer', baseSalary: 18000, netPayable: 18500, status: 'Processing' },
    ],
  },
  targets: {
    title: 'Cloud Kitchen Monthly Targets',
    subtitle: 'Track GMV, daily order volume, and kitchen margin targets across virtual brands.',
    addLabel: 'Add Target',
    statusOptions: ['On Track', 'Achieved', 'Behind'],
    fields: [
      { key: 'metric', label: 'Target Metric' },
      { key: 'targetVal', label: 'Target' },
      { key: 'achievedVal', label: 'Achieved' },
      { key: 'owner', label: 'Owner' },
    ],
    initialRows: [
      { id: 'TGT-01', metric: 'Monthly Gross GMV', targetVal: '₹12,00,000', achievedVal: '₹9,40,000 (78%)', owner: 'Ops Manager', status: 'On Track' },
      { id: 'TGT-02', metric: 'Daily Average Orders', targetVal: '450 Orders/day', achievedVal: '412 Orders/day', owner: 'Chef Karthik', status: 'On Track' },
      { id: 'TGT-03', metric: 'Kitchen Wastage Cap', targetVal: '< 5.0%', achievedVal: '2.8%', owner: 'QA Lavanya', status: 'Achieved' },
    ],
  },
};

export const CloudKitchenFullSuite: React.FC<{
  onNotify?: (msg: string) => void;
  banner?: React.ReactNode;
  statusNotification?: React.ReactNode;
}> = ({ onNotify, banner, statusNotification }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isModuleAllowed } = useApp();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: 'Overview' },
    { id: 'targets', label: 'Sales Targets', icon: Trophy, badge: 'Goals' },
    { id: 'brands', label: 'Online Brands', icon: Store, badge: 'Brands' },
    { id: 'orders', label: 'Live Orders', icon: ShoppingCart, badge: 'Queue' },
    { id: 'menu', label: 'Menu & Dish Cost', icon: BookOpen, badge: 'Recipes' },
    { id: 'cooking', label: 'Cooking', icon: Flame, badge: 'Stations' },
    { id: 'inventory', label: 'Inventory', icon: Package, badge: 'Stockroom' },
    { id: 'purchases', label: 'Purchases', icon: ShoppingBag, badge: 'PO & GRN' },
    { id: 'dispatch', label: 'Dispatch', icon: Truck, badge: 'Riders' },
    { id: 'billing', label: 'Billing', icon: FileText, badge: 'Payouts' },
    { id: 'safety', label: 'Food Safety', icon: ShieldCheck, badge: 'FSSAI' },
    { id: 'complaints', label: 'Complaints', icon: AlertCircle, badge: 'Tickets' },
    { id: 'attendance', label: 'Staff Attendance', icon: UserCheck, badge: 'Daily' },
    { id: 'payroll', label: 'Staff Salary', icon: DollarSign, badge: 'Payouts' },
    { id: 'reports', label: 'Profit Reports', icon: BarChart3, badge: 'Margins' },
  ] as const;

  type TabId = (typeof navItems)[number]['id'];
  const raw = searchParams.get('tab') as TabId;
  const activeTab: TabId = navItems.some((n) => n.id === raw) ? raw : 'dashboard';

  const setActiveTab = (tab: TabId) => {
    setSearchParams({ tab });
    setMobileMenuOpen(false);
  };

  const allowedNavItems = navItems.filter((item) => isModuleAllowed(item.id));
  const currentNav = allowedNavItems.find((n) => n.id === activeTab) || allowedNavItems[0] || navItems[0];

  return (
    <div className="flex flex-col lg:flex-row flex-1 w-full min-w-0 overflow-x-clip min-h-[calc(100vh-57px)]">
      {/* Mobile-Only Navigation Bar */}
      <div className="lg:hidden w-full min-w-0 px-4 pt-3">
        <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex w-full items-center justify-between gap-2 min-w-0 text-xs font-extrabold text-[#1E1B4B] bg-[#F1F5F9] hover:bg-[#E2E8F0] px-3 py-2 rounded-xl transition cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Menu className="h-4 w-4 shrink-0 text-[#5B21B6]" />
              <span className="truncate">{currentNav.label}</span>
              <span className="shrink-0 px-1.5 py-0.5 rounded-full text-[9px] bg-[#5B21B6] text-white">
                {currentNav.badge}
              </span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden animate-in fade-in">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl p-4 overflow-y-auto z-10 flex flex-col space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Cloud Kitchen OS</span>
                <h3 className="font-extrabold text-sm text-[#1E1B4B]">Navigation Menu</h3>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1">
              {allowedNavItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer text-left ${
                      active ? 'bg-[#5B21B6] text-white shadow-xs' : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#1E1B4B]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#5B21B6]'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className={`ml-2 shrink-0 text-[10px] px-2 py-0.5 rounded-full font-extrabold ${active ? 'bg-white text-[#5B21B6]' : 'bg-[#EDE9FE] text-[#5B21B6]'}`}>
                      {item.badge}
                    </span>
                  </button>
                );
              })}
            </nav>
            <CrmMobileWorkspaceTools onAction={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#E2E8F0] p-4 space-y-1 lg:sticky lg:top-[57px] h-[calc(100vh-57px)] overflow-y-auto">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 px-3 pb-2">
          Cloud Kitchen OS
        </div>
        {allowedNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                active ? 'bg-[#7C3AED] text-white' : 'text-gray-700 hover:bg-[#FAF8FF]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-[#FAF8FF] text-[#5B21B6]'}`}>
                {item.badge}
              </span>
            </button>
          );
        })}
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 space-y-5">
        {banner}
        {statusNotification}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Command Center Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 rounded-2xl p-6 text-white shadow-md">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-purple-200 text-xs font-bold mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Multi-Brand KDS & Dispatch Command</span>
                </div>
                <h1 className="text-2xl font-black">Cloud Kitchen Command Dashboard</h1>
                <p className="text-xs sm:text-sm text-purple-200 mt-1">
                  Real-time Swiggy, Zomato & ONDC order queue, prep station batches, FEFO stockroom, and rider dispatch SLA.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Live KDS Queue</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('cooking')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  <span>Prep Stations</span>
                </button>
              </div>
            </div>

            {/* 4 Clickable KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div
                onClick={() => setActiveTab('orders')}
                className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-[11px] font-bold uppercase">Orders Today</span>
                  <ShoppingCart className="w-4 h-4 text-purple-600" />
                </div>
                <p className="text-2xl font-black text-gray-900 mt-1">412 Orders</p>
                <span className="text-[10px] text-emerald-600 font-bold">+19% vs yesterday</span>
              </div>

              <div
                onClick={() => setActiveTab('brands')}
                className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-[11px] font-bold uppercase">Virtual Brands</span>
                  <Store className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-2xl font-black text-blue-700 mt-1">3 Live</p>
                <span className="text-[10px] text-gray-500 font-medium">Swiggy • Zomato • Direct</span>
              </div>

              <div
                onClick={() => setActiveTab('dispatch')}
                className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-[11px] font-bold uppercase">Avg Prep SLA</span>
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-black text-amber-600 mt-1">14 mins</p>
                <span className="text-[10px] text-emerald-600 font-bold">98.2% On-Time Handover</span>
              </div>

              <div
                onClick={() => setActiveTab('reports')}
                className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-[11px] font-bold uppercase">Kitchen Margin</span>
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-black text-emerald-700 mt-1">36.8%</p>
                <span className="text-[10px] text-gray-500 font-medium">₹9.40L Monthly GMV</span>
              </div>
            </div>

            {/* 2-Column Operations Floor */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-[#1E1B4B]">Live Virtual Brand Performance</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('brands')}
                    className="text-xs font-bold text-[#5B21B6] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Manage Brands</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  {[
                    { name: 'Biryani House Express', orders: '164 Orders', rev: '₹68,400', pct: 86, status: 'Peak Load' },
                    { name: 'Healthy Bowl Co.', orders: '128 Orders', rev: '₹44,800', pct: 70, status: 'On SLA' },
                    { name: 'Midnight Chinese Wok', orders: '120 Orders', rev: '₹39,200', pct: 64, status: 'On SLA' },
                  ].map((b) => (
                    <div key={b.name} className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE9FE] space-y-1.5">
                      <div className="flex justify-between font-bold text-[#1E1B4B]">
                        <span>{b.name}</span>
                        <span className="text-[#5B21B6]">{b.rev} ({b.orders})</span>
                      </div>
                      <div className="h-2 rounded-full bg-purple-100 overflow-hidden">
                        <div className="h-full bg-[#7C3AED]" style={{ width: `${b.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-[#1E1B4B]">Kitchen Floor & FEFO Alerts</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inventory')}
                    className="text-xs font-bold text-[#5B21B6] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Stockroom</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                    <span className="flex items-center gap-2 font-bold">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Fresh Chicken Cuts (45 kg) — Use Today (FEFO)
                    </span>
                    <span className="font-extrabold text-[10px] uppercase">Priority</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <span className="flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Walk-in Chiller & Oil TPM Logs Verified
                    </span>
                    <span className="font-extrabold text-[10px] uppercase">FSSAI Pass</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {navItems.filter((n) => n.id !== 'dashboard').map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setActiveTab(n.id)}
                        className="px-2.5 py-1 rounded-lg bg-[#FAF8FF] border border-[#EDE9FE] text-[11px] font-bold text-[#5B21B6] hover:bg-[#EDE9FE] cursor-pointer"
                      >
                        {n.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="space-y-5">
            <div className="bg-white p-5 rounded-2xl border border-[#EDE9FE] shadow-xs">
              <h2 className="text-xl font-black text-[#1E1B4B]">Cloud Kitchen Brand & Margin Analytics</h2>
              <p className="text-xs text-[#64748B]">Net payout after Swiggy/Zomato commissions, BOM food cost, and packaging.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-2 shadow-2xs">
                <div className="text-xs text-gray-500 font-bold">Biryani House Express</div>
                <div className="text-2xl font-black text-[#1E1B4B]">₹6,10,000</div>
                <div className="text-xs font-bold text-emerald-600">Net Margin: 39.2% • 2,140 Orders</div>
              </div>
              <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-2 shadow-2xs">
                <div className="text-xs text-gray-500 font-bold">Healthy Bowl Co.</div>
                <div className="text-2xl font-black text-[#1E1B4B]">₹2,15,000</div>
                <div className="text-xs font-bold text-emerald-600">Net Margin: 41.0% • 890 Orders</div>
              </div>
              <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-2 shadow-2xs">
                <div className="text-xs text-gray-500 font-bold">Midnight Chinese Wok</div>
                <div className="text-2xl font-black text-[#1E1B4B]">₹1,15,000</div>
                <div className="text-xs font-bold text-amber-600">Net Margin: 31.4% • 520 Orders</div>
              </div>
            </div>
          </div>
        )}

        {CLOUD_MODULE_CONFIGS[activeTab] && (
          <CrmModuleBoard
            key={activeTab}
            crmId="cloud-kitchen-crm"
            moduleKey={activeTab}
            config={CLOUD_MODULE_CONFIGS[activeTab]}
            onNotify={onNotify}
          />
        )}
      </main>
    </div>
  );
};
