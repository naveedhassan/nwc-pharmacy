// server/migrate_gst.js
require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    connectionString: 'postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require'
});

async function migrateGst() {
    try {
        const sqlPath = path.join(__dirname, 'db', 'add_gst_fields.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('Applying GST/HSN migration...');
        await pool.query(sql);
        console.log('✓ GST/HSN migration applied successfully');
    } catch (err) {
        console.error('Migration failed:', err.message);
    } finally {
        await pool.end();
    }
}

migrateGst();