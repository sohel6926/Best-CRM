import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { CrmMobileWorkspaceTools } from '../shared/CrmWorkspaceActionsContext';
import {
  LayoutDashboard,
  Trophy,
  Store,
  Sparkles,
  Building2,
  Receipt,
  BookOpen,
  Package,
  ShoppingBag,
  Truck,
  ShieldCheck,
  AlertCircle,
  UserCheck,
  DollarSign,
  BarChart3,
  Menu,
  X,
  ChevronDown,
  Plus,
  Clock,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { CrmModuleBoard, ModuleConfig } from '../shared/CrmModuleBoard';

const BAKERY_MODULE_CONFIGS: Record<string, ModuleConfig> = {
  batches: {
    title: 'Daily Oven Bake Batches & Shelf-Life',
    subtitle: 'Track morning/evening oven batches, shelf-life expiry (FEFO), and counter stock.',
    addLabel: 'Add Batch',
    statusOptions: ['Fresh', 'Low Stock', 'Expired Lock', 'Closed'],
    fields: [
      { key: 'itemName', label: 'Baked Item / Meal' },
      { key: 'unit', label: 'Counter / Unit', type: 'select', options: ['Bakery Counter', 'Office Canteen', 'College Canteen'] },
      { key: 'produced', label: 'Produced Qty', type: 'number' },
      { key: 'expiry', label: 'Shelf-Life Date' },
    ],
    initialRows: [
      { id: 'BK-101', itemName: 'Pineapple & Chocolate Truffle Cakes', unit: 'Bakery Counter', produced: 45, expiry: '2026-12-19', status: 'Fresh' },
      { id: 'BK-102', itemName: 'Veg Puffs & Samosa Trays', unit: 'College Canteen', produced: 400, expiry: '2026-12-17', status: 'Low Stock' },
      { id: 'BK-103', itemName: 'Milk Bread & Bun Loaves', unit: 'Bakery Counter', produced: 120, expiry: '2026-12-20', status: 'Fresh' },
    ],
  },
  cakes: {
    title: 'Custom Cake & Festival Pre-Orders',
    subtitle: 'Manage birthday/wedding cake orders, weight, flavor, message, and pickup time.',
    addLabel: 'New Cake Order',
    statusOptions: ['Booked', 'Baking', 'Icing Ready', 'Delivered'],
    fields: [
      { key: 'customer', label: 'Customer & Phone' },
      { key: 'flavor', label: 'Flavor & Weight' },
      { key: 'message', label: 'Cake Message' },
      { key: 'pickup', label: 'Pickup Time' },
    ],
    initialRows: [
      { id: 'CK-201', customer: 'Sneha Reddy (9849011223)', flavor: 'Belgian Chocolate 2kg', message: 'Happy Birthday Aarav', pickup: 'Today 06:00 PM', status: 'Icing Ready' },
      { id: 'CK-202', customer: 'TechPark HR (9700122334)', flavor: 'Butterscotch 5kg Sheet', message: 'Annual Day 2026', pickup: 'Tomorrow 11:00 AM', status: 'Booked' },
    ],
  },
  canteens: {
    title: 'Office & College Canteen Contracts',
    subtitle: 'Manage daily Breakfast, Lunch, and Tea/Snacks meal counts and monthly billing.',
    addLabel: 'Add Canteen',
    statusOptions: ['Active', 'Billing Due', 'Paused'],
    fields: [
      { key: 'campus', label: 'Office / College Name' },
      { key: 'mealPlan', label: 'Meals Covered' },
      { key: 'dailyCount', label: 'Daily Pax', type: 'number' },
      { key: 'monthlyValue', label: 'Monthly Bill (₹)', type: 'number' },
    ],
    initialRows: [
      { id: 'CNT-301', campus: 'TechCampus SEZ Canteen', mealPlan: 'Breakfast + Lunch + Tea', dailyCount: 650, monthlyValue: 780000, status: 'Active' },
      { id: 'CNT-302', campus: 'VNR Engineering Hostel Canteen', mealPlan: 'Snacks + Lunch', dailyCount: 420, monthlyValue: 410000, status: 'Billing Due' },
    ],
  },
  counter: {
    title: 'Walk-In Bakery Counter POS & Tokens',
    subtitle: 'Fast token billing for puffs, pastries, cakes, tea/coffee, and UPI/Cash payments.',
    addLabel: 'New POS Bill',
    statusOptions: ['Paid', 'Preparing', 'Cancelled'],
    fields: [
      { key: 'token', label: 'Token #' },
      { key: 'items', label: 'Items Sold' },
      { key: 'mode', label: 'Payment', type: 'select', options: ['UPI', 'Cash', 'Card'] },
      { key: 'amount', label: 'Amount (₹)', type: 'number' },
    ],
    initialRows: [
      { id: 'POS-401', token: '#108', items: '2x Egg Puff, 2x Filter Coffee', mode: 'UPI', amount: 140, status: 'Paid' },
      { id: 'POS-402', token: '#109', items: '1x Black Forest 500g', mode: 'Card', amount: 480, status: 'Paid' },
    ],
  },
  menu: {
    title: 'Bakery SKUs, Canteen Menu & BOM Costing',
    subtitle: 'Standard selling rates, recipe ingredient costs, and allergen/eggless tags.',
    addLabel: 'Add Menu Item',
    statusOptions: ['Active', 'Seasonal', 'Inactive'],
    fields: [
      { key: 'item', label: 'Product / Dish' },
      { key: 'tag', label: 'Veg / Eggless', type: 'select', options: ['Eggless Veg', 'Contains Egg', 'Veg Thali'] },
      { key: 'rate', label: 'Selling Price (₹)', type: 'number' },
      { key: 'cost', label: 'Recipe Cost (₹)', type: 'number' },
    ],
    initialRows: [
      { id: 'MNU-501', item: 'Eggless Truffle Pastry', tag: 'Eggless Veg', rate: 95, cost: 34, status: 'Active' },
      { id: 'MNU-502', item: 'Corporate Executive Thali', tag: 'Veg Thali', rate: 120, cost: 52, status: 'Active' },
    ],
  },
  inventory: {
    title: 'Bakery & Canteen Stockroom (FEFO)',
    subtitle: 'Flour, dairy butter/cream, sugar, and cake box stock with expiry tracking.',
    addLabel: 'Add Stock Item',
    statusOptions: ['Healthy', 'Low Stock', 'FEFO Today', 'Quarantined'],
    fields: [
      { key: 'name', label: 'Ingredient / Box' },
      { key: 'folder', label: 'Folder', type: 'select', options: ['Kirana', 'Dairy', 'Vegetables', 'Disposables', 'Gas'] },
      { key: 'qty', label: 'Stock Qty' },
      { key: 'expiry', label: 'Expiry' },
    ],
    initialRows: [
      { id: 'ING-101', name: 'Bakery Maida & Cake Flour', folder: 'Kirana', qty: '250 kg', expiry: '2027-02-15', status: 'Healthy' },
      { id: 'ING-102', name: 'Fresh Whipping Cream & Butter', folder: 'Dairy', qty: '35 kg', expiry: 'Today FEFO', status: 'FEFO Today' },
      { id: 'ING-103', name: 'Cake Boxes (1kg & 500g)', folder: 'Disposables', qty: '600 pcs', expiry: 'N/A', status: 'Healthy' },
    ],
  },
  purchases: {
    title: 'Dairy, Flour Mill & Vendor Purchases',
    subtitle: 'Purchase orders, goods receipt verification, and supplier rate history.',
    addLabel: 'Add Purchase',
    statusOptions: ['PO Issued', 'GRN Verified', 'Paid'],
    fields: [
      { key: 'vendor', label: 'Supplier' },
      { key: 'items', label: 'Items' },
      { key: 'amount', label: 'Amount (₹)', type: 'number' },
      { key: 'date', label: 'Date' },
    ],
    initialRows: [
      { id: 'PUR-601', vendor: 'Heritage Dairy Distributors', items: 'Butter 20kg + Cream 30L', amount: 18400, date: '2026-12-17', status: 'GRN Verified' },
      { id: 'PUR-602', vendor: 'Sri Venkateshwara Flour Mill', items: 'Maida 10 Bags (500kg)', amount: 19500, date: '2026-12-16', status: 'Paid' },
    ],
  },
  dispatch: {
    title: 'Canteen Van Dispatch & Counter Replenishment',
    subtitle: 'Track hot meal crates and bakery tray deliveries to corporate & college canteens.',
    addLabel: 'Add Dispatch',
    statusOptions: ['Loading', 'In Transit', 'Delivered'],
    fields: [
      { key: 'route', label: 'Destination Canteen / Counter' },
      { key: 'vehicle', label: 'Van & Driver' },
      { key: 'trays', label: 'Trays / Meal Crates' },
      { key: 'time', label: 'Dispatch Time' },
    ],
    initialRows: [
      { id: 'DSP-701', route: 'TechCampus SEZ Canteen', vehicle: 'Van TS09-4412 (Raju)', trays: '24 Hot Crates', time: '11:15 AM', status: 'Delivered' },
      { id: 'DSP-702', route: 'VNR College Canteen', vehicle: 'Van TS09-8820 (Saleem)', trays: '16 Pastry Trays', time: '03:30 PM', status: 'In Transit' },
    ],
  },
  safety: {
    title: 'Oven/Chiller Temp, Expiry & Waste >8% Control',
    subtitle: 'Daily food safety checks, expired pastry quarantine, and leftover waste log.',
    addLabel: 'Add Safety Log',
    statusOptions: ['Passed', 'Action Needed'],
    fields: [
      { key: 'check', label: 'Safety / Waste Check' },
      { key: 'reading', label: 'Reading' },
      { key: 'wastePct', label: 'Waste %' },
      { key: 'by', label: 'Checked By' },
    ],
    initialRows: [
      { id: 'SAF-801', check: 'Pastry Display Chiller', reading: '4.1 °C', wastePct: '2.9%', by: 'Baker Ramesh', status: 'Passed' },
      { id: 'SAF-802', check: 'Canteen Leftover Audit', reading: '14 Meals', wastePct: '2.1%', by: 'Lakshmi Devi', status: 'Passed' },
    ],
  },
  complaints: {
    title: 'Canteen & Bakery Feedback / Complaints',
    subtitle: 'Log quality issues, delayed canteen trays, or cake design corrections.',
    addLabel: 'Add Complaint',
    statusOptions: ['Open', 'Resolved', 'Compensated'],
    fields: [
      { key: 'source', label: 'Counter / Canteen' },
      { key: 'issue', label: 'Issue Details' },
      { key: 'action', label: 'Corrective Action' },
      { key: 'owner', label: 'Assigned To' },
    ],
    initialRows: [
      { id: 'CMP-901', source: 'TechCampus Canteen', issue: 'Sambar container arrived 10m late', action: 'Added buffer van slot', owner: 'Dispatch Lead', status: 'Resolved' },
    ],
  },
  attendance: {
    title: 'Bakery & Canteen Staff Attendance',
    subtitle: 'Track bakers, pastry chefs, canteen servers, and counter cashiers.',
    addLabel: 'Mark Attendance',
    statusOptions: ['Present', 'Late', 'Half-Day', 'Absent'],
    fields: [
      { key: 'name', label: 'Staff Name' },
      { key: 'role', label: 'Role' },
      { key: 'shift', label: 'Shift' },
      { key: 'otHours', label: 'OT (hrs)', type: 'number' },
    ],
    initialRows: [
      { id: 'ATT-101', name: 'Master Baker Ramesh', role: 'Head Pastry Chef', shift: '05:00 AM - 02:00 PM', otHours: 1, status: 'Present' },
      { id: 'ATT-102', name: 'Lakshmi Devi', role: 'Canteen Counter Lead', shift: '07:30 AM - 04:30 PM', otHours: 0, status: 'Present' },
      { id: 'ATT-103', name: 'Imran', role: 'Oven & Tray Helper', shift: '06:00 AM - 03:00 PM', otHours: 2, status: 'Present' },
    ],
  },
  payroll: {
    title: 'Bakery & Canteen Staff Salary Management',
    subtitle: 'Monthly salaries, early-morning shift bonuses, advance deductions, and payouts.',
    addLabel: 'Add Voucher',
    statusOptions: ['Paid', 'Processing', 'Pending'],
    fields: [
      { key: 'name', label: 'Employee Name' },
      { key: 'role', label: 'Role' },
      { key: 'baseSalary', label: 'Base Salary (₹)', type: 'number' },
      { key: 'netPayable', label: 'Net Payable (₹)', type: 'number' },
    ],
    initialRows: [
      { id: 'SAL-101', name: 'Master Baker Ramesh', role: 'Head Pastry Chef', baseSalary: 36000, netPayable: 38000, status: 'Paid' },
      { id: 'SAL-102', name: 'Lakshmi Devi', role: 'Canteen Counter Lead', baseSalary: 22000, netPayable: 22000, status: 'Paid' },
      { id: 'SAL-103', name: 'Imran', role: 'Oven & Tray Helper', baseSalary: 16500, netPayable: 17500, status: 'Processing' },
    ],
  },
  targets: {
    title: 'Bakery & Canteen Monthly Targets',
    subtitle: 'Track bakery counter sales, canteen meal volume, and waste reduction targets.',
    addLabel: 'Add Target',
    statusOptions: ['On Track', 'Achieved', 'Behind'],
    fields: [
      { key: 'metric', label: 'Target Metric' },
      { key: 'targetVal', label: 'Target' },
      { key: 'achievedVal', label: 'Achieved' },
      { key: 'owner', label: 'Owner' },
    ],
    initialRows: [
      { id: 'TGT-01', metric: 'Monthly Combined Revenue', targetVal: '₹12,50,000', achievedVal: '₹10,25,000 (82%)', owner: 'Store Manager', status: 'On Track' },
      { id: 'TGT-02', metric: 'Canteen Daily Meals', targetVal: '1,100 Meals/day', achievedVal: '1,070 Meals/day', owner: 'Lakshmi Devi', status: 'On Track' },
      { id: 'TGT-03', metric: 'Unsold Pastry Waste', targetVal: '< 4.0%', achievedVal: '2.9%', owner: 'Master Baker Ramesh', status: 'Achieved' },
    ],
  },
};

export const BakeryFullSuite: React.FC<{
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
    { id: 'batches', label: 'Daily Baking', icon: Store, badge: 'Batches' },
    { id: 'cakes', label: 'Cake Orders', icon: Sparkles, badge: 'Pre-Orders' },
    { id: 'canteens', label: 'Canteen Billing', icon: Building2, badge: 'Contracts' },
    { id: 'counter', label: 'Counter Billing', icon: Receipt, badge: 'Walk-in' },
    { id: 'menu', label: 'Menu & Dish Cost', icon: BookOpen, badge: 'Recipes' },
    { id: 'inventory', label: 'Inventory', icon: Package, badge: 'Stockroom' },
    { id: 'purchases', label: 'Purchases', icon: ShoppingBag, badge: 'Vendors' },
    { id: 'dispatch', label: 'Dispatch', icon: Truck, badge: 'Delivery' },
    { id: 'safety', label: 'Food Safety & Waste', icon: ShieldCheck, badge: 'Quality' },
    { id: 'complaints', label: 'Complaints', icon: AlertCircle, badge: 'Feedback' },
    { id: 'attendance', label: 'Staff Attendance', icon: UserCheck, badge: 'Daily' },
    { id: 'payroll', label: 'Staff Salary', icon: DollarSign, badge: 'Payouts' },
    { id: 'reports', label: 'Profit Reports', icon: BarChart3, badge: 'Summary' },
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
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Bakery & Canteens OS</span>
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
          Bakery & Canteens OS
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
                  <span>Oven Batches, Cakes & Canteen Command</span>
                </div>
                <h1 className="text-2xl font-black">Bakery & Canteens Command Dashboard</h1>
                <p className="text-xs sm:text-sm text-purple-200 mt-1">
                  Real-time oven shelf-life batches, custom cake pre-orders, corporate/college canteen meals, and counter POS.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('counter')}
                  className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Counter POS</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('cakes')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Cake Orders</span>
                </button>
              </div>
            </div>

            {/* 4 Clickable KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div
                onClick={() => setActiveTab('canteens')}
                className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-[11px] font-bold uppercase">Canteen Meals</span>
                  <Building2 className="w-4 h-4 text-purple-600" />
                </div>
                <p className="text-2xl font-black text-gray-900 mt-1">1,070 / Day</p>
                <span className="text-[10px] text-emerald-600 font-bold">2 Active Campus Contracts</span>
              </div>

              <div
                onClick={() => setActiveTab('cakes')}
                className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-[11px] font-bold uppercase">Custom Cakes</span>
                  <Sparkles className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-2xl font-black text-blue-700 mt-1">28 Active</p>
                <span className="text-[10px] text-gray-500 font-medium">100% On-Time Delivery</span>
              </div>

              <div
                onClick={() => setActiveTab('safety')}
                className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-[11px] font-bold uppercase">Wastage Rate</span>
                  <Clock className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-black text-emerald-700 mt-1">2.9% (Safe)</p>
                <span className="text-[10px] text-emerald-600 font-bold">Well under 8% alert limit</span>
              </div>

              <div
                onClick={() => setActiveTab('reports')}
                className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-purple-300 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-[11px] font-bold uppercase">Monthly Revenue</span>
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-black text-[#1E1B4B] mt-1">₹10.25 L</p>
                <span className="text-[10px] text-gray-500 font-medium">82% of ₹12.50L Target</span>
              </div>
            </div>

            {/* 2-Column Operations Floor */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-[#1E1B4B]">Unit Revenue & Capacity Mix</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('canteens')}
                    className="text-xs font-bold text-[#5B21B6] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Canteens</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-3 text-xs">
                  {[
                    { name: 'TechCampus & Hostel Canteens', meta: '1,070 Meals/day', rev: '₹6,40,000', pct: 84 },
                    { name: 'Main Bakery Counter POS', meta: 'Pastries, Puffs & Bread', rev: '₹2,35,000', pct: 68 },
                    { name: 'Custom Cakes & Festival Boxes', meta: '28 Pre-Orders', rev: '₹1,50,000', pct: 54 },
                  ].map((u) => (
                    <div key={u.name} className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE9FE] space-y-1.5">
                      <div className="flex justify-between font-bold text-[#1E1B4B]">
                        <span>{u.name}</span>
                        <span className="text-[#5B21B6]">{u.rev} ({u.meta})</span>
                      </div>
                      <div className="h-2 rounded-full bg-purple-100 overflow-hidden">
                        <div className="h-full bg-[#7C3AED]" style={{ width: `${u.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-[#1E1B4B]">Oven Shelf-Life & Stock Alerts</h3>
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
                      Fresh Whipping Cream & Butter (35 kg) — FEFO Today
                    </span>
                    <span className="font-extrabold text-[10px] uppercase">Priority</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <span className="flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Pastry Display Chiller (4.1 °C) & Canteen Logs Verified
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
              <h2 className="text-xl font-black text-[#1E1B4B]">Bakery & Canteens Margin Analytics</h2>
              <p className="text-xs text-[#64748B]">Unit-wise revenue, ingredient food cost, and net profit contribution.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-2 shadow-2xs">
                <div className="text-xs text-gray-500 font-bold">Canteen Contracts</div>
                <div className="text-2xl font-black text-[#1E1B4B]">₹6,40,000</div>
                <div className="text-xs font-bold text-emerald-600">Net Margin: 34.5% • 1,070 Meals/day</div>
              </div>
              <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-2 shadow-2xs">
                <div className="text-xs text-gray-500 font-bold">Bakery Counter POS</div>
                <div className="text-2xl font-black text-[#1E1B4B]">₹2,35,000</div>
                <div className="text-xs font-bold text-emerald-600">Net Margin: 48.0% • High Turn</div>
              </div>
              <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-2 shadow-2xs">
                <div className="text-xs text-gray-500 font-bold">Custom Cakes & Boxes</div>
                <div className="text-2xl font-black text-[#1E1B4B]">₹1,50,000</div>
                <div className="text-xs font-bold text-emerald-600">Net Margin: 52.0% • 28 Orders</div>
              </div>
            </div>
          </div>
        )}

        {BAKERY_MODULE_CONFIGS[activeTab] && (
          <CrmModuleBoard
            key={activeTab}
            crmId="bakery-canteen-crm"
            moduleKey={activeTab}
            config={BAKERY_MODULE_CONFIGS[activeTab]}
            onNotify={onNotify}
          />
        )}
      </main>
    </div>
  );
};
