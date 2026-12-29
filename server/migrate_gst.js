require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function runMigrations() {
    const migrations = [
        'add_gst_to_products.sql',
        'add_gst_to_invoice_items.sql',
        'create_pharmacy_settings.sql',
        'add_gst_rate_to_settings.sql'
    ];

    const client = await pool.connect();
    try {
        for (const file of migrations) {
            const sql = fs.readFileSync(path.join(__dirname, 'db', file), 'utf8');
            console.log(`Running migration: ${file}`);
            await client.query(sql);
            console.log(`  Done.`);
        }
        console.log('All migrations completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    } finally {
        client.release();
        await pool.end();
    }
}

runMigrations();
