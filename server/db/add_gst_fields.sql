-- Migration: Add GST/HSN columns to products and invoices, create pharmacy_settings table
-- Date: 2026-12-29

-- Products: add HSN code and GST rate
ALTER TABLE products ADD COLUMN IF NOT EXISTS hsn_code VARCHAR(8);
ALTER TABLE products ADD COLUMN IF NOT EXISTS gst_rate INTEGER DEFAULT 0 CHECK (gst_rate IN (0, 5, 12, 18));

-- Invoices: add CGST and SGST amounts
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS cgst_amount DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS sgst_amount DECIMAL(10, 2) DEFAULT 0;

-- Pharmacy settings: single-row table for business details
CREATE TABLE IF NOT EXISTS pharmacy_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    gstin VARCHAR(15),
    drug_licence_number VARCHAR(50),
    pharmacy_name VARCHAR(200),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);