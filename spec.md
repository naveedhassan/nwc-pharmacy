# Specification: Schedule Flag Feature for Schedule H/H1 Prescription Tracking

## Issue

Add `schedule_flag` to products (enum: `none`, `H`, `H1`) and H1 register infrastructure for Schedule H/H1 prescription tracking at NWC Pharmacy.

## Desired Behavior

### Database

1. **New enum type `schedule_flag_type`**: values `'none'`, `'H'`, `'H1'`
2. **`products` table**: add column `schedule_flag` of type `schedule_flag_type`, NOT NULL, DEFAULT `'none'`
3. **New table `h1_register`**: `id SERIAL PK`, `invoice_id INTEGER FK→invoices(id)`, `product_id INTEGER FK→products(id)`, `batch_no TEXT`, `patient_name TEXT NOT NULL`, `doctor_name TEXT NOT NULL`, `rx_number TEXT NOT NULL`, `prescription_image BYTEA`, `mime_type TEXT DEFAULT 'image/png'`, `dispensed_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP`, `quantity INTEGER NOT NULL DEFAULT 1`

### Backend API

1. **Product CRUD** (`POST /api/products`, `PUT /api/products/:id`): accept `schedule_flag` field
2. **Medicines GET** (`GET /api/medicines`): include `schedule_flag` via LEFT JOIN on `products`
3. **Invoice POST** (`POST /api/invoices`):
   - Validate `doctor_name` and `rx_number` are present when any cart item has `schedule_flag = 'H'` or `'H1'`
   - Auto-insert into `h1_register` for each scheduled product (one row per scheduled item)
   - Return invoice response including `h1RegisterIds[]` so the frontend can upload prescription images per-entry
4. **H1 Register report** (`GET /api/h1-register`): paginated, filterable by `startDate`/`endDate`, LEFT JOIN product name
5. **Prescription image upload per entry** (`POST /api/h1-register/:id/prescription`): multer `memoryStorage`, single file field `'prescription'`, update `prescription_image` and `mime_type`
6. **Prescription image upload per invoice** (`POST /api/h1-register/invoice/:invoiceId/prescription`): also update `mime_type` alongside `prescription_image`
7. **Prescription image retrieval** (`GET /api/h1-register/:id/prescription`): return with dynamic `Content-Type` from `mime_type` column (fallback `image/png`)
8. **DB credentials**: use `process.env.DATABASE_URL` with fallback string in `server/index.js`; migration script uses only `process.env.DATABASE_URL` (no fallback)

### Frontend

1. **Products.jsx**: schedule_flag dropdown (None / Schedule H / Schedule H1) in create/edit modal; "Schedule" column with color-coded badges in table
2. **Billing.jsx**: conditional Rx fields (Doctor Name, Rx Number, optional Prescription Image file input) shown when cart contains scheduled (H/H1) products; upload prescription image via `/api/h1-register/invoice/:invoiceId/prescription` after invoice creation
3. **H1Register.jsx**: paginated table with columns (Date, Product, Patient, Doctor, Rx#, Qty, Prescription eye icon), date range filters, prescription image viewer modal
4. **App.jsx**: add `/h1-register` route
5. **Sidebar.jsx**: add "H1 Register" navigation link (clipboard icon)

### Tests

E2E tests (Playwright) covering:
- TC-029: Create Product with Schedule H1 flag
- TC-030: Billing requires Rx fields for scheduled products
- TC-031: H1 Register page displays entries
- TC-032: Sidebar navigation includes H1 Register

All UI selectors must use stable selectors (`waitForSelector`, `toBeVisible`) — no hard-coded `waitForTimeout`.

## Resolved Decisions

1. **schedule_flag type**: ENUM (`schedule_flag_type`) not TEXT — enforces domain values at DB level
2. **Prescription image upload strategy**: Upload per `invoice_id` endpoint returns register entry IDs in invoice response, enabling per-entry upload via `POST /api/h1-register/:id/prescription` for single-item invoices; the `POST /api/h1-register/invoice/:invoiceId/prescription` endpoint supports the common single-entry case
3. **Content-Type**: Stored as `mime_type` column; dynamically served on retrieval — not hardcoded to `image/png`
4. **DB connection string**: Environment variable `DATABASE_URL` with inline fallback; migration script uses env var only (no fallback)

## Non-Goals

- No mobile application changes
- No medication schedule (Schedule G, X, etc.) — only H and H1
- No audit trail for schedule_flag changes
- No image validation beyond MIME type detection from multer
- No bcrypt or password hashing changes
- No changes to existing CRUD operations on medicines, invoices, or purchase orders beyond what is listed

## Validation Criteria

- [ ] Frontend build passes: `npx vite build` exits with code 0
- [ ] Server module loads without parse errors: `node -e "require('./server/index.js')"` exits with code 0
- [ ] Migration script is syntactically valid and idempotent (uses `IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`)
- [ ] E2E tests (TC-029–TC-032) pass against a running database with Playwright
- [ ] Billing rejects checkout for scheduled products without `doctor_name` and `rx_number` (both frontend alert and backend 500 response)
- [ ] H1 Register page renders entries with pagination