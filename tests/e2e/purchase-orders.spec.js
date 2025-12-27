import { test, expect } from '@playwright/test';

test.describe('Purchase Order Tests', () => {

    test.beforeEach(async ({ page }) => {
        // Login
        await page.goto('/');
        await page.fill('input[type="text"]', 'admin');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL('/');

        // Navigate to PO page
        await page.click('a[href="/purchase-orders"]');
        await page.waitForURL('/purchase-orders');
    });

    test('TC-017: Create Purchase Order', async ({ page }) => {
        // Click New Order
        await page.click('button:has-text("New Order")');

        // Wait for modal
        await expect(page.locator('text=Create Purchase Order')).toBeVisible();

        // Fill supplier name
        await page.fill('input[type="text"]', 'MediSupply Co');

        // Add first item
        await page.fill('input[placeholder="Item Name"]', 'Aspirin');
        await page.fill('input[placeholder="Qty"]', '500');
        await page.click('button:has-text("+")');

        // Add second item
        await page.fill('input[placeholder="Item Name"]', 'Bandages');
        await page.fill('input[placeholder="Qty"]', '200');
        await page.click('button:has-text("+")');

        // Verify items added
        await expect(page.locator('text=Aspirin').first()).toBeVisible();
        await expect(page.locator('text=Bandages').first()).toBeVisible();

        // Submit
        await page.click('button[type="submit"]:has-text("Create Order")');

        // Verify modal closed
        await expect(page.locator('text=Create Purchase Order')).not.toBeVisible();

        // Verify PO in table
        await expect(page.locator('text=MediSupply Co').first()).toBeVisible();
        await expect(page.locator('text=pending').first()).toBeVisible();
    });

    test('TC-018: View Purchase Orders List', async ({ page }) => {
        // Verify table headers
        await expect(page.locator('text=Order ID')).toBeVisible();
        await expect(page.locator('text=Supplier')).toBeVisible();
        await expect(page.locator('text=Date')).toBeVisible();
        await expect(page.locator('text=Status')).toBeVisible();
        await expect(page.locator('text=Items')).toBeVisible();
    });

    test('TC-019: Empty Purchase Order Validation', async ({ page }) => {
        await page.click('button:has-text("New Order")');

        // Fill only supplier
        await page.fill('input[type="text"]', 'Test Supplier');

        // Try to submit without items
        page.on('dialog', dialog => {
            expect(dialog.message()).toContain('at least one item');
            dialog.accept();
        });

        await page.click('button[type="submit"]:has-text("Create Order")');
    });
});
