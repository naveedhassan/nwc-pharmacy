CREATE TABLE IF NOT EXISTS pharmacy_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    pharmacy_name VARCHAR(200) DEFAULT '',
    pharmacy_gstin VARCHAR(15) DEFAULT '',
    drug_licence_number VARCHAR(100) DEFAULT '',
    address TEXT DEFAULT '',
    gst_rate INTEGER DEFAULT 0 CHECK (gst_rate IN (0, 5, 12, 18)),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO pharmacy_settings (id, pharmacy_name, pharmacy_gstin, drug_licence_number, address)
VALUES (1, 'Nafia Wellness Clinic Pharmacy', '', '', '')
ON CONFLICT (id) DO NOTHING;
