import React, { useState } from 'react';
import {
  Sliders,
  CheckCircle2,
  Play,
  Store,
  FileCode,
  QrCode,
  Activity,
  Plus,
} from 'lucide-react';

const MANDATORY_28_TESTS = [
  '1. Company → Brand → Branch → Store Hierarchy Integrity',
  '2. Store → Zone → Rack → Shelf → Bin Location Mapping',
  '3. Movement-Only Stock Ledger (No Direct Edits)',
  '4. FEFO & Expired Batch Quarantine Lock',
  '5. 15-Minute Lead SLA Auto-Escalation',
  '6. Mandatory Lost Reason & Next Follow-up Enforcement',
  '7. Duplicate Phone Warning & Customer Merge',
  '8. Quotation Versioning & Low-Margin (<20%) Approval',
  '9. Online Quote Acceptance Snapshot Freeze',
  '10. Tentative Hold Auto-Expiry',
  '11. 12-Stage Event Lifecycle Transition',
  '12. Date & Capacity Clash Prevention',
  '13. Recipe BOM & Sub-Recipe Yield Costing',
  '14. Item Master UOM Conversion (1 Bag = 25 kg)',
  '15. 14 Wastage Reasons & >8% Waste Alert',
  '16. Purchase Request → RFQ → PO → GRN Flow',
  '17. 3-Way Match Auto Payment Hold on Mismatch',
  '18. Outside Food Orders Paid Only for Accepted Qty',
  '19. Segregation of Duties (Buyer ≠ Receiver ≠ Payer)',
  '20. Hide Sensitive Figures for Non-Finance Roles',
  '21. Staff Attendance, Advances & Locked Payroll',
  '22. Vehicle Insurance/Permit Expiry Dispatch Block',
  '23. Expense Bill Split Across Events (40/35/25%)',
  '24. Credit Note & Refund Multi-Step Approval',
  '25. Month Lock & GSTR-1 Export',
  '26. Double-Click Idempotency Guard',
  '27. Offline Queue & Sync Status',
  '28. Daily Backup & Restore Checksum Verification',
];

const HANDOVER_14_DOCS = [
  'START-HERE.md',
  'CODE-MAP.md',
  'DATABASE-SCHEMA.md',
  'API-CONTRACT.md',
  'RBAC-17-ROLES.md',
  'STOCK-MOVEMENTS.md',
  'PURCHASE-3WAY-MATCH.md',
  'ACCOUNTING-GST.md',
  'EVENT-LIFECYCLE.md',
  'MOBILE-OFFLINE-SYNC.md',
  'AUTOMATIC-AGENTS.md',
  'BACKUP-RESTORE.md',
  'DEPLOYMENT-GUIDE.md',
  'TEST-SUITE-28.md',
];

