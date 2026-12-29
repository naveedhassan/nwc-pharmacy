require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function migrate() {
    const client = await pool.connect();
    try {
        console.log("Starting Migration: schedule_flag and h1_register...");
        await client.query('BEGIN');

        console.log("Adding schedule_flag column to products...");
        await client.query(`
            ALTER TABLE products ADD COLUMN IF NOT EXISTS schedule_flag TEXT NOT NULL DEFAULT 'none';
        `);

        console.log("Creating h1_register table...");
        await client.query(`
            CREATE TABLE IF NOT EXISTS h1_register (
                id SERIAL PRIMARY KEY,
                invoice_id INTEGER REFERENCES invoices(id),
                product_id INTEGER REFERENCES products(id),
                batch_no TEXT,
                patient_name TEXT NOT NULL,
                doctor_name TEXT NOT NULL,
                rx_number TEXT NOT NULL,
                prescription_image BYTEA,
                dispensed_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                quantity INTEGER NOT NULL DEFAULT 1
            );
        `);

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
