import { test, expect } from '@playwright/test';

const BASE_API = 'http://localhost:3000/api';

test.describe('GST Tax Calculation Tests', () => {

    test('TC-GST-001: Create invoice with GST calculation via API', async ({ request }) => {
        // First create a medicine with a known GST rate
        const medName = `GSTTest${Date.now()}`;
        const loginRes = await request.post(`${BASE_API}/login`, {
            data: { username: 'admin', password: 'admin123' }
        });
        expect(loginRes.ok()).toBeTruthy();

        // Add a product first
        const prodRes = await request.post(`${BASE_API}/products`, {
            data: {
                name: medName,
                description: 'GST Test Product',
                base_price_inr: '200.00',
                manufacturer: 'TestMfg'
            }
        });
        expect(prodRes.ok()).toBeTruthy();
        const product = await prodRes.json();

        // Add medicine with GST rate of 12%
        const medRes = await request.post(`${BASE_API}/medicines`, {
            data: {
                name: medName,
                batch_number: `BATCH${Date.now()}`,
                stock_quantity: 100,
                price_inr: '200.00',
                expiry_date: '2025-12-31',
                discount_percentage: 10,
                product_id: product.id,
                gst_rate: 12
            }
        });
        expect(medRes.ok()).toBeTruthy();
        const medicine = await medRes.json();

        // Create invoice with this medicine
        // Base price: 200, Discount: 10% => 180 per unit
        // Quantity: 2 => taxable_amount = 360
        // GST: 12% => CGST = SGST = 360 * (12/100)/2 = 21.60
        // Total = 360 + 21.60 + 21.60 = 403.20
        const invRes = await request.post(`${BASE_API}/invoices`, {
            data: {
                customer_name: 'GST Customer',
                items: [{ medicine_id: medicine.id, quantity: 2 }],
                payment_method: 'Cash'
            }
        });
        expect(invRes.ok()).toBeTruthy();
        const invoice = await invRes.json();

        expect(invoice.success).toBe(true);
        expect(invoice.total).toBe('403.20');
        expect(invoice.cgst_amount).toBe('21.60');
        expect(invoice.sgst_amount).toBe('21.60');
        expect(invoice.invoiceId).toBeDefined();

        // Verify GET /api/invoices/:id returns GST fields
        const getRes = await request.get(`${BASE_API}/invoices/${invoice.invoiceId}`);
        expect(getRes.ok()).toBeTruthy();
        const data = await getRes.json();

        expect(data.invoice.cgst_amount).toBe('21.60');
        expect(data.invoice.sgst_amount).toBe('21.60');
        expect(data.invoice.total_amount_inr).toBe('403.20');
        expect(data.items.length).toBe(1);
        expect(data.items[0].taxable_amount).toBe('360.00');
    });

    test('TC-GST-002: Create invoice with 0% GST', async ({ request }) => {
        const medName = `NoGST${Date.now()}`;
        const prodRes = await request.post(`${BASE_API}/products`, {
            data: {
                name: medName,
                description: 'No GST Product',
                base_price_inr: '100.00',
                manufacturer: 'TestMfg'
            }
        });
        expect(prodRes.ok()).toBeTruthy();
        const product = await prodRes.json();

        const medRes = await request.post(`${BASE_API}/medicines`, {
            data: {
                name: medName,
                batch_number: `BATCH${Date.now()}`,
                stock_quantity: 50,
                price_inr: '100.00',
                expiry_date: '2025-12-31',
                discount_percentage: 0,
                product_id: product.id,
                gst_rate: 0
            }
        });
        expect(medRes.ok()).toBeTruthy();
        const medicine = await medRes.json();

        const invRes = await request.post(`${BASE_API}/invoices`, {
            data: {
                customer_name: 'No GST Customer',
                items: [{ medicine_id: medicine.id, quantity: 3 }],
                payment_method: 'Cash'
            }
        });
        expect(invRes.ok()).toBeTruthy();
        const invoice = await invRes.json();

        expect(invoice.total).toBe('300.00');
        expect(invoice.cgst_amount).toBe('0.00');
        expect(invoice.sgst_amount).toBe('0.00');
    });

    test('TC-GST-003: GST calculation with multiple items', async ({ request }) => {
        // Create two medicines with different GST rates
        const names = [];
        const medicineIds = [];

        for (let i = 0; i < 2; i++) {
            const medName = `MultiGST${i}_${Date.now()}`;
            names.push(medName);
            const prodRes = await request.post(`${BASE_API}/products`, {
                data: {
                    name: medName,
                    description: 'Multi GST Product',
                    base_price_inr: '100.00',
                    manufacturer: 'TestMfg'
                }
            });
            expect(prodRes.ok()).toBeTruthy();
            const product = await prodRes.json();

            const gstRate = i === 0 ? 5 : 12;
            const medRes = await request.post(`${BASE_API}/medicines`, {
                data: {
                    name: medName,
                    batch_number: `BATCH${Date.now()}${i}`,
                    stock_quantity: 50,
                    price_inr: '100.00',
                    expiry_date: '2025-12-31',
                    discount_percentage: 0,
                    product_id: product.id,
                    gst_rate: gstRate
                }
            });
            expect(medRes.ok()).toBeTruthy();
            const medicine = await medRes.json();
            medicineIds.push(medicine.id);
        }

        // Item 1: 100 * 1 = 100, GST 5% => CGST=SGST=2.50 each => total line = 105.00
        // Item 2: 100 * 2 = 200, GST 12% => CGST=SGST=12.00 each => total line = 224.00
        // Total = 105 + 224 = 329.00, CGST=14.50, SGST=14.50
        const invRes = await request.post(`${BASE_API}/invoices`, {
            data: {
                customer_name: 'Multi GST Customer',
                items: [
                    { medicine_id: medicineIds[0], quantity: 1 },
                    { medicine_id: medicineIds[1], quantity: 2 }
                ],
                payment_method: 'Cash'
            }
        });
        expect(invRes.ok()).toBeTruthy();
        const invoice = await invRes.json();

        expect(invoice.total).toBe('329.00');
        expect(invoice.cgst_amount).toBe('14.50');
        expect(invoice.sgst_amount).toBe('14.50');
    });

    test('TC-GST-004: Invoice GET endpoint returns GST fields', async ({ request }) => {
        // Create a simple invoice first
        const medName = `GetGSTTest${Date.now()}`;
        const prodRes = await request.post(`${BASE_API}/products`, {
            data: {
                name: medName,
                description: 'GET GST Test',
                base_price_inr: '50.00',
                manufacturer: 'TestMfg'
            }
        });
        expect(prodRes.ok()).toBeTruthy();
        const product = await prodRes.json();

        const medRes = await request.post(`${BASE_API}/medicines`, {
            data: {
                name: medName,
                batch_number: `BATCH${Date.now()}`,
                stock_quantity: 30,
                price_inr: '50.00',
                expiry_date: '2025-12-31',
                discount_percentage: 0,
                product_id: product.id,
                gst_rate: 18
            }
        });
        expect(medRes.ok()).toBeTruthy();
        const medicine = await medRes.json();

        const invRes = await request.post(`${BASE_API}/invoices`, {
            data: {
                customer_name: 'GET GST Customer',
                items: [{ medicine_id: medicine.id, quantity: 1 }],
                payment_method: 'Cash'
            }
        });
        expect(invRes.ok()).toBeTruthy();
        const created = await invRes.json();

        // Fetch the invoice
        const getRes = await request.get(`${BASE_API}/invoices/${created.invoiceId}`);
        expect(getRes.ok()).toBeTruthy();
        const data = await getRes.json();

        expect(data.invoice).toHaveProperty('cgst_amount');
        expect(data.invoice).toHaveProperty('sgst_amount');
        expect(data.invoice.cgst_amount).toBe('4.50');
        expect(data.invoice.sgst_amount).toBe('4.50');
        expect(data.items[0]).toHaveProperty('taxable_amount');
        expect(data.items[0].taxable_amount).toBe('50.00');
    });
});