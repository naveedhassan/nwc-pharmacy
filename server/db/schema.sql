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

CREATE TABLE IF NOT EXISTS settings (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (username, password_hash, role) 
VALUES ('admin', 'admin123', 'admin') 
ON CONFLICT (username) DO NOTHING;

INSERT INTO settings (key, value) VALUES ('pharmacy_gstin', '') ON CONFLICT (key) DO NOTHING;
INSERT INTO settings (key, value) VALUES ('drug_licence', '') ON CONFLICT (key) DO NOTHING;
INSERT INTO settings (key, value) VALUES ('gst_rate', '18') ON CONFLICT (key) DO NOTHING;
