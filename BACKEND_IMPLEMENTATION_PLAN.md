# Best-CRM — Production Backend & Architecture Implementation Plan

## 1. Core Architectural Rules (Non-Negotiable)
1. **Zero Demo / Fallback Data**:
   - No `localStorage`, no `sessionStorage` data stores, no hardcoded `INITIAL_*` mock arrays, and no silent fallback to dummy data on API failure.
   - All data is persisted in **PostgreSQL** via **Prisma ORM** and served exclusively by the **Express + TypeScript** backend.
2. **100% S3 Media Storage (Silent UX)**:
   - Every uploaded image or document (food photos, bills, receipts, site surveys, profile avatars) is uploaded directly to Amazon S3 (**`shelvi-codtech-uploads`**, `ap-south-2`) via short-lived **Presigned PUT URLs** and served via CloudFront (**`https://d3trr4vpwql7ta.cloudfront.net`**).
   - Zero local disk storage (`multer` disk or `public/` writes) and zero base64 blobs in DB or `localStorage`.
   - **UI Rule**: Never display `"S3"`, `"AWS"`, or `"uploading to bucket"` in user-facing text. Use neutral states like *"Saving..."* or *"Processing..."*.
3. **HTTPS Callback & CORS Policy**:
   - **Primary Allowed Origins**:
     - `https://bestcrm-blue.vercel.app`
     - `https://bestcrm-blue.vercel.app/admin`
     - `http://localhost:3000` (development only)
   - Configured via `CORS_ORIGINS` in `.env` so switching to a custom domain later requires only updating `.env` and restarting PM2.
   - **HTTPS API Bridge (Before Custom Domain)**: Since `https://bestcrm-blue.vercel.app` requires HTTPS API calls (mixed content blocks `http://98.130.38.22`), we will terminate TLS on EC2 Nginx using an `sslip.io` / Let's Encrypt certificate (e.g., `https://98-130-38-22.sslip.io`) or a Vercel `/api/*` rewrite until your custom domain is attached.
4. **Enterprise Security & Stability (1,000+ Concurrent Users)**:
   - **Multi-Tenant Isolation**: Every table carries `tenantId` (and `branchId` where applicable).
   - **Server-Side RBAC (17 Roles × 10 Actions)**: Enforced in Express middleware; sensitive fields (`salary`, `profit`, `purchasePrice`) are stripped server-side for non-finance roles.
   - **Segregation of Duties**: Enforced on DB mutations (`createdByUserId !== receivedByUserId !== paidByUserId`).
   - **No Hard Deletes**: Operational records use soft-cancel / archive (`status`, `archivedAt`, `cancelReason`) with an immutable `AuditLog`.
   - **Idempotency**: `Idempotency-Key` header cached in Redis prevents double-click duplicate payments or stock movements.

---

## 2. Infrastructure Stack
* **Frontend**: React 19 + TypeScript + Vite on **Vercel** (`https://bestcrm-blue.vercel.app`)
* **Backend Server**: AWS EC2 **`t3.small`** (Ubuntu 26.04 LTS, `98.130.38.22`, `ap-south-2`)
* **Process Manager & Proxy**: **PM2** (2-worker cluster) + **Nginx** (HTTPS + Gzip + Rate Limiting)
* **Database & Cache**: **PostgreSQL 16** (Prisma ORM) + **Redis 7** (sessions, rate-limit, idempotency)
* **Object Storage & CDN**: **Amazon S3** (`shelvi-codtech-uploads`) + **CloudFront** (`d3trr4vpwql7ta.cloudfront.net`)

---

## 3. Phase-Wise Implementation Roadmap

### Phase 1 — Backend Foundation, Auth, RBAC & Silent S3 Pipeline
**Goal**: Stand up `/server`, connect PostgreSQL + Redis, enforce JWT + 17-Role RBAC, and enable S3 presigned uploads.
* Initialize `/server` (`src/config`, `src/middleware`, `src/modules`, `src/prisma`, `tsconfig.json`).
* **Prisma Core Schema & Seed**:
  - `Tenant`, `Brand`, `Branch`, `Kitchen`, `Store`, `LocationBin` (`Zone → Rack → Shelf → Bin`)
  - `User`, `RolePermission` (all 17 roles × 10 actions), `RefreshToken`, `AuditLog`
  - Seed initial Super Admin, 17-role matrix, 9 purchase folders, and 14 wastage reasons.
* **Auth & Security Middleware**:
  - `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`
  - `requireAuth`, `requirePermission(action)`, `requireIdempotencyKey`, `helmet`, `cors` (locked to `https://bestcrm-blue.vercel.app` & `http://localhost:3000`), `rateLimit`.
* **Silent S3 Media Service**:
  - `POST /api/media/presign` → returns `{ uploadUrl, cdnUrl, key }` using `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`.
  - Backend validates MIME types and file size limits.

---

