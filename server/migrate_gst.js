require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function migrate() {
    const client = await pool.connect();
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'db', 'add_gst_fields.sql'), 'utf8');
        await client.query('BEGIN');
        await client.query(sql);
        // Insert default pharmacy settings only if table was empty
        const existing = await client.query('SELECT COUNT(*) FROM pharmacy_settings');
        if (parseInt(existing.rows[0].count) === 0) {
            await client.query(
                `INSERT INTO pharmacy_settings (pharmacy_name, gstin, drug_licence_no, address, phone, email)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                ['My Pharmacy', 'GSTIN1234567890', 'DL-12345-2024', '123, Main Street, City', '9876543210', 'pharmacy@example.com']
            );
        }
        await client.query('COMMIT');
        console.log('Migration successful: GST fields and pharmacy_settings added');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Migration failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

migrate();
