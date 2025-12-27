# Running E2E Tests - Complete Guide

## 🎯 The Challenge

The application servers and Playwright tests require different Node.js versions:
- **Backend Server**: Works with Node 14.17.1 or Node 18
- **Frontend Server**: Works with Node 14.17.1 or Node 18  
- **Playwright Tests**: Requires Node 18+

## ✅ Solution: Use Multiple Terminals

You need **3 separate PowerShell/Terminal windows** running simultaneously:

---

## 📋 Step-by-Step Instructions

### Terminal 1: Start Backend Server

```powershell
# Switch to Node 14 (or keep Node 18)
nvm use 14.17.1

# Navigate to server directory
cd C:\Users\zunai\nwc-pharmacy\server

# Start the backend server
node index.js
```

**Expected Output:**
```
Server running on port 3000
Connected to PostgreSQL database
```

**Keep this terminal running!** ✅

---

### Terminal 2: Start Frontend Server

Open a **NEW** PowerShell window:

```powershell
# Switch to Node 14 (or keep Node 18)
nvm use 14.17.1

# Navigate to project root
cd C:\Users\zunai\nwc-pharmacy

# Start the frontend dev server
npm run dev
```

**Expected Output:**
```
VITE v2.9.15 ready in XXX ms
Local: http://localhost:5173/
```

**Keep this terminal running!** ✅

---

### Terminal 3: Run Playwright Tests

Open a **THIRD** PowerShell window:

```powershell
# Switch to Node 18 (required for Playwright)
nvm use 18.20.8

# Navigate to tests directory
cd C:\Users\zunai\nwc-pharmacy\tests

# Run the tests
npm test
```

**Expected Output:**
```
Running 19 tests using 1 worker
✓ TC-001: Successful Login
✓ TC-002: Failed Login
...
```

---

## 🎬 Alternative: Run Tests with UI Mode

For interactive debugging:

```powershell
# In Terminal 3 (with Node 18)
npm run test:ui
```

This opens Playwright's interactive UI where you can:
- See tests running in real-time
- Debug failures visually
- Re-run specific tests

---

## 🔍 Verify Everything is Running

Before running tests, check all services are up:

1. **Backend**: Open browser to `http://localhost:3000/api/medicines`
   - Should return JSON (empty array or medicines list)

2. **Frontend**: Open browser to `http://localhost:5173`
   - Should show the login page

3. **Tests**: Only run when both servers are confirmed running

---

## 📊 Test Execution Options

### Run all tests (headless)
```powershell
npm test
```

### Run with browser visible
```powershell
npm run test:headed
```

### Run in UI mode (interactive)
```powershell
npm run test:ui
```

### Run specific test file
```powershell
npx playwright test e2e/auth.spec.js
```

### Run in debug mode
```powershell
npm run test:debug
```

---

## ⚠️ Common Issues

### Issue: Tests timeout waiting for navigation
**Cause**: Frontend or backend server not running  
**Solution**: Verify both servers are running in separate terminals

### Issue: "Executable doesn't exist" error
**Cause**: Playwright browsers not installed  
**Solution**: 
```powershell
nvm use 18.20.8
cd tests
npx playwright install
```

### Issue: Node version mismatch
**Cause**: Wrong Node version in terminal  
**Solution**: 
```powershell
# Check current version
node -v

# Switch to correct version
nvm use 18.20.8  # for tests
nvm use 14.17.1  # for servers
```

---

## 🎯 Quick Start (All-in-One)

### Terminal 1 - Backend:
```powershell
nvm use 14.17.1 && cd C:\Users\zunai\nwc-pharmacy\server && node index.js
```

### Terminal 2 - Frontend:
```powershell
nvm use 14.17.1 && cd C:\Users\zunai\nwc-pharmacy && npm run dev
```

### Terminal 3 - Tests:
```powershell
nvm use 18.20.8 && cd C:\Users\zunai\nwc-pharmacy\tests && npm test
```

---

## 📈 Expected Test Results

When everything is working correctly:

```
Running 19 tests using 1 worker

✓ Authentication Tests (4 tests)
  ✓ TC-001: Successful Login
  ✓ TC-002: Failed Login - Invalid Credentials
  ✓ TC-003: Protected Route Access Without Login
  ✓ TC-004: Logout Functionality

✓ Inventory Management Tests (5 tests)
  ✓ TC-005: Add New Medicine with Discount
  ✓ TC-006: Add Medicine without Discount
  ✓ TC-007: Search Medicine
  ✓ TC-008: Delete Medicine
  ✓ TC-009: Low Stock Indicator

✓ Billing System Tests (5 tests)
  ✓ TC-010: Create Invoice - Single Item
  ✓ TC-011: Create Invoice - Multiple Items
  ✓ TC-012: Update Cart Quantity
  ✓ TC-013: Remove Item from Cart
  ✓ TC-015: Empty Cart Checkout

✓ Purchase Order Tests (3 tests)
  ✓ TC-017: Create Purchase Order
  ✓ TC-018: View Purchase Orders List
  ✓ TC-019: Empty Purchase Order Validation

✓ Integration Tests (2 tests)
  ✓ TC-020: Sidebar Navigation
  ✓ TC-021: Complete Workflow - Medicine to Sale

19 passed (Xm Xs)
```

---

## 💡 Pro Tips

1. **Use Windows Terminal**: Supports multiple tabs, easier to manage 3 terminals
2. **Keep servers running**: Don't close Terminal 1 & 2 while testing
3. **Check logs**: If tests fail, check backend/frontend terminal for errors
4. **Database state**: Tests create/delete data, ensure database is accessible

---

## 🎉 You're Ready!

Once all three terminals are running:
- ✅ Backend on port 3000
- ✅ Frontend on port 5173  
- ✅ Tests running with Node 18

Your E2E test suite will execute all 19 test cases automatically!
