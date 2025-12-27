// server/migrate.js
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function migrate() {
    try {
        await pool.query('ALTER TABLE medicines ADD COLUMN IF NOT EXISTS location VARCHAR(100)');
        console.log('✓ Migration successful: location column added');
    } catch (err) {
        console.error('Migration failed:', err.message);
    } finally {
        await pool.end();
    }
}

migrate();
