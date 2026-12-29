require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function migrate() {
    const client = await pool.connect();
    try {
        console.log("Starting Migration: schedule_flag and h1_register...");
        await client.query('BEGIN');

        console.log("Creating schedule_flag enum type (if not exists)...");
        await client.query(`
            DO $$ BEGIN
                CREATE TYPE schedule_flag_type AS ENUM ('none', 'H', 'H1');
            EXCEPTION
                WHEN duplicate_object THEN NULL;
            END $$;
        `);

        console.log("Adding schedule_flag column to products using enum...");
        await client.query(`
            ALTER TABLE products ADD COLUMN IF NOT EXISTS schedule_flag schedule_flag_type NOT NULL DEFAULT 'none';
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
                mime_type TEXT DEFAULT 'image/png',
                dispensed_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                quantity INTEGER NOT NULL DEFAULT 1
            );
        `);
        console.log("Adding mime_type column if missing...");
        await client.query(`
            ALTER TABLE h1_register ADD COLUMN IF NOT EXISTS mime_type TEXT DEFAULT 'image/png';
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