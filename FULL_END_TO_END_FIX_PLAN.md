# Full End-to-End Gap Analysis & Fix Implementation Plan

## 1. Summary of What Is Currently Missing

1. **No Admin Login Gate (`/admin`):**
   - `AdminContext` provides `isAuthenticated` and `loginAdmin`, but `AdminLayout.tsx` does not enforce authentication. Anyone visiting `/admin` enters without a JWT, so `/api/admin/*` calls do not have an authenticated Super Admin session.
2. **No Automatic Subscription Expiry Enforcement:**
   - `POST /api/customer/subscribe` and `GET /api/customer/plans` store and return `startDate` and `endDate`, but `hasCrmSubscription()` in `server/src/modules/crm/crm.routes.ts` and `CrmWorkspacePage.tsx` only check `status === 'Active'` without verifying `new Date(endDate) > new Date()`.
3. **Individual CRM Pages Are Still Local `useState` (Not Calling `/api/crm/:crmId/:moduleKey`):**
   - The backend `crm.routes.ts` (`CrmEntityRecord`) is built, but all 7 CRMs (`Catering`, `Hotel`, `Hostel`, `Tiffin`, `Cloud Kitchen`, `Pickles`, `Bakery & Canteens`, including `CrmModuleBoard.tsx`) still store records in browser memory (`useState`), so refreshing the page loses changes and nothing is saved to PostgreSQL.
4. **No Admin Panel View for Client CRM Data:**
   - When a customer buys a CRM (e.g., *Hotel CRM*) and adds/updates rooms, bookings, or inventory, there is no backend endpoint (`GET /api/admin/crm-records`) or Admin Panel page to inspect that customer's live CRM records across tenants.
5. **Remaining Admin Tabs Using Local State Instead of Existing `/api/admin/*` APIs:**
   - `AdminCustomers`, `AdminQuotations`, `AdminApprovals`, `AdminExpenses`, `AdminLedger`, and `AdminTargets` do not yet call `/api/admin/customers`, `/api/admin/quotations`, `/api/admin/approvals`, `/api/admin/expenses`, `/api/admin/ledger`, and `/api/admin/targets`.
6. **Employee Sidebar Filtering & Media Upload Wiring:**
   - Employee page restrictions (`allowedModules`) are enforced on `/api/crm/*` and `?tab=` URL routing, but individual CRM sidebars still display restricted tab buttons visually.
   - `uploadMediaFile` (`src/lib/mediaUpload.ts`) is built for direct S3/CloudFront uploads, but form file inputs in CRMs/Admin are not yet wired to call it.

---

## 2. Phased Implementation Plan to Fix Everything

### Phase 1 — Security, Admin Login Gate & Subscription Expiry
- **Admin Login Screen (`src/pages/admin/AdminLayout.tsx`):**
  - If `!isAuthenticated`, render a dedicated **Admin Sign-In** screen calling `loginAdmin(email, password)` (`POST /api/auth/login`) and verifying `jobRole === 'Super Admin'` (or Admin staff).
- **Subscription Expiry Guard (`server/src/modules/crm/crm.routes.ts` & `src/pages/crm/CrmWorkspacePage.tsx`):**
  - Check `endDate` on `CrmEntityRecord` (`moduleKey: 'subscription'`). If `new Date(endDate) <= new Date()`, automatically update `status` to `'Expired'` and return `403` (`"Subscription expired. Please renew your plan."`).
  - Show a clear **"Plan Expired — Renew Now"** screen in `CrmWorkspacePage.tsx` linking to `/checkout`.

### Phase 2 — Shared Live CRM Data Hook & Full 7-CRM Persistence
- **Create `src/hooks/useCrmModule.ts`:**
  - Reusable React hook wrapping `GET`, `POST`, `PATCH`, `DELETE` on `/api/crm/:crmId/:moduleKey` with loading/error states and automatic optimistic/server sync.
- **Wire `CrmModuleBoard.tsx` (Cloud Kitchen & Bakery & Canteens):**
  - Replace local `useState(config.initialRows)` with `useCrmModule(crmId, moduleKey)` so all Cloud Kitchen and Bakery & Canteens modules persist directly in PostgreSQL.
- **Wire `Catering`, `Hotel`, `Hostel`, `Tiffin`, and `Pickles` CRMs:**
  - Migrate each CRM's module state (Bookings, Rooms, Residents, Batches, Inventory, Staff, Attendance, Salary, Expenses, Targets, Invoices) to `useCrmModule` / `/api/admin/staff` / `/api/admin/items`.
- **Visual Sidebar Filtering for Employees:**
  - Pass `allowedModules` from `CrmWorkspacePage.tsx` (or read `useApp()`) inside each CRM's navigation loop so restricted employees only see their assigned tabs in the sidebar.

### Phase 3 — Cross-Tenant "Client CRM Data Explorer" in Admin Panel
- **Backend Endpoint (`server/src/modules/admin/admin.routes.ts`):**
  - Add `GET /api/admin/crm-records` (Super Admin only) accepting `?tenantId=...&crmId=...&moduleKey=...` to query `CrmEntityRecord` across any customer's tenant, plus `GET /api/admin/tenants` listing all customer organizations and their active CRMs.
- **Admin UI Page (`src/pages/admin/AdminClientCrms.tsx` + `AdminLayout.tsx`):**
  - Add a **Client CRM Data** tab in the Admin Panel sidebar.
  - Admin selects **Customer / Business** → **Purchased CRM** (e.g., *Hotel CRM*) → **Module** (e.g., *Room Bookings*, *Inventory*, *Staff*) and views live records, timestamps, and media attachments from PostgreSQL.

### Phase 4 — Wire Remaining Admin ERP Pages & S3 Media Uploads
- **Wire Admin Tabs to Existing Backend Endpoints:**
  - `AdminCustomers.tsx` → `/api/admin/customers` (including duplicate merge)
  - `AdminQuotations.tsx` → `/api/admin/quotations` (including version revise + 18% margin approval)
  - `AdminApprovals.tsx` → `/api/admin/approvals` (including monthly `AccountingPeriod` lock/reopen)
  - `AdminExpenses.tsx` → `/api/admin/expenses`
  - `AdminLedger.tsx` → `/api/admin/ledger`
  - `AdminTargets.tsx` → `/api/admin/targets`
- **Wire `uploadMediaFile` (`src/lib/mediaUpload.ts`):**
  - Connect file inputs (menu images, vendor bills, site photos, receipts) in CRMs and Admin to `uploadMediaFile`, saving returned CloudFront URLs in `mediaUrls` / `receiptUrl` / `billPhotoUrl`.

### Phase 5 — End-to-End Verification & Production Deployment
- Run `npm run lint` and `npm run build` across both frontend and `server/`.
- Run `npm run test:business` in `server/` (expanding tests to cover subscription expiry blocking and cross-tenant admin CRM read access).
- Deploy `server/` to EC2 (`98.130.38.22`) via `setup-ec2.sh`, configure `server/.env` (PostgreSQL, JWT, SMTP, AWS S3/CloudFront), and set `VITE_API_URL` in Vercel.
