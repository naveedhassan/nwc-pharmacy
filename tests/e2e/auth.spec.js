import { test, expect } from '@playwright/test';

test.describe('Authentication Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/');
    });

    test('TC-001: Successful Login', async ({ page }) => {
        // Fill login form
        await page.fill('input[type="text"]', 'admin');
        await page.fill('input[type="password"]', 'admin123');

        // Click sign in button
        await page.click('button[type="submit"]');

        // Wait for navigation
        await page.waitForURL('/');

        // Verify user is logged in
        await expect(page.locator('text=Hello, admin')).toBeVisible();

        // Verify dashboard content
        await expect(page.locator('h2:has-text("Dashboard")')).toBeVisible();
    });

    test('TC-002: Failed Login - Invalid Credentials', async ({ page }) => {
        // Fill with wrong credentials
        await page.fill('input[type="text"]', 'wronguser');
        await page.fill('input[type="password"]', 'wrongpass');

        // Click sign in
        await page.click('button[type="submit"]');

        // Wait a bit for error to appear
        await page.waitForTimeout(500);

        // Verify error message
        await expect(page.locator('text=Invalid credentials')).toBeVisible();

        // Verify still on login page
        await expect(page.locator('text=Sign in to your account')).toBeVisible();
    });

    test('TC-003: Protected Route Access Without Login', async ({ page }) => {
        // Try to access inventory directly
        await page.goto('/inventory');

        // Should redirect to login
        await page.waitForURL('/login');
        await expect(page.locator('text=Sign in to your account')).toBeVisible();
    });

    test('TC-004: Logout Functionality', async ({ page }) => {
        // Login first
        await page.fill('input[type="text"]', 'admin');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL('/');

        // Click logout
        await page.click('button:has-text("Sign Out")');

        // Should redirect to login
        await page.waitForURL('/login');
        await expect(page.locator('text=Sign in to your account')).toBeVisible();

        // Try to access protected route
        await page.goto('/inventory');
        await page.waitForURL('/login');
    });
});