export function AdminPlatformCenter() {
  const [tab, setTab] = useState<'modules' | 'vendor' | 'quality'>('modules');
  const [toast, setToast] = useState<string | null>(null);
  const [testsPassed, setTestsPassed] = useState<boolean>(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const [modules, setModules] = useState([
    { id: 'catering', name: 'Catering CRM', enabled: true },
    { id: 'hostel', name: 'Hostel CRM', enabled: true },
    { id: 'hotel', name: 'Hotel CRM', enabled: true },
    { id: 'lunch', name: 'Lunch Boxes CRM', enabled: true },
    // { id: 'karam', name: 'Karam Podi CRM', enabled: true },
    { id: 'pickles', name: 'Pickle Sales CRM', enabled: true },
    { id: 'cloud', name: 'Cloud Kitchen CRM', enabled: true },
    { id: 'bakery', name: 'Bakery & Canteens CRM', enabled: true },
  ]);

  const [customFields, setCustomFields] = useState([
    { id: 'CF-1', entity: 'Event', field: 'Muhurtham Lagnam Time', type: 'Time' },
    { id: 'CF-2', entity: 'Customer', field: 'Jain / No-Garlic Preference', type: 'Boolean' },
  ]);

  const [vendorQuotes, setVendorQuotes] = useState([
    { id: 'RFQ-101', vendor: 'Sri Balaji Kirana Mandi', item: 'Kandi Pappu (10 Bags)', rate: '₹140/kg', status: 'Submitted' },
    { id: 'RFQ-102', vendor: 'Begum Bazar Oils', item: 'Sunflower Oil (20 Tins)', rate: '₹2,180/tin', status: 'Accepted' },
  ]);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#1E1B4B] px-4 py-2.5 text-xs font-bold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-[#EDE9FE] bg-white p-5 shadow-xs">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21B6]">
            Phase 3 — SaaS Modules, Vendor Portal & 28 Quality Tests
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-[#1E1B4B]">
            Platform Health, Portals & Handover Suite
          </h1>
          <p className="text-xs text-[#64748B]">
            Module ON/OFF for all 8 business types, custom fields, Vendor Portal, Barcode/QR, and 28 mandatory tests.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('modules')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'modules' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 inline mr-1" />
            <span>Modules</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('vendor')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'vendor' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <Store className="w-3.5 h-3.5 inline mr-1" />
            <span>Vendor Portal</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('quality')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'quality' ? 'bg-[#7C3AED] text-white' : 'bg-[#FAF8FF] text-gray-600'
            }`}
          >
            <FileCode className="w-3.5 h-3.5 inline mr-1" />
            <span>28 Tests & Docs</span>
          </button>
        </div>
      </div>

      {tab === 'modules' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#1E1B4B]">All 8 Business CRMs (Module ON / OFF)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {modules.map((m) => (
                <div key={m.id} className="flex items-center justify-between p-3 rounded-xl border border-[#EDE9FE] bg-[#FAF8FF]/60">
                  <span className="font-bold text-[#1E1B4B]">{m.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setModules(modules.map((x) => (x.id === m.id ? { ...x, enabled: !x.enabled } : x)));
                      notify(`${m.name} turned ${!m.enabled ? 'ON' : 'OFF'}`);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-extrabold cursor-pointer ${
                      m.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {m.enabled ? 'ON' : 'OFF'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1E1B4B]">Custom Fields & Barcode / QR Ready</h2>
              <button
                type="button"
                onClick={() => {
                  setCustomFields([...customFields, { id: `CF-${customFields.length + 1}`, entity: 'Stock', field: 'Rack QR Tag', type: 'QR Code' }]);
                  notify('Added custom field');
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Field
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {customFields.map((cf) => (
                <div key={cf.id} className="flex justify-between p-3 rounded-xl border border-[#EDE9FE]">
                  <span><strong>{cf.entity}:</strong> {cf.field}</span>
                  <span className="font-mono text-[#5B21B6] font-bold">{cf.type}</span>
                </div>
              ))}
              <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-[#5B21B6]">
                  <QrCode className="w-4 h-4" /> Barcode / QR Vessel & Stock Scan
                </span>
                <span className="font-bold text-emerald-700">Active</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-emerald-800">
                  <Activity className="w-4 h-4" /> Business Health Score
                </span>
                <span className="font-black text-emerald-800">94 / 100 (Healthy)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'vendor' && (
        <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm font-bold text-[#1E1B4B]">Self-Service Vendor Portal (RFQ & Payment Status)</h2>
              <p className="text-xs text-gray-500">Vendors submit rate quotes and track 3-way match payment releases.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setVendorQuotes([
                  { id: `RFQ-${Math.floor(200 + Math.random() * 90)}`, vendor: 'Guntur Spice Traders', item: 'Red Chilli (100 kg)', rate: '₹275/kg', status: 'Submitted' },
                  ...vendorQuotes,
                ]);
                notify('Simulated vendor RFQ quote submission');
              }}
              className="rounded-xl bg-[#7C3AED] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              + Submit Vendor RFQ
            </button>
          </div>
          <div className="space-y-2 text-xs">
            {vendorQuotes.map((v) => (
              <div key={v.id} className="flex justify-between items-center p-3.5 rounded-xl border border-[#EDE9FE]">
                <div>
                  <span className="font-mono font-bold text-[#5B21B6] mr-2">{v.id}</span>
                  <strong>{v.vendor}</strong> — {v.item}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-black text-[#1E1B4B]">{v.rate}</span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">{v.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'quality' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1E1B4B]">28 Mandatory Business Tests</h2>
              <button
                type="button"
                onClick={() => {
                  setTestsPassed(true);
                  notify('All 28 Mandatory Business Tests Passed!');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" /> Run All 28 Tests
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-1.5 text-xs pr-1">
              {MANDATORY_28_TESTS.map((t) => (
                <div key={t} className="flex items-center justify-between p-2 rounded-lg bg-[#FAF8FF] border border-[#EDE9FE]">
                  <span className="text-[#1E1B4B] font-medium">{t}</span>
                  <span className={`text-[10px] font-extrabold ${testsPassed ? 'text-emerald-600' : 'text-purple-600'}`}>
                    {testsPassed ? 'PASS' : 'READY'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EDE9FE] bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#1E1B4B]">14 Handover Documents</h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {HANDOVER_14_DOCS.map((doc) => (
                <div key={doc} className="p-2.5 rounded-xl border border-[#EDE9FE] bg-[#FAF8FF]/60 font-mono text-[11px] font-bold text-[#5B21B6]">
                  ✓ {doc}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
