CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'staff'
);

CREATE TABLE IF NOT EXISTS medicines (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    batch_number VARCHAR(50),
    stock_quantity INT DEFAULT 0,
    price_inr DECIMAL(10, 2) NOT NULL,
    expiry_date DATE,
    discount_percentage DECIMAL(5, 2) DEFAULT 0,
    location VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS invoices (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(100),
    total_amount_inr DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
    id SERIAL PRIMARY KEY,
    invoice_id INT REFERENCES invoices(id),
    medicine_id INT REFERENCES medicines(id),
    quantity INT NOT NULL,
    price_at_sale DECIMAL(10, 2) NOT NULL,
    discount_percentage DECIMAL(5, 2) DEFAULT 0,
    cgst_amount DECIMAL(10, 2) DEFAULT 0,
    sgst_amount DECIMAL(10, 2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    base_price_inr DECIMAL(10, 2),
    manufacturer TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    hsn_code VARCHAR(50),
    gst_rate INT CHECK (gst_rate IN (5, 12, 18) OR gst_rate IS NULL)
);

CREATE TABLE IF NOT EXISTS purchase_orders (
    id SERIAL PRIMARY KEY,
    supplier_name VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending',
    items JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pharmacy_settings (
    id SERIAL PRIMARY KEY,
    pharmacy_name VARCHAR(200),
    gstin VARCHAR(50),
    drug_licence_number VARCHAR(100),
    address TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default pharmacy settings row
INSERT INTO pharmacy_settings (pharmacy_name, gstin, drug_licence_number, address)
SELECT 'Nafia Wellness Clinic Pharmacy', '', '', ''
WHERE NOT EXISTS (SELECT 1 FROM pharmacy_settings);

-- Insert default user (admin/admin123)
INSERT INTO users (username, password_hash, role) 
VALUES ('admin', 'admin123', 'admin') 
ON CONFLICT (username) DO NOTHING;
