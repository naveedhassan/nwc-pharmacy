require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function runMigration() {
    const client = await pool.connect();
    try {
        console.log('Starting GST migration...');

        await client.query('BEGIN');

        const gstSql = fs.readFileSync(path.join(__dirname, 'db', 'add_gst_columns.sql'), 'utf8');
        await client.query(gstSql);
        console.log('GST columns added to products, invoices, and invoice_items.');

        const settingsSql = fs.readFileSync(path.join(__dirname, 'db', 'create_pharmacy_settings.sql'), 'utf8');
        await client.query(settingsSql);
        console.log('pharmacy_settings table created.');

        await client.query('COMMIT');
        console.log('GST migration completed successfully.');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('GST migration failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

runMigration();