### Phase 2 — Core Admin & ERP APIs (Points 1–19)
**Goal**: Replace all 25 `localStorage` stores in `AdminContext.tsx` and hardcoded Admin pages with real PostgreSQL APIs.
* **CRM Growth**:
  - `/api/leads` — `HOT/WARM/COLD` scoring, 15-min SLA escalation timestamp, mandatory `lostReason` & `nextFollowUpAt`, duplicate phone warning, Excel import.
  - `/api/customers` — Customer 360 (multiple phones, GSTIN, credit limit/days, blacklist, marketing consent) + `POST /api/customers/merge`.
  - `/api/quotations` — Versioned quotes (`v1`, `v2`), server-calculated cost & margin %, low-margin (`<20%`) approval lock, online accept snapshot.
* **Item Master, Stock & 3-Way Purchasing**:
  - `/api/items` — One ID + aliases, UOM conversion, 9 purchase folders, sticky search, bin locations.
  - `/api/stock/movements` — Movement-only stock updates (15 types, 14 waste reasons, FEFO & quarantine lock—no direct stock edits).
  - `/api/purchases` — `Request → RFQ → PO → GRN → 3-Way Match` (auto `Payment Hold` on mismatch, segregation of duties check) + `/api/outside-orders`.
* **Finance, Approvals, Staff & Period Lock**:
  - `/api/approvals` — Centralized inbox with backup approver, Credit Notes, Refunds, 40/35/25% Expense Bill Splits.
  - `/api/periods` — Month Lock / Reopen + GSTR-1 CSV export.
  - `/api/staff`, `/api/attendance`, `/api/payroll` — Shifts, OT, advance deductions, payroll lock after approval.
  - `/api/audit-logs`, `/api/branches`, `/api/pricing`, `/api/support`, `/api/targets`.

---

### Phase 3 — All 7 Industry CRM Backend Modules
**Goal**: Replace all hardcoded state in every CRM suite with real multi-tenant APIs.
1. **Catering CRM (`/api/catering/*`)**: 12-stage Event lifecycle, date/capacity clash check, BEO versions, Menus/Dishes/Recipe BOM, Live Counters, Guest Count Log, Vehicles/Trips, Vessels, Food Safety.
2. **Hotel CRM (`/api/hotel/*`)**: Tape Chart, Reservations, Express Check-In, Folio Billing, Housekeeping, Dining POS, Banquets, Concierge, Night Audit, Channel Manager.
3. **Hostel CRM (`/api/hostel/*`)**: Rooms/Beds, Residents, Rent Billing, Electricity Meter Readings, Mess Plans, Gate Passes, Deposits, Complaints, Notices, Tenant Portal.
4. **Tiffin CRM (`/api/tiffin/*`)**: Morning/Afternoon/Evening/Night Slots (`TiffinSlots`), Counter Token POS (`TiffinCounterPos`), Subscribers, Meal Pauses, Cooking Manifest, Routes, Dispatch, Prepaid Wallet.
5. **Cloud Kitchen CRM (`/api/cloud-kitchen/*`)**: Virtual Brands, Multi-Channel KDS Orders, Prep Stations, Aggregator Settlements, Rider Seal Dispatch, FSSAI Temp/Waste >8% Logs.
6. **Pickle Sales CRM (`/api/pickles/*`)**: Bharani Curing Batches, Non-Veg Kitchen, Retail/Wholesale Orders, Export Consignments, Mandi Procurement.
7. **Bakery & Canteens CRM (`/api/bakery/*`)**: Oven Shelf-Life Batches, Custom Cake Pre-Orders, Campus Canteen Contracts, Counter POS, Van Dispatch.

---

### Phase 4 — Frontend API Integration & Zero-Fallback Cleanup
**Goal**: Connect `https://bestcrm-blue.vercel.app` cleanly to the EC2 backend with zero mock fallbacks.
* Create `src/lib/api.ts` (typed fetch wrapper with automatic JWT refresh, `Idempotency-Key` header on mutations, and clean error handling).
* Create `src/lib/mediaUpload.ts` (silent presigned upload helper → returns CloudFront CDN URL).
* Migrate `AppContext.tsx`, `AdminContext.tsx`, `RbacContext.tsx`, all Admin pages, all 7 CRM suites, and public website forms (`ContactPage`, `CheckoutPage`, `Modals`) to live APIs.
* Migrate static website/demo images to S3 + CloudFront URLs.
* Remove all `localStorage` data caches and `INITIAL_*` mock arrays.

---

### Phase 5 — EC2 Deployment, Automation Agents & 28-Test Verification
**Goal**: Production launch on `98.130.38.22` with SSL, monitoring, backups, and automated QA.
* Provision PostgreSQL 16, Redis 7, Node.js 22, PM2, and Nginx on `98.130.38.22` (`shelvi-codtech-backend-server`).
* Run `prisma migrate deploy` + `prisma db seed`.
* Configure `cron` jobs for the **13 Automatic Agents** (daily backup to S3, >8% waste alert, 15m lead SLA escalation, FEFO quarantine check, tentative hold expiry, morning summary).
* Execute and verify all **28 Mandatory Business Tests** (API integration suite) against live PostgreSQL.
* Update `VITE_API_URL` in Vercel environment variables and redeploy `https://bestcrm-blue.vercel.app`.
