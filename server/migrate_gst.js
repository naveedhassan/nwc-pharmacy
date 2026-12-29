require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    connectionString: 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function migrate() {
    const client = await pool.connect();
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'db', 'add_gst_columns.sql'), 'utf8');
        await client.query(sql);
        console.log('Migration successful: added cgst_amount, sgst_amount to invoices and taxable_amount to invoice_items');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

migrate();
