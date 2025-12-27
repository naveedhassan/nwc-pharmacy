const { Pool } = require('pg');

const pool = new Pool({
    connectionString: 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function runDebug() {
    const client = await pool.connect();
    try {
        console.log("Connected to DB...");

        // 1. Create a dummy medicine if not exists
        console.log("Ensuring test medicine exists...");
        await client.query("INSERT INTO medicines (name, stock_quantity, price_inr, batch_number, expiry_date) VALUES ('DebugMed', 100, 10, 'B1', '2025-01-01') ON CONFLICT DO NOTHING");

        // 2. Create a dummy purchase order
        console.log("Creating test PO...");
        const items = [{ name: 'DebugMed', quantity: '5' }]; // note string quantity
        const res = await client.query(
            'INSERT INTO purchase_orders (supplier_name, items) VALUES ($1, $2) RETURNING *',
            ['Debug Supplier', JSON.stringify(items)]
        );
        const poId = res.rows[0].id;
        console.log("Created PO ID:", poId);

        // 3. Try the "Receive" logic
        console.log("Attempting to receive...");
        await client.query('BEGIN');

        // Status Update
        console.log("Updating Status...");
        await client.query("UPDATE purchase_orders SET status = 'completed' WHERE id = $1", [poId]);

        // Stock Update
        console.log("Updating Stock...");
        const updateItems = items;
        for (const item of updateItems) {
            // Simulate the FIX: parsing int
            const qty = parseInt(item.quantity);
            console.log(`Processing item: ${item.name}, Qty: ${qty} (parsed from ${item.quantity})`);

            if (isNaN(qty)) {
                console.log("Skipping NaN qty");
                continue;
            }

            const updateRes = await client.query(
                'UPDATE medicines SET stock_quantity = stock_quantity + $1 WHERE name = $2 RETURNING *',
                [qty, item.name]
            );
            console.log("Stock updated. Row count:", updateRes.rowCount);
        }

        await client.query('COMMIT');
        console.log("SUCCESS: Transaction committed.");

    } catch (err) {
        if (client) await client.query('ROLLBACK');
        console.error("FAILURE: Error caught!");
        console.error(err);
    } finally {
        if (client) client.release();
        pool.end();
    }
}

runDebug();
