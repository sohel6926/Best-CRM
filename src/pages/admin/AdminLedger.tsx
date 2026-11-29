import React, { useState } from 'react';
import { 
  BookOpen, TrendingUp, TrendingDown, DollarSign, Download, 
  Calendar, Building2, CheckCircle2, ArrowUpRight, ArrowDownRight, Layers
} from 'lucide-react';

export const AdminLedger: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('FY 2026-27 (YTD)');
  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // P&L Statement breakdown figures
  const pnlData = {
    grossRevenue: 2840000,
    cogs: 1120000, // Raw kirana, Mandi spices, Packaging
    grossProfit: 1720000,
    grossMarginPercent: 60.5,
    operatingExpenses: {
      staffPayroll: 345000,
      logisticsFuel: 68000,
      utilitiesGasPower: 54000,
      marketingAds: 81400,
      rentLeaseGodown: 95000,
      miscAdmin: 22000,
      totalOpex: 665400
    },
    ebitda: 1054600,
    netProfitPercent: 37.1
  };

  // Recent Inflow / Outflow Cashbook ledger entries
  const cashbookEntries = [
    { id: 'TX-801', date: '2026-11-28', description: 'Advance 50% Srikanth Grand Wedding Catering', account: 'HDFC Corporate A/C', type: 'INFLOW', amount: 440000 },
    { id: 'TX-802', date: '2026-11-28', description: 'Begum Bazar Mandi Basmati Rice Settlement', account: 'ICICI Current A/C', type: 'OUTFLOW', amount: 42500 },
    { id: 'TX-803', date: '2026-11-27', description: 'Monthly Corporate Lunch Box Subscriptions (112 Dabbas)', account: 'Razorpay Escrow', type: 'INFLOW', amount: 268800 },
    { id: 'TX-804', date: '2026-11-27', description: 'Commercial LPG Cylinder Gas Refills (6 Units)', account: 'HDFC Corporate A/C', type: 'OUTFLOW', amount: 11400 },
    { id: 'TX-805', date: '2026-11-26', description: 'Ratnadeep Supermarket Wholesale Podi Settlement', account: 'ICICI Current A/C', type: 'INFLOW', amount: 82425 }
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
              <BookOpen className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-[#1E1B4B]">Profit & Loss Statement & Financial Books</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Audited financial health, gross margins, EBITDA profit pacing, and bank cashbook reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-bold bg-white text-gray-700"
          >
            <option value="FY 2026-27 (YTD)">FY 2026-27 (YTD)</option>
            <option value="Q3 Oct - Dec 2026">Q3 Oct - Dec 2026</option>
            <option value="November 2026">November 2026</option>
          </select>
          <button
            type="button"
            onClick={() => notify('Exported full audited P&L statement to Excel!')}
            className="px-3.5 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Financials</span>
          </button>
        </div>
      </div>

      {/* High-level P&L KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Gross Operating Revenue</span>
          <div className="text-2xl font-extrabold text-[#1E1B4B] mt-1">
            ₹{(pnlData.grossRevenue / 100000).toFixed(2)} Lakhs
          </div>
          <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-0.5 mt-0.5">
            <ArrowUpRight className="w-3 h-3" />
            +22.4% vs FY25
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Cost of Goods (COGS)</span>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">
            ₹{(pnlData.cogs / 100000).toFixed(2)} Lakhs
          </div>
          <span className="text-[11px] text-gray-400">Raw Mandi, Spices & Trays</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-xs font-bold text-gray-500">Total Operational OPEX</span>
          <div className="text-2xl font-extrabold text-red-600 mt-1">
            ₹{(pnlData.operatingExpenses.totalOpex / 100000).toFixed(2)} Lakhs
          </div>
          <span className="text-[11px] text-gray-400">Payroll, Rent, Fuel & Gas</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs bg-gradient-to-br from-purple-50/50 to-white">
          <span className="text-xs font-bold text-[#5B21B6]">Net EBITDA Cash Profit</span>
          <div className="text-2xl font-extrabold text-[#5B21B6] mt-1">
            ₹{(pnlData.ebitda / 100000).toFixed(2)} Lakhs
          </div>
          <span className="text-[11px] text-emerald-700 font-extrabold">
            {pnlData.netProfitPercent}% Net Margin
          </span>
        </div>
      </div>

      {/* Two Column Layout: Detailed P&L Breakdown & Cashbook Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: P&L Statement Card */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
          <h3 className="font-extrabold text-sm text-[#1E1B4B] flex items-center justify-between">
            <span>Executive Profit & Loss Ledger Breakdown</span>
            <span className="text-xs text-gray-400">{selectedPeriod}</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-purple-50 rounded-xl border border-purple-100 flex justify-between font-extrabold text-sm text-[#1E1B4B]">
              <span>1. Gross Invoiced Revenue</span>
              <span>₹{pnlData.grossRevenue.toLocaleString('en-IN')}</span>
            </div>

            <div className="pl-4 space-y-1.5 text-gray-600">
              <div className="flex justify-between">
                <span>(-) Raw Kirana, Mandi Oils & Spices</span>
                <span className="font-bold text-gray-800">₹8,40,000</span>
              </div>
              <div className="flex justify-between">
                <span>(-) Packaging Trays, Bharanis & Glass Jars</span>
                <span className="font-bold text-gray-800">₹2,80,000</span>
              </div>
            </div>

            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex justify-between font-extrabold text-gray-900">
              <span>2. Gross Profit (60.5% Gross Margin)</span>
              <span className="text-emerald-700">₹{pnlData.grossProfit.toLocaleString('en-IN')}</span>
            </div>

            <div className="pl-4 space-y-1.5 text-gray-600">
              <div className="flex justify-between">
                <span>(-) Staff Salaries & Kitchen Wages</span>
                <span className="font-bold text-gray-800">₹{pnlData.operatingExpenses.staffPayroll.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>(-) Warehouse Lease & Kitchen Rent</span>
                <span className="font-bold text-gray-800">₹{pnlData.operatingExpenses.rentLeaseGodown.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>(-) Meta & Google Marketing Ad Spend</span>
                <span className="font-bold text-gray-800">₹{pnlData.operatingExpenses.marketingAds.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>(-) Logistics Diesel & Vehicle Fleet</span>
                <span className="font-bold text-gray-800">₹{pnlData.operatingExpenses.logisticsFuel.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>(-) Commercial LPG Gas & Electricity</span>
                <span className="font-bold text-gray-800">₹{pnlData.operatingExpenses.utilitiesGasPower.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="p-3.5 bg-gradient-to-r from-[#1E1B4B] to-[#5B21B6] text-white rounded-xl flex justify-between font-extrabold text-sm shadow-xs">
              <span>3. Net Operating Cash Profit (EBITDA)</span>
              <span>₹{pnlData.ebitda.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Right: Cashbook Real-time Ledger */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
          <h3 className="font-extrabold text-sm text-[#1E1B4B] flex items-center justify-between">
            <span>Recent Inflow & Outflow Cashbook</span>
            <span className="text-[11px] text-emerald-700 font-bold">5 Transactions</span>
          </h3>

          <div className="space-y-2.5">
            {cashbookEntries.map(tx => (
              <div key={tx.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between text-xs">
                <div>
                  <div className="font-extrabold text-gray-900">{tx.description}</div>
                  <div className="text-[11px] text-gray-500">{tx.account} • {tx.date}</div>
                </div>
                <div className="text-right">
                  <div className={`font-extrabold ${tx.type === 'INFLOW' ? 'text-emerald-700' : 'text-red-600'}`}>
                    {tx.type === 'INFLOW' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                  </div>
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${
                    tx.type === 'INFLOW' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {tx.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
