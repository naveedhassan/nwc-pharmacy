-- Migration: Add GST fields to products table and create pharmacy_settings table
-- Date: 2026-12-29

ALTER TABLE products ADD COLUMN IF NOT EXISTS hsn_code VARCHAR(10);
ALTER TABLE products ADD COLUMN IF NOT EXISTS gst_rate INTEGER DEFAULT 0 CHECK (gst_rate IN (0, 5, 12, 18));

CREATE TABLE IF NOT EXISTS pharmacy_settings (
    id SERIAL PRIMARY KEY,
    gstin VARCHAR(20),
    drug_licence_number VARCHAR(50),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO pharmacy_settings (gstin, drug_licence_number) VALUES ('', '')
ON CONFLICT (id) DO NOTHING;
