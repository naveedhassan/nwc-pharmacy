# E2E Test Scenarios - Nafia Wellness Clinic Pharmacy

## Test Environment Setup
- **Frontend URL**: http://localhost:5173
- **Backend URL**: http://localhost:3000
- **Test User**: admin / admin123
- **Database**: Neon PostgreSQL

---

## 1. Authentication Tests

### TC-001: Successful Login
**Preconditions**: User is on login page
**Steps**:
1. Navigate to http://localhost:5173
2. Enter username: `admin`
3. Enter password: `admin123`
4. Click "Sign In" button

**Expected Result**:
- User is redirected to Dashboard
- Sidebar shows "Hello, admin"
- Dashboard displays stats cards

**Priority**: Critical

---

### TC-002: Failed Login - Invalid Credentials
**Steps**:
1. Navigate to login page
2. Enter username: `wronguser`
3. Enter password: `wrongpass`
4. Click "Sign In"

**Expected Result**:
- Error message displayed: "Invalid credentials"
- User remains on login page

**Priority**: High

---

### TC-003: Protected Route Access
**Steps**:
1. Without logging in, navigate to http://localhost:5173/inventory

**Expected Result**:
- User is redirected to login page

**Priority**: High

---

### TC-004: Logout Functionality
**Preconditions**: User is logged in
**Steps**:
1. Click "Sign Out" button in sidebar

**Expected Result**:
- User is redirected to login page
- Cannot access protected routes without re-login

**Priority**: High

---

## 2. Medicine Inventory Tests

### TC-005: Add New Medicine with Discount
**Preconditions**: User is logged in
**Steps**:
1. Navigate to Inventory page
2. Click "Add Medicine" button
3. Fill in form:
   - Medicine Name: `Paracetamol 500mg`
   - Batch Number: `BATCH001`
   - Stock: `100`
   - Price (INR): `50.00`
   - Discount (%): `10`
   - Expiry Date: `2025-12-31`
4. Click "Save Medicine"

**Expected Result**:
- Modal closes
- New medicine appears in table
- Discount shows as green badge "10%"
- Stock shows as green badge (>10)

**Priority**: Critical

---

### TC-006: Add Medicine without Discount
**Steps**:
1. Click "Add Medicine"
2. Fill form without discount field
3. Save

**Expected Result**:
- Medicine saved successfully
- Discount column shows "-" (dash)

**Priority**: Medium

---

### TC-007: Search Medicine
**Preconditions**: At least 2 medicines exist
**Steps**:
1. Enter medicine name in search box
2. Verify filtered results

**Expected Result**:
- Only matching medicines displayed
- Search works on name and batch number

**Priority**: Medium

---

### TC-008: Delete Medicine
**Preconditions**: Medicine exists
**Steps**:
1. Click delete (trash) icon
2. Confirm deletion in alert

**Expected Result**:
- Medicine removed from list
- Stock count updated

**Priority**: High

---

### TC-009: Low Stock Indicator
**Steps**:
1. Add medicine with stock < 10
2. Verify display

**Expected Result**:
- Stock badge shows red color
- Badge displays correct quantity

**Priority**: Medium

---

## 3. Billing System Tests

### TC-010: Create Invoice - Single Item
**Preconditions**: At least 1 medicine with stock > 0
**Steps**:
1. Navigate to Billing page
2. Enter customer name: `John Doe`
3. Click on a medicine card to add to cart
4. Verify item in cart
5. Click "Print Invoice"

**Expected Result**:
- Success message: "Invoice #X Created! Total: ₹Y"
- Cart clears
- Medicine stock decreases in inventory

**Priority**: Critical

---

### TC-011: Create Invoice - Multiple Items
**Steps**:
1. Add customer name
2. Add 3 different medicines to cart
3. Adjust quantities
4. Click "Print Invoice"

**Expected Result**:
- Total calculated correctly
- All items' stock reduced
- Invoice created with correct total

**Priority**: Critical

---

### TC-012: Update Cart Quantity
**Steps**:
1. Add medicine to cart
2. Change quantity in cart input field
3. Verify total updates

**Expected Result**:
- Total recalculates automatically
- Quantity change reflected

**Priority**: Medium

---

### TC-013: Remove Item from Cart
**Steps**:
1. Add medicine to cart
2. Click trash icon in cart

**Expected Result**:
- Item removed from cart
- Total updates

**Priority**: Medium

---

### TC-014: Insufficient Stock Validation
**Steps**:
1. Add medicine with stock = 5
2. Try to add quantity > 5 to cart

**Expected Result**:
- Alert: "Not enough stock!"
- Quantity not added

**Priority**: High

---

### TC-015: Empty Cart Checkout
**Steps**:
1. Leave cart empty
2. Click "Print Invoice"

**Expected Result**:
- Alert: "Please enter customer name and add items"

**Priority**: Medium

---

### TC-016: Search and Add Medicine
**Steps**:
1. Use search box in billing
2. Find specific medicine
3. Add to cart

**Expected Result**:
- Search filters medicines correctly
- Selected medicine added to cart

**Priority**: Medium

---

