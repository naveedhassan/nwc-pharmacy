import { test, expect } from '@playwright/test';

test.describe('Settings Page - GST Settings', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.fill('input[type="text"]', 'admin');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL('/');
    });

    test('TC-SET-001: GET /api/settings returns pharmacy settings with GST fields', async ({ page }) => {
        const response = await page.evaluate(async () => {
            const res = await fetch('/api/settings');
            return res.json();
        });
        expect(response).toHaveProperty('pharmacy_gstin');
        expect(response).toHaveProperty('drug_licence_number');
        expect(response).toHaveProperty('gst_rate');
    });

    test('TC-SET-002: PUT /api/settings saves GSTIN and drug licence', async ({ page }) => {
        const response = await page.evaluate(async () => {
            const res = await fetch('/api/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    pharmacy_gstin: '22AAAAA0000A1Z5',
                    drug_licence_number: 'DL-12345-2024',
                    gst_rate: 18
                })
            });
            return res.json();
        });
        expect(response.pharmacy_gstin).toBe('22AAAAA0000A1Z5');
        expect(response.drug_licence_number).toBe('DL-12345-2024');
        expect(response.gst_rate).toBe(18);
    });

    test('TC-SET-003: PUT /api/settings rejects invalid gst_rate', async ({ page }) => {
        const response = await page.evaluate(async () => {
            const res = await fetch('/api/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gst_rate: 7 })
            });
            return { status: res.status, data: await res.json() };
        });
        expect(response.status).toBe(400);
    });

    test('TC-SET-004: PUT /api/settings accepts valid gst_rate values 0, 5, 12, 18', async ({ page }) => {
        for (const rate of [0, 5, 12, 18]) {
            const response = await page.evaluate(async (r) => {
                const res = await fetch('/api/settings', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ gst_rate: r })
                });
                return res.json();
            }, rate);
            expect(response.gst_rate).toBe(rate);
        }
    });
});
