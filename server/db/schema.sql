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

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) UNIQUE NOT NULL,
    description TEXT,
    base_price_inr DECIMAL(10, 2) DEFAULT 0,
    manufacturer VARCHAR(200),
    is_active BOOLEAN DEFAULT true,
    hsn_code VARCHAR(8),
    gst_rate INTEGER DEFAULT 0 CHECK (gst_rate IN (0, 5, 12, 18)),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoices (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(100),
    total_amount_inr DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'Cash',
    cgst_amount DECIMAL(10, 2) DEFAULT 0,
    sgst_amount DECIMAL(10, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
    id SERIAL PRIMARY KEY,
    invoice_id INT REFERENCES invoices(id),
    medicine_id INT REFERENCES medicines(id),
    quantity INT NOT NULL,
    price_at_sale DECIMAL(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS purchase_orders (
    id SERIAL PRIMARY KEY,
    supplier_name VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending',
    items JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pharmacy_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    gstin VARCHAR(15),
    drug_licence_number VARCHAR(50),
    pharmacy_name VARCHAR(200),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default pharmacy settings row
INSERT INTO pharmacy_settings (id, pharmacy_name) VALUES (1, 'Nafia Wellness Clinic Pharmacy')
ON CONFLICT (id) DO NOTHING;

-- Insert default user (admin/admin123)
INSERT INTO users (username, password_hash, role) 
VALUES ('admin', 'admin123', 'admin') 
ON CONFLICT (username) DO NOTHING;
