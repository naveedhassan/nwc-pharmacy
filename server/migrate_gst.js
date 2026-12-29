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
        await client.query('BEGIN');

        // Apply schema changes
        const sql = fs.readFileSync(path.join(__dirname, 'db', 'add_gst_to_invoices.sql'), 'utf8');
        await client.query(sql);

        // Backfill CGST/SGST for existing invoices that have 0 values
        // Use the default gst_rate of 18% (9% CGST + 9% SGST) for backfill
        await client.query(`
            UPDATE invoices
            SET
                cgst_total = ROUND((total_amount_inr / (1 + 18/100)) * (9/100), 2),
                sgst_total = ROUND((total_amount_inr / (1 + 18/100)) * (9/100), 2),
                gst_rate = 18
            WHERE
                (cgst_total IS NULL OR cgst_total = 0)
                AND (sgst_total IS NULL OR sgst_total = 0)
                AND total_amount_inr > 0
        `);

        // Backfill CGST/SGST for existing invoice_items that have 0 values
        await client.query(`
            UPDATE invoice_items
            SET
                cgst = ROUND((price_at_sale * quantity / (1 + 18/100)) * (9/100), 2),
                sgst = ROUND((price_at_sale * quantity / (1 + 18/100)) * (9/100), 2)
            WHERE
                (cgst IS NULL OR cgst = 0)
                AND (sgst IS NULL OR sgst = 0)
                AND price_at_sale > 0
        `);

        await client.query('COMMIT');
        console.log('Migration successful: GST columns, pharmacy_settings table added, and existing invoices backfilled');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Migration failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

runMigration();
