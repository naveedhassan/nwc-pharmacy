-- Migration: Add GST fields to medicines, invoice_items, and create pharmacy_settings
-- Date: 2026-12-29

-- Pharmacy settings for invoice header
CREATE TABLE IF NOT EXISTS pharmacy_settings (
    id SERIAL PRIMARY KEY,
    pharmacy_name VARCHAR(200) NOT NULL DEFAULT 'My Pharmacy',
    gstin VARCHAR(50) DEFAULT '',
    drug_licence_no VARCHAR(100) DEFAULT '',
    address TEXT DEFAULT '',
    phone VARCHAR(50) DEFAULT '',
    email VARCHAR(100) DEFAULT '',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- GST columns on medicines
ALTER TABLE medicines ADD COLUMN IF NOT EXISTS hsn_code VARCHAR(20) DEFAULT '';
ALTER TABLE medicines ADD COLUMN IF NOT EXISTS gst_rate DECIMAL(5, 2) DEFAULT 0;

-- GST columns on invoice_items for storing per-item GST details
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS hsn_code VARCHAR(20) DEFAULT '';
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS gst_rate DECIMAL(5, 2) DEFAULT 0;
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS taxable_amount DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS cgst DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS sgst DECIMAL(10, 2) DEFAULT 0;
