// server/migrate.js
require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    connectionString: 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function migrate() {
    try {
        // Location column migration
        await pool.query('ALTER TABLE medicines ADD COLUMN IF NOT EXISTS location VARCHAR(100)');
        console.log('✓ Migration successful: location column added');

        // GST migrations
        const gstMigrations = [
            { file: 'add_gst_to_products.sql', desc: 'add GST columns to products' },
            { file: 'add_gst_to_invoice_items.sql', desc: 'add CGST/SGST columns to invoice_items' },
            { file: 'create_pharmacy_settings.sql', desc: 'create pharmacy_settings table' },
            { file: 'add_product_ref_to_medicines.sql', desc: 'add product_id and cost_price to medicines' },
        ];

        for (const { file, desc } of gstMigrations) {
            const sql = fs.readFileSync(path.join(__dirname, 'db', file), 'utf8');
            await pool.query(sql);
            console.log(`✓ Migration successful: ${desc}`);
        }
    } catch (err) {
        console.error('Migration failed:', err.message);
    } finally {
        await pool.end();
    }
}

migrate();
