import React, { useState } from 'react';
import { Trophy, TrendingUp, Target, CheckCircle2, AlertCircle, Edit3, X, Save } from 'lucide-react';

export const KaramTargets: React.FC<{ onNotify?: (msg: string) => void }> = ({ onNotify }) => {
  const [showModal, setShowModal] = useState(false);
  const [monthlyTargetKg, setMonthlyTargetKg] = useState(1200);
  const [monthlyRevenueTarget, setMonthlyRevenueTarget] = useState('₹10,00,000');
  const [wholesaleChainsTarget, setWholesaleChainsTarget] = useState(6);
  const [targetMargin, setTargetMargin] = useState('58%');

  const [months, setMonths] = useState([
    { month: 'April 2026', volume: '950 kg', targetVol: '1,000 kg', revenue: '₹7.8 L', targetRev: '₹8.0 L', status: 'Met (98%)' },
    { month: 'May 2026', volume: '1,050 kg', targetVol: '1,000 kg', revenue: '₹8.5 L', targetRev: '₹8.0 L', status: 'Exceeded (106%)' },
    { month: 'June 2026', volume: '1,020 kg', targetVol: '1,100 kg', revenue: '₹8.2 L', targetRev: '₹9.0 L', status: 'Pacing (91%)' },
    { month: 'July 2026', volume: '1,080 kg', targetVol: '1,100 kg', revenue: '₹8.7 L', targetRev: '₹9.0 L', status: 'Met (97%)' },
    { month: 'August 2026', volume: '1,150 kg', targetVol: '1,100 kg', revenue: '₹9.3 L', targetRev: '₹9.0 L', status: 'Exceeded (103%)' },
    { month: 'September 2026', volume: '1,120 kg', targetVol: '1,150 kg', revenue: '₹9.0 L', targetRev: '₹9.5 L', status: 'Pacing (95%)' },
    { month: 'October 2026', volume: '1,220 kg', targetVol: '1,200 kg', revenue: '₹9.9 L', targetRev: '₹10.0 L', status: 'Met (99%)' },
    { month: 'November 2026', volume: '1,180 kg', targetVol: '1,200 kg', revenue: '₹9.6 L', targetRev: '₹10.0 L', status: 'Pacing (96%)' },
    { month: 'December 2026', volume: '1,250 kg', targetVol: '1,200 kg', revenue: '₹10.2 L', targetRev: '₹10.0 L', status: 'Exceeded (102%)' },
    { month: 'January 2027', volume: '1,210 kg', targetVol: '1,200 kg', revenue: '₹9.8 L', targetRev: '₹10.0 L', status: 'Met (98%)' },
    { month: 'February 2027', volume: '1,240 kg', targetVol: '1,200 kg', revenue: '₹10.1 L', targetRev: '₹10.0 L', status: 'Exceeded (101%)' },
    { month: 'March 2027 (Active)', volume: '1,110 kg', targetVol: '1,200 kg', revenue: '₹9.2 L', targetRev: '₹10.0 L', status: 'In Progress (92%)' },
  ]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setShowModal(false);
    onNotify?.('Karam Podi production & sales targets updated successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">Performance & OKRs</span>
          <h2 className="text-xl font-extrabold text-[#1E1B4B] mt-0.5">Roastery & Distribution Targets</h2>
          <p className="text-xs text-[#64748B]">
            Track monthly grinding volume (kg), retail pouch dispatch, wholesale chain coverage, and gross margin targets.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Adjust Targets</span>
        </button>
      </div>

      {/* Target Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500 font-bold">
            <span>Monthly Grinding Volume</span>
            <Target className="w-4 h-4 text-[#5B21B6]" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">1,110 / {monthlyTargetKg} kg</div>
          <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
            <div className="bg-[#5B21B6] h-2 rounded-full" style={{ width: `${Math.min(100, (1110 / monthlyTargetKg) * 100)}%` }} />
          </div>
          <span className="text-[11px] text-purple-700 font-semibold mt-1 inline-block">92% of capacity reached</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500 font-bold">
            <span>Wholesale Chains</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">4 / {wholesaleChainsTarget} Chains</div>
          <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
            <div className="bg-emerald-600 h-2 rounded-full" style={{ width: `${Math.min(100, (4 / wholesaleChainsTarget) * 100)}%` }} />
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold mt-1 inline-block">66% supermarket coverage</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500 font-bold">
            <span>Monthly Revenue Target</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">{monthlyRevenueTarget}</div>
          <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
            <div className="bg-amber-500 h-2 rounded-full" style={{ width: '92%' }} />
          </div>
          <span className="text-[11px] text-amber-700 font-semibold mt-1 inline-block">Current pacing: ₹9.20 L</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500 font-bold">
            <span>Net Gross Margin</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-[#1E1B4B] mt-2">56.2% / {targetMargin}</div>
          <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
            <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '97%' }} />
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold mt-1 inline-block">Direct Guntur chilli sourcing advantage</span>
        </div>
      </div>

      {/* 12-Month Progression Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-4">
        <h3 className="font-extrabold text-sm text-[#1E1B4B]">12-Month Volume & Revenue Progression</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
              <tr>
                <th className="p-3 font-bold">Financial Month</th>
                <th className="p-3 font-bold text-right">Production Volume</th>
                <th className="p-3 font-bold text-right">Target Volume</th>
                <th className="p-3 font-bold text-right">Revenue Achieved</th>
                <th className="p-3 font-bold text-right">Target Revenue</th>
                <th className="p-3 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {months.map((m, idx) => (
                <tr key={idx} className="hover:bg-slate-50/60 transition">
                  <td className="p-3 font-bold text-[#1E1B4B]">{m.month}</td>
                  <td className="p-3 text-right font-extrabold text-[#5B21B6] tabular-nums">{m.volume}</td>
                  <td className="p-3 text-right text-gray-600 tabular-nums">{m.targetVol}</td>
                  <td className="p-3 text-right font-bold text-emerald-700 tabular-nums">{m.revenue}</td>
                  <td className="p-3 text-right text-gray-600 tabular-nums">{m.targetRev}</td>
                  <td className="p-3 text-center">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-[#5B21B6]">
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-[#1E1B4B]">Adjust Roastery Targets</h3>
              <button 
                type="button" 
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Monthly Grinding Volume Target (kg)</label>
                <input 
                  type="number" 
                  value={monthlyTargetKg} 
                  onChange={(e) => setMonthlyTargetKg(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Wholesale Supermarkets Goal</label>
                <input 
                  type="number" 
                  value={wholesaleChainsTarget} 
                  onChange={(e) => setWholesaleChainsTarget(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Monthly Revenue Target</label>
                <input 
                  type="text" 
                  value={monthlyRevenueTarget} 
                  onChange={(e) => setMonthlyRevenueTarget(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Target Gross Margin</label>
                <input 
                  type="text" 
                  value={targetMargin} 
                  onChange={(e) => setTargetMargin(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 text-xs font-bold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold text-white bg-[#5B21B6] rounded-xl hover:bg-[#4C1D95] transition flex items-center justify-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Targets</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
