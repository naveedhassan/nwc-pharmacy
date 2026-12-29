import { test, expect } from '@playwright/test';

test.describe('Settings Page', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.fill('input[type="text"]', 'admin');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL('/');
    });

    test('TC-SET-001: Navigate to Settings page', async ({ page }) => {
        await page.click('a[href="/settings"]');
        await page.waitForURL('/settings');
        await expect(page.locator('h2:has-text("Settings")')).toBeVisible();
    });

    test('TC-SET-002: Load and display settings form', async ({ page }) => {
        await page.goto('/settings');
        await expect(page.locator('input[name="pharmacy_gstin"]')).toBeVisible();
        await expect(page.locator('input[name="drug_licence_number"]')).toBeVisible();
    });

    test('TC-SET-003: Save settings successfully', async ({ page }) => {
        await page.goto('/settings');

        await page.fill('input[name="pharmacy_gstin"]', '22AAAAA0000A1Z5');
        await page.fill('input[name="drug_licence_number"]', 'DL-12345-2024');

        await page.click('button[type="submit"]');
        await expect(page.locator('text=Settings saved successfully')).toBeVisible();
    });

    test('TC-SET-004: GSTIN auto-capitalizes and limits to 15 chars', async ({ page }) => {
        await page.goto('/settings');

        const input = page.locator('input[name="pharmacy_gstin"]');
        await input.fill('22aaaaa0000a1z5extra');

        const value = await input.inputValue();
        expect(value).toBe('22AAAAA0000A1Z5');
        expect(value.length).toBe(15);
    });

    test('TC-SET-005: Settings persist after reload', async ({ page }) => {
        await page.goto('/settings');

        await page.fill('input[name="pharmacy_gstin"]', '33BBBBB1111B2X6');
        await page.fill('input[name="drug_licence_number"]', 'DL-99999-TEST');
        await page.click('button[type="submit"]');
        await expect(page.locator('text=Settings saved successfully')).toBeVisible();

        await page.reload();
        await page.waitForSelector('input[name="pharmacy_gstin"]');

        await expect(page.locator('input[name="pharmacy_gstin"]')).toHaveValue('33BBBBB1111B2X6');
        await expect(page.locator('input[name="drug_licence_number"]')).toHaveValue('DL-99999-TEST');
    });
});
