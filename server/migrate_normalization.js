const { Pool } = require('pg');

const pool = new Pool({
    connectionString: 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function migrate() {
    const client = await pool.connect();
    try {
        console.log("Starting Migration...");
        await client.query('BEGIN');

        // 1. Create Products Table
        console.log("Creating products table...");
        await client.query(`
            CREATE TABLE IF NOT EXISTS products (
                id SERIAL PRIMARY KEY,
                name TEXT UNIQUE NOT NULL,
                description TEXT,
                base_price_inr DECIMAL(10, 2)
            );
        `);

        // 2. Extract unique medicines into products
        console.log("Populating products from medicines...");
        await client.query(`
            INSERT INTO products (name, base_price_inr)
            SELECT DISTINCT name, AVG(price_inr) 
            FROM medicines 
            GROUP BY name
            ON CONFLICT (name) DO NOTHING;
        `);

        // 3. Link Medicines to Products
        console.log("Linking medicines to products...");
        await client.query(`
            ALTER TABLE medicines ADD COLUMN IF NOT EXISTS product_id INTEGER REFERENCES products(id);
        `);
        await client.query(`
            UPDATE medicines m
            SET product_id = p.id
            FROM products p
            WHERE m.name = p.name;
        `);

        // 4. Create Normalized PO Items table
        console.log("Creating purchase_order_items table...");
        await client.query(`
            CREATE TABLE IF NOT EXISTS purchase_order_items (
                id SERIAL PRIMARY KEY,
                purchase_order_id INTEGER REFERENCES purchase_orders(id) ON DELETE CASCADE,
                product_id INTEGER REFERENCES products(id),
                quantity INTEGER NOT NULL,
                status TEXT DEFAULT 'pending'
            );
        `);

        // 5. Migrate existing PO items (JSON -> Table)
        console.log("Migrating PO items...");
        const pos = await client.query('SELECT id, items FROM purchase_orders');
        for (const po of pos.rows) {
            const items = po.items || []; // JSON array
            for (const item of items) {
                const qty = parseInt(item.quantity) || 0;
                // Find product ID by name
                const prodRes = await client.query('SELECT id FROM products WHERE name = $1', [item.name]);

                let prodId = null;
                if (prodRes.rows.length > 0) {
                    prodId = prodRes.rows[0].id;
                } else {
                    // Create product if missing (legacy data support)
                    console.log(`Creating missing product for PO migration: ${item.name}`);
                    const newProd = await client.query('INSERT INTO products (name) VALUES ($1) RETURNING id', [item.name]);
                    prodId = newProd.rows[0].id;
                }

                await client.query(`
                    INSERT INTO purchase_order_items (purchase_order_id, product_id, quantity, status)
                    VALUES ($1, $2, $3, $4)
                `, [po.id, prodId, qty, item.status || 'pending']);
            }
        }

        // Optional: Drop items column from purchase_orders? 
        // Safer to keep it for backup for now, or rename it.
        // Let's keep it but ignore it in new code.

        await client.query('COMMIT');
        console.log("Migration Successful!");
    } catch (e) {
        await client.query('ROLLBACK');
        console.error("Migration Failed:", e);
    } finally {
        client.release();
        pool.end();
    }
}

migrate();