## 4. Purchase Order Tests

### TC-017: Create Purchase Order
**Preconditions**: User is logged in
**Steps**:
1. Navigate to Purchase Orders page
2. Click "New Order"
3. Enter supplier name: `MediSupply Co`
4. Add item: `Aspirin` qty `500`
5. Add item: `Bandages` qty `200`
6. Click "Create Order"

**Expected Result**:
- Modal closes
- New PO appears in table
- Status shows "pending"
- Items displayed correctly

**Priority**: High

---

### TC-018: View Purchase Orders List
**Steps**:
1. Navigate to Purchase Orders
2. Verify table displays

**Expected Result**:
- All POs listed with ID, supplier, date, status, items
- Sorted by date (newest first)

**Priority**: Medium

---

### TC-019: Empty Purchase Order Validation
**Steps**:
1. Click "New Order"
2. Enter supplier name only
3. Click "Create Order" without adding items

**Expected Result**:
- Alert: "Add at least one item"

**Priority**: Medium

---

## 5. Navigation Tests

### TC-020: Sidebar Navigation
**Preconditions**: User is logged in
**Steps**:
1. Click each menu item:
   - Dashboard
   - Inventory
   - Billing
   - Purchase Orders

**Expected Result**:
- Each page loads correctly
- Active menu item highlighted in blue
- Page content displays properly

**Priority**: Medium

---

## 6. Integration Tests

### TC-021: Complete Workflow - Medicine to Sale
**Steps**:
1. Login
2. Add new medicine with stock 50, price ₹100, discount 10%
3. Navigate to Billing
4. Create invoice with 5 units of that medicine
5. Navigate back to Inventory
6. Verify stock reduced to 45

**Expected Result**:
- Stock correctly decremented
- All pages work seamlessly

**Priority**: Critical

---

### TC-022: Discount Application in Billing
**Steps**:
1. Add medicine with price ₹100, discount 10%
2. Go to Billing
3. Add medicine to cart
4. Verify price calculation

**Expected Result**:
- **Note**: Current implementation uses base price
- Future: Should apply discount in billing

**Priority**: Low (Future Enhancement)

---

## 7. Data Persistence Tests

### TC-023: Data Persistence After Refresh
**Steps**:
1. Add medicine
2. Refresh browser (F5)
3. Verify data still present

**Expected Result**:
- All medicines persist
- Data loads from database

**Priority**: High

---

### TC-024: Concurrent User Sessions
**Steps**:
1. Login in two different browsers
2. Add medicine in Browser 1
3. Refresh inventory in Browser 2

**Expected Result**:
- New medicine appears in Browser 2
- Data synced via database

**Priority**: Medium

---

## 8. Edge Cases & Error Handling

### TC-025: Expired Medicine Display
**Steps**:
1. Add medicine with expiry date in past
2. View in inventory

**Expected Result**:
- Medicine displays
- **Future**: Should show warning indicator

**Priority**: Low

---

### TC-026: Large Numbers Handling
**Steps**:
1. Add medicine with stock: 999999
2. Add medicine with price: 99999.99

**Expected Result**:
- Values saved correctly
- Display formats properly

**Priority**: Low

---

### TC-027: Special Characters in Names
**Steps**:
1. Add medicine: `Vitamin C (500mg) - Orange`
2. Add customer: `O'Brien & Sons`

**Expected Result**:
- Special characters saved correctly
- No SQL injection issues

**Priority**: Medium

---

### TC-028: Network Error Handling
**Steps**:
1. Stop backend server
2. Try to add medicine

**Expected Result**:
- Error logged in console
- User sees appropriate feedback

**Priority**: Medium

---

## Test Execution Summary Template

| Test ID | Test Name | Status | Notes |
|---------|-----------|--------|-------|
| TC-001 | Successful Login | ⬜ | |
| TC-002 | Failed Login | ⬜ | |
| ... | ... | ⬜ | |

**Legend**: ✅ Pass | ❌ Fail | ⬜ Not Tested | ⚠️ Blocked

---

## Automated Testing Recommendations

### Tools to Consider:
1. **Playwright** - E2E testing framework
2. **Cypress** - Alternative E2E framework
3. **Jest** - Unit testing for React components
4. **Supertest** - API endpoint testing

### Sample Playwright Test (TC-001):
```javascript
test('TC-001: Successful Login', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await page.fill('input[type="text"]', 'admin');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  
  await expect(page).toHaveURL(/.*\/$/);
  await expect(page.locator('text=Hello, admin')).toBeVisible();
});
```

---

## Performance Test Scenarios

### PT-001: Load 1000 Medicines
- Add 1000 medicines to database
- Measure page load time
- Verify search performance

### PT-002: Concurrent Billing
- Simulate 10 simultaneous invoice creations
- Verify stock consistency
- Check for race conditions

---

## Security Test Scenarios

### ST-001: SQL Injection
- Attempt SQL injection in medicine name
- Verify input sanitization

### ST-002: XSS Prevention
- Try to inject `<script>` tags
- Verify proper escaping

### ST-003: Authentication Bypass
- Attempt to access API without login
- Verify CORS settings
