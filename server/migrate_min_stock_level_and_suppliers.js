require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function runMigration() {
    const client = await pool.connect();
    try {
        const fs = require('fs');
        const path = require('path');
        const sql = fs.readFileSync(path.join(__dirname, 'db', 'add_min_stock_level_and_suppliers.sql'), 'utf8');
        await client.query('BEGIN');
        await client.query(sql);
        await client.query('COMMIT');
        console.log('Migration successful: min_stock_level and suppliers added');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Migration failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

runMigration();
