const { Pool } = require('pg');

const pool = new Pool({
    connectionString: 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function migrate() {
    const client = await pool.connect();
    try {
        console.log("Starting Migration: Products is_active...");
        await client.query('BEGIN');

        console.log("Adding is_active column...");
        await client.query(`
            ALTER TABLE products ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
        `);

        // Also add manufacturer/description if missing (good practice for catalog)
        await client.query(`
            ALTER TABLE products ADD COLUMN IF NOT EXISTS manufacturer TEXT;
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
