# Playwright E2E Tests - Nafia Wellness Clinic Pharmacy

This folder contains automated end-to-end tests using Playwright.

## 📁 Folder Structure

```
tests/
├── package.json              # Test dependencies
├── playwright.config.js      # Playwright configuration
├── e2e/                      # Test files
│   ├── auth.spec.js         # Authentication tests (TC-001 to TC-004)
│   ├── inventory.spec.js    # Inventory tests (TC-005 to TC-009)
│   ├── billing.spec.js      # Billing tests (TC-010 to TC-015)
│   ├── purchase-orders.spec.js  # PO tests (TC-017 to TC-019)
│   └── integration.spec.js  # Integration tests (TC-020, TC-021)
└── README.md                # This file
```

## 🚀 Setup

### 1. Install Dependencies

```bash
cd tests
npm install
```

### 2. Install Playwright Browsers

```bash
npx playwright install
```

## ▶️ Running Tests

### Run all tests (headless)
```bash
npm test
```

### Run tests with browser visible
```bash
npm run test:headed
```

### Run tests in UI mode (interactive)
```bash
npm run test:ui
```

### Run specific test file
```bash
npx playwright test e2e/auth.spec.js
```

### Run tests in debug mode
```bash
npm run test:debug
```

### View test report
```bash
npm run test:report
```

## 📊 Test Coverage

| Test Suite | Tests | Coverage |
|------------|-------|----------|
| Authentication | 4 | Login, Logout, Protected Routes |
| Inventory | 5 | CRUD, Search, Low Stock |
| Billing | 5 | Invoice Creation, Cart Management |
| Purchase Orders | 3 | Create PO, View List, Validation |
| Integration | 2 | Complete Workflow, Navigation |
| **Total** | **19** | **All Core Features** |

## ✅ Test Cases Implemented

### Authentication (auth.spec.js)
- ✅ TC-001: Successful Login
- ✅ TC-002: Failed Login - Invalid Credentials
- ✅ TC-003: Protected Route Access Without Login
- ✅ TC-004: Logout Functionality

### Inventory (inventory.spec.js)
- ✅ TC-005: Add New Medicine with Discount
- ✅ TC-006: Add Medicine without Discount
- ✅ TC-007: Search Medicine
- ✅ TC-008: Delete Medicine
- ✅ TC-009: Low Stock Indicator

### Billing (billing.spec.js)
- ✅ TC-010: Create Invoice - Single Item
- ✅ TC-011: Create Invoice - Multiple Items
- ✅ TC-012: Update Cart Quantity
- ✅ TC-013: Remove Item from Cart
- ✅ TC-015: Empty Cart Checkout

### Purchase Orders (purchase-orders.spec.js)
- ✅ TC-017: Create Purchase Order
- ✅ TC-018: View Purchase Orders List
- ✅ TC-019: Empty Purchase Order Validation

### Integration (integration.spec.js)
- ✅ TC-020: Sidebar Navigation
- ✅ TC-021: Complete Workflow - Medicine to Sale

## 🔧 Configuration

The tests are configured to:
- Run against `http://localhost:5173` (frontend)
- Backend should be running on `http://localhost:3000`
- Use Chromium browser by default
- Capture screenshots on failure
- Record video on failure
- Generate HTML reports

## 📝 Prerequisites

Before running tests, ensure:
1. ✅ Backend server is running (`cd server && node index.js`)
2. ✅ Frontend dev server is running (`npm run dev`)
3. ✅ Database is initialized with schema
4. ✅ Default admin user exists (admin/admin123)

## 🎯 Best Practices

1. **Test Isolation**: Each test is independent
2. **Cleanup**: Tests create unique data using timestamps
3. **Waits**: Proper waits for async operations
4. **Assertions**: Clear expectations with meaningful messages
5. **Selectors**: Use semantic selectors when possible

## 🐛 Debugging

### View trace for failed test:
```bash
npx playwright show-trace test-results/[test-name]/trace.zip
```

### Run single test in debug mode:
```bash
npx playwright test e2e/auth.spec.js --debug
```

### Use Playwright Inspector:
```bash
npx playwright test --debug
```

## 📈 CI/CD Integration

To run in CI environment:
```bash
CI=true npm test
```

This will:
- Enable retries (2 attempts)
- Disable server reuse
- Run in headless mode

## 🔄 Continuous Testing

For development with auto-rerun on file changes:
```bash
npx playwright test --ui
```

## 📞 Support

For issues or questions:
- Check Playwright docs: https://playwright.dev
- Review test scenarios: ../e2e-test-scenarios.md
- Check application logs in browser console
