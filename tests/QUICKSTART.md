# Quick Start Guide - Running Playwright Tests

## ⚠️ Node Version Notice
Your current Node version (14.17.1) is below Playwright's recommended version (18+). The tests are installed but may have compatibility issues.

**Recommended**: Upgrade to Node.js 18+ for best results.

## 🚀 Quick Start

### 1. Navigate to tests folder
```bash
cd tests
```

### 2. Install Playwright browsers (one-time setup)
```bash
npx playwright install chromium
```

### 3. Ensure servers are running
Make sure both servers are running before tests:
- Backend: `cd server && node index.js` (port 3000)
- Frontend: `npm run dev` (port 5173)

### 4. Run tests
```bash
# Run all tests
npm test

# Run with visible browser
npm run test:headed

# Run specific test file
npx playwright test e2e/auth.spec.js

# Interactive UI mode
npm run test:ui
```

## 📊 What's Included

**19 Automated Tests:**
- ✅ 4 Authentication tests
- ✅ 5 Inventory management tests
- ✅ 5 Billing system tests
- ✅ 3 Purchase order tests
- ✅ 2 Integration tests

## 🎯 Example: Run Auth Tests Only

```bash
cd tests
npx playwright test e2e/auth.spec.js --headed
```

## 📝 View Test Report

After running tests:
```bash
npm run test:report
```

## 🐛 Debugging

```bash
# Debug mode (step through tests)
npm run test:debug

# Run single test
npx playwright test -g "TC-001"
```

## 📁 Test Files Location

```
tests/
├── e2e/
│   ├── auth.spec.js           # Login/logout tests
│   ├── inventory.spec.js      # Medicine CRUD tests
│   ├── billing.spec.js        # Invoice creation tests
│   ├── purchase-orders.spec.js # PO tests
│   └── integration.spec.js    # End-to-end workflows
```

See `tests/README.md` for complete documentation.
