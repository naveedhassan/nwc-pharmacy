const { Pool } = require('pg');

const pool = new Pool({
    connectionString: 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

const API_URL = 'http://localhost:3000/api';

async function runTest() {
    try {
        console.log('1. Creating Test Medicine...');
        const client = await pool.connect();

        // Find or create product
        const prodRes = await client.query('SELECT id FROM products LIMIT 1');
        let productId = prodRes.rows[0]?.id;

        if (!productId) {
            console.log('No products found, creating dummy product...');
            const newProd = await client.query("INSERT INTO products (name, type, base_price_inr) VALUES ('Test Product', 'medicine', 100) RETURNING id");
            productId = newProd.rows[0].id;
        }

        const medRes = await client.query(`
            INSERT INTO medicines (name, batch_number, stock_quantity, price_inr, expiry_date, product_id)
            VALUES ('Test Med Adjust', 'BATCH-TEST-001', 100, 50, '2025-12-31', $1)
            RETURNING *
        `, [productId]);
        const medicine = medRes.rows[0];
        console.log('Created Medicine:', medicine.name, 'Stock:', medicine.stock_quantity);

        console.log('2. Adjusting Stock via API...');
        const newQuantity = 150;
        const reason = 'Stock correction test';

        const response = await fetch(`${API_URL}/medicines/${medicine.id}/adjust`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ new_quantity: newQuantity, reason })
        });
        const adjustData = await response.json();

        if (adjustData.success) {
            console.log('Adjustment API Success:', adjustData);
        } else {
            console.error('Adjustment API Failure:', adjustData);
            throw new Error('Adjustment API reported failure');
        }

        console.log('3. Verifying Stock Update...');
        const verifyMedRes = await client.query('SELECT stock_quantity FROM medicines WHERE id = $1', [medicine.id]);
        const updatedStock = verifyMedRes.rows[0].stock_quantity;
        console.log('Updated Stock in DB:', updatedStock);

        if (updatedStock === newQuantity) {
            console.log('SUCCESS: Stock updated correctly.');
        } else {
            console.error('FAILURE: Stock match failed.');
        }

        console.log('4. Verifying Adjustment History Log...');
        const historyRes = await fetch(`${API_URL}/inventory/adjustments?medicine_id=${medicine.id}`);
        const logs = await historyRes.json();

        if (logs.length > 0 && logs[0].new_quantity === newQuantity && logs[0].reason === reason) {
            console.log('SUCCESS: Adjustment log passed verification.');
            console.log('Log Entry:', logs[0]);
        } else {
            console.error('FAILURE: Adjustment log verification failed.');
            console.log('Logs found:', logs);
        }

        // Cleanup
        console.log('Cleaning up...');
        await client.query('DELETE FROM inventory_adjustments WHERE medicine_id = $1', [medicine.id]);
        await client.query('DELETE FROM medicines WHERE id = $1', [medicine.id]);
        client.release();

    } catch (error) {
        console.error('Test Failed:', error.message);
    } finally {
        pool.end();
    }
}

runTest();
