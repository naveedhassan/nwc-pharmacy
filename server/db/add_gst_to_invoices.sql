ALTER TABLE invoices ADD COLUMN IF NOT EXISTS cgst_total DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS sgst_total DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS gst_rate DECIMAL(5, 2) DEFAULT 18;

ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS cgst DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS sgst DECIMAL(10, 2) DEFAULT 0;

CREATE TABLE IF NOT EXISTS pharmacy_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    pharmacy_gstin VARCHAR(15) DEFAULT '',
    drug_licence_number VARCHAR(100) DEFAULT '',
    gst_rate INT DEFAULT 18,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO pharmacy_settings (id, pharmacy_gstin, drug_licence_number, gst_rate)
VALUES (1, '', '', 18)
ON CONFLICT (id) DO NOTHING;
