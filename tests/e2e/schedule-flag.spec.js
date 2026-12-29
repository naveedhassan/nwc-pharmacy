import { test, expect } from '@playwright/test';

test.describe('Schedule Flag Features', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.fill('input[type="text"]', 'admin');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL('/');
    });

    test('TC-029: Create Product with Schedule H1 flag', async ({ page }) => {
        await page.click('a[href="/products"]');
        await page.waitForURL('/products');

        await page.click('button:has-text("Create Product")');

        const prodName = `H1Prod${Date.now()}`;
        await page.fill('input[name="name"]', prodName);
        await page.fill('input[name="manufacturer"]', 'TestMfg');
        await page.fill('input[name="base_price_inr"]', '150.00');
        await page.selectOption('select[name="schedule_flag"]', 'H1');

        await page.click('button[type="submit"]:has-text("Create Product")');

        await expect(page.locator(`text=${prodName}`)).toBeVisible();
        await expect(page.locator('text=H1')).toBeVisible();
    });

    test('TC-030: Billing requires Rx fields for scheduled products', async ({ page }) => {
        await page.click('a[href="/products"]');
        await page.waitForURL('/products');

        await page.click('button:has-text("Create Product")');
        const prodName = `SchedProd${Date.now()}`;
        await page.fill('input[name="name"]', prodName);
        await page.fill('input[name="manufacturer"]', 'TestMfg');
        await page.fill('input[name="base_price_inr"]', '200.00');
        await page.selectOption('select[name="schedule_flag"]', 'H');
        await page.click('button[type="submit"]:has-text("Create Product")');
        await expect(page.locator(`text=${prodName}`)).toBeVisible();

        await page.click('a[href="/inventory"]');
        await page.click('button:has-text("Add Medicine")');
        await page.fill('input[name="name"]', prodName);
        await page.fill('input[name="stock_quantity"]', '30');
        await page.fill('input[name="price_inr"]', '200.00');
        await page.fill('input[name="expiry_date"]', '2025-12-31');
        await page.click('button[type="submit"]:has-text("Save Medicine")');
        await page.waitForSelector('text=Add New Medicine', { state: 'hidden' });
        await expect(page.locator(`text=${prodName}`)).toBeVisible();

        await page.click('a[href="/billing"]');
        await page.waitForURL('/billing');

        await page.fill('input[placeholder="Customer Name"]', 'Rx Patient');

        await page.locator(`div.cursor-pointer:has-text("${prodName}")`).click();

        await expect(page.locator('input[placeholder="Doctor Name *"]')).toBeVisible();
        await expect(page.locator('input[placeholder="Rx Number *"]')).toBeVisible();

        await page.fill('input[placeholder="Doctor Name *"]', 'Dr. Sharma');
        await page.fill('input[placeholder="Rx Number *"]', 'RX-2024-00123');

        await page.click('button:has-text("Print Invoice")');

        await expect(page.locator('text=Created')).toBeVisible();
    });

    test('TC-031: H1 Register page displays entries', async ({ page }) => {
        await page.click('a[href="/h1-register"]');
        await page.waitForURL('/h1-register');

        await expect(page.locator('h1:has-text("H1 Register")')).toBeVisible();
    });

    test('TC-032: Sidebar navigation includes H1 Register', async ({ page }) => {
        await expect(page.locator('a[href="/h1-register"]')).toBeVisible();
        await expect(page.locator('a[href="/h1-register"]')).toContainText('H1 Register');
    });
});
