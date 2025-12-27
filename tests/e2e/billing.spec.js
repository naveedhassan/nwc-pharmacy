import { test, expect } from '@playwright/test';

test.describe('Billing System Tests', () => {

    test.beforeEach(async ({ page }) => {
        // Login
        await page.goto('/');
        await page.fill('input[type="text"]', 'admin');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL('/');
    });

    test('TC-010: Create Invoice - Single Item', async ({ page }) => {
        // First add a medicine in inventory
        await page.click('a[href="/inventory"]');
        await page.waitForURL('/inventory');

        await page.click('button:has-text("Add Medicine")');
        const medName = `BillTest${Date.now()}`;
        await page.fill('input[name="name"]', medName);
        await page.fill('input[name="stock_quantity"]', '50');
        await page.fill('input[name="price_inr"]', '100.00');
        await page.fill('input[name="expiry_date"]', '2025-12-31');
        await page.click('button[type="submit"]:has-text("Save Medicine")');

        // Wait for modal to close
        await page.waitForSelector('text=Add New Medicine', { state: 'hidden' });
        await page.waitForTimeout(500);

        // Navigate to billing
        await page.click('a[href="/billing"]');
        await page.waitForURL('/billing');

        // Enter customer name
        await page.fill('input[placeholder="Customer Name"]', 'John Doe');

        // Add medicine to cart
        await page.locator(`div.cursor-pointer:has-text("${medName}")`).click();

        // Verify in cart
        await expect(page.locator(`text=${medName}`).nth(1)).toBeVisible();

        // Verify total
        await expect(page.locator('text=₹ 100.00')).toBeVisible();

        // Checkout
        await page.click('button:has-text("Print Invoice")');

        // Wait for success message
        await expect(page.locator('text=Invoice').first()).toBeVisible();
        await expect(page.locator('text=Created')).toBeVisible();

        // Verify cart cleared
        await expect(page.locator('text=Cart is empty')).toBeVisible();
    });

    test('TC-011: Create Invoice - Multiple Items', async ({ page }) => {
        // Add two medicines
        await page.click('a[href="/inventory"]');

        for (let i = 1; i <= 2; i++) {
            await page.click('button:has-text("Add Medicine")');
            await page.fill('input[name="name"]', `Multi${i}_${Date.now()}`);
            await page.fill('input[name="stock_quantity"]', '20');
            await page.fill('input[name="price_inr"]', `${i * 50}.00`);
            await page.fill('input[name="expiry_date"]', '2025-12-31');
            await page.click('button[type="submit"]:has-text("Save Medicine")');
            await page.waitForSelector('text=Add New Medicine', { state: 'hidden' });
            await page.waitForTimeout(500);
        }

        // Go to billing
        await page.click('a[href="/billing"]');
        await page.fill('input[placeholder="Customer Name"]', 'Jane Smith');

        // Add both medicines
        const medicineCards = page.locator('div.cursor-pointer');
        await medicineCards.first().click();
        await page.waitForTimeout(300);
        await medicineCards.nth(1).click();

        // Checkout
        await page.click('button:has-text("Print Invoice")');

        await expect(page.locator('text=Created')).toBeVisible();
    });

    test('TC-012: Update Cart Quantity', async ({ page }) => {
        // Add medicine
        await page.click('a[href="/inventory"]');
        await page.click('button:has-text("Add Medicine")');
        const medName = `QtyTest${Date.now()}`;
        await page.fill('input[name="name"]', medName);
        await page.fill('input[name="stock_quantity"]', '100');
        await page.fill('input[name="price_inr"]', '50.00');
        await page.fill('input[name="expiry_date"]', '2025-12-31');
        await page.click('button[type="submit"]:has-text("Save Medicine")');

        // Wait for modal to close
        await page.waitForSelector('text=Add New Medicine', { state: 'hidden' });
        await page.waitForTimeout(500);

        // Go to billing and add to cart
        await page.click('a[href="/billing"]');
        await page.fill('input[placeholder="Customer Name"]', 'Test Customer');
        await page.locator(`div.cursor-pointer:has-text("${medName}")`).click();

        // Change quantity
        const qtyInput = page.locator('input[type="number"]').first();
        await qtyInput.fill('3');

        // Verify total updated (50 * 3 = 150)
        await expect(page.locator('text=₹ 150.00')).toBeVisible();
    });

    test('TC-013: Remove Item from Cart', async ({ page }) => {
        // Add and go to billing
        await page.click('a[href="/inventory"]');
        await page.click('button:has-text("Add Medicine")');
        await page.fill('input[name="name"]', `RemoveTest${Date.now()}`);
        await page.fill('input[name="stock_quantity"]', '10');
        await page.fill('input[name="price_inr"]', '25.00');
        await page.fill('input[name="expiry_date"]', '2025-12-31');
        await page.click('button[type="submit"]:has-text("Save Medicine")');

        // Wait for modal to close
        await page.waitForSelector('text=Add New Medicine', { state: 'hidden' });
        await page.waitForTimeout(500);

        await page.click('a[href="/billing"]');
        await page.fill('input[placeholder="Customer Name"]', 'Test');

        // Add to cart
        await page.locator('div.cursor-pointer').first().click();

        // Remove from cart
        await page.locator('button:has-text("")').last().click(); // Trash icon

        // Verify cart empty
        await expect(page.locator('text=Cart is empty')).toBeVisible();
    });

    test('TC-015: Empty Cart Checkout', async ({ page }) => {
        await page.click('a[href="/billing"]');

        // Try to checkout with empty cart
        page.on('dialog', dialog => {
            expect(dialog.message()).toContain('customer name');
            dialog.accept();
        });

        await page.click('button:has-text("Print Invoice")');
    });
});
