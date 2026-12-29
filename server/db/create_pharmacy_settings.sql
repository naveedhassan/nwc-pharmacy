CREATE TABLE IF NOT EXISTS pharmacy_settings (
    id SERIAL PRIMARY KEY,
    gstin VARCHAR(15),
    drug_licence_no VARCHAR(50),
    pharmacy_name VARCHAR(200),
    pharmacy_address TEXT,
    pharmacy_phone VARCHAR(20)
);