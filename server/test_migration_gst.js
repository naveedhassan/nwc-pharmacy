// server/test_migration_gst.js
const fs = require('fs');
const path = require('path');

let passed = 0;
let failed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`  ✓ ${message}`);
        passed++;
    } else {
        console.error(`  ✗ ${message}`);
        failed++;
    }
}

function testMigrationSql() {
    console.log('\nMigration SQL Validation Tests\n');

    // 1. Load the migration SQL file
    const sqlPath = path.join(__dirname, 'db', 'add_gst_fields.sql');
    assert(fs.existsSync(sqlPath), 'Migration SQL file exists');

    const sql = fs.readFileSync(sqlPath, 'utf8');
    assert(sql.length > 0, 'Migration SQL file is not empty');

    // 2. Strip comments for structural validation
    const cleanSql = sql.replace(/--.*$/gm, '').trim();
    const statements = cleanSql.split(';').map(s => s.trim()).filter(s => s.length > 0);

    assert(statements.length === 5, `Expected 5 SQL statements, got ${statements.length}`);

    // 3. Validate products table columns
    const hasHsnCode = /ALTER\s+TABLE\s+products\s+ADD\s+COLUMN\s+IF\s+NOT\s+EXISTS\s+hsn_code/i.test(sql);
    assert(hasHsnCode, 'products table gets hsn_code VARCHAR(8)');

    const hasGstRate = /ALTER\s+TABLE\s+products\s+ADD\s+COLUMN\s+IF\s+NOT\s+EXISTS\s+gst_rate.*CHECK\s*\(\s*gst_rate\s+IN\s*\(\s*0\s*,\s*5\s*,\s*12\s*,\s*18\s*\)/i.test(sql.replace(/\s+/g, ' '));
    assert(hasGstRate, 'products table gets gst_rate INTEGER with CHECK (0,5,12,18)');

    // 4. Validate invoices table columns
    const hasCgstAmount = /ALTER\s+TABLE\s+invoices\s+ADD\s+COLUMN\s+IF\s+NOT\s+EXISTS\s+cgst_amount/i.test(sql);
    assert(hasCgstAmount, 'invoices table gets cgst_amount DECIMAL(10,2)');

    const hasSgstAmount = /ALTER\s+TABLE\s+invoices\s+ADD\s+COLUMN\s+IF\s+NOT\s+EXISTS\s+sgst_amount/i.test(sql);
    assert(hasSgstAmount, 'invoices table gets sgst_amount DECIMAL(10,2)');

    // 5. Validate pharmacy_settings table
    const hasPharmacySettings = /CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+pharmacy_settings/i.test(sql);
    assert(hasPharmacySettings, 'pharmacy_settings table is created');

    const hasGstin = /gstin\s+VARCHAR\s*\(\s*15\s*\)/i.test(sql);
    assert(hasGstin, 'pharmacy_settings has gstin VARCHAR(15)');

    const hasDrugLicence = /drug_licence_number\s+VARCHAR\s*\(\s*50\s*\)/i.test(sql);
    assert(hasDrugLicence, 'pharmacy_settings has drug_licence_number VARCHAR(50)');

    const hasSingleRowCheck = /CHECK\s*\(\s*id\s*=\s*1\s*\)/i.test(sql);
    assert(hasSingleRowCheck, 'pharmacy_settings uses CHECK(id=1) for single-row constraint');

    // 6. Validate schema.sql has the same columns
    const schemaPath = path.join(__dirname, 'db', 'schema.sql');
    assert(fs.existsSync(schemaPath), 'schema.sql exists');

    const schema = fs.readFileSync(schemaPath, 'utf8');

    const schemaHasHsnCode = /hsn_code\s+VARCHAR\s*\(\s*8\s*\)/i.test(schema);
    assert(schemaHasHsnCode, 'schema.sql includes hsn_code in products table');

    const schemaHasGstRate = /gst_rate\s+INTEGER\s+DEFAULT\s+0\s+CHECK\s*\(\s*gst_rate\s+IN\s*\(\s*0\s*,\s*5\s*,\s*12\s*,\s*18\s*\)/i.test(schema.replace(/\s+/g, ' '));
    assert(schemaHasGstRate, 'schema.sql includes gst_rate in products table');

    const schemaHasCgst = /cgst_amount\s+DECIMAL\s*\(\s*10\s*,\s*2\s*\)\s+DEFAULT\s+0/i.test(schema);
    assert(schemaHasCgst, 'schema.sql includes cgst_amount in invoices table');

    const schemaHasSgst = /sgst_amount\s+DECIMAL\s*\(\s*10\s*,\s*2\s*\)\s+DEFAULT\s+0/i.test(schema);
    assert(schemaHasSgst, 'schema.sql includes sgst_amount in invoices table');

    const schemaHasSettings = /CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+pharmacy_settings/i.test(schema);
    assert(schemaHasSettings, 'schema.sql creates pharmacy_settings table');

    // 7. Validate migrate_gst.js exists
    const migratePath = path.join(__dirname, 'migrate_gst.js');
    assert(fs.existsSync(migratePath), 'migrate_gst.js exists');

    const migrateCode = fs.readFileSync(migratePath, 'utf8');
    const readsMigrationSql = migrateCode.includes('add_gst_fields.sql');
    assert(readsMigrationSql, 'migrate_gst.js reads add_gst_fields.sql');

    // Summary
    const total = passed + failed;
    console.log(`\n${total} tests: ${passed} passed, ${failed} failed\n`);
    process.exit(failed > 0 ? 1 : 0);
}

testMigrationSql();