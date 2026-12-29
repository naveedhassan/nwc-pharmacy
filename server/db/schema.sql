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
    cgst_total DECIMAL(10, 2) DEFAULT 0,
    sgst_total DECIMAL(10, 2) DEFAULT 0,
    gst_rate DECIMAL(5, 2) DEFAULT 18,
    payment_method VARCHAR(50) DEFAULT 'Cash',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
    id SERIAL PRIMARY KEY,
    invoice_id INT REFERENCES invoices(id),
    medicine_id INT REFERENCES medicines(id),
    quantity INT NOT NULL,
    price_at_sale DECIMAL(10, 2) NOT NULL,
    discount_percentage DECIMAL(5, 2) DEFAULT 0,
    cgst DECIMAL(10, 2) DEFAULT 0,
    sgst DECIMAL(10, 2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS purchase_orders (
    id SERIAL PRIMARY KEY,
    supplier_name VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending',
    items JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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

INSERT INTO users (username, password_hash, role) 
VALUES ('admin', 'admin123', 'admin') 
ON CONFLICT (username) DO NOTHING;
