import { test, expect } from '@playwright/test';

test.describe('Integration Tests', () => {

    test('TC-021: Complete Workflow - Medicine to Sale', async ({ page }) => {
        // Login
        await page.goto('/');
        await page.fill('input[type="text"]', 'admin');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL('/');

        // Step 1: Add medicine
        await page.click('a[href="/inventory"]');
        await page.click('button:has-text("Add Medicine")');

        const medName = `Workflow${Date.now()}`;
        await page.fill('input[name="name"]', medName);
        await page.fill('input[name="stock_quantity"]', '50');
        await page.fill('input[name="price_inr"]', '100.00');
        await page.fill('input[name="discount_percentage"]', '10');
        await page.fill('input[name="expiry_date"]', '2025-12-31');
        await page.click('button[type="submit"]:has-text("Save Medicine")');

        // Wait for modal to close
        await page.waitForSelector('text=Add New Medicine', { state: 'hidden' });
        await page.waitForTimeout(500);

        // Verify initial stock
        const initialRow = page.locator(`tr:has-text("${medName}")`);
        await expect(initialRow.locator('text=50')).toBeVisible();

        // Step 2: Create invoice
        await page.click('a[href="/billing"]');
        await page.fill('input[placeholder="Customer Name"]', 'Integration Test Customer');

        // Search and add medicine
        await page.fill('input[placeholder*="Search"]', medName);
        await page.locator(`div.cursor-pointer:has-text("${medName}")`).click();

        // Set quantity to 5
        const qtyInput = page.locator('input[type="number"]').first();
        await qtyInput.fill('5');

        // Checkout
        await page.click('button:has-text("Print Invoice")');
        await expect(page.locator('text=Created')).toBeVisible();

        // Step 3: Verify stock reduced
        await page.click('a[href="/inventory"]');

        // Search for the medicine
        await page.fill('input[placeholder*="Search"]', medName);

        // Verify stock is now 45 (50 - 5)
        const updatedRow = page.locator(`tr:has-text("${medName}")`);
        await expect(updatedRow.locator('text=45')).toBeVisible();
    });

    test('TC-020: Sidebar Navigation', async ({ page }) => {
        // Login
        await page.goto('/');
        await page.fill('input[type="text"]', 'admin');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL('/');

        // Test Dashboard
        await page.click('a[href="/"]');
        await expect(page.locator('h2:has-text("Dashboard")')).toBeVisible();
        await expect(page.locator('.bg-blue-600')).toHaveCount(1); // Active state

        // Test Inventory
        await page.click('a[href="/inventory"]');
        await expect(page.locator('h2:has-text("Medicine Inventory")')).toBeVisible();

        // Test Billing
        await page.click('a[href="/billing"]');
        await expect(page.locator('h2:has-text("Current Bill")')).toBeVisible();

        // Test Purchase Orders
        await page.click('a[href="/purchase-orders"]');
        await expect(page.locator('h2:has-text("Purchase Orders")')).toBeVisible();
    });
});
