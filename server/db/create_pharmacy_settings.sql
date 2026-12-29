CREATE TABLE IF NOT EXISTS pharmacy_settings (
    id SERIAL PRIMARY KEY,
    pharmacy_name VARCHAR(200),
    gstin VARCHAR(50),
    drug_licence_number VARCHAR(100),
    address TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default row if table is empty
INSERT INTO pharmacy_settings (pharmacy_name, gstin, drug_licence_number, address)
SELECT 'Nafia Wellness Clinic Pharmacy', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM pharmacy_settings);
