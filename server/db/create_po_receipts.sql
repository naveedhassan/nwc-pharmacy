CREATE TABLE IF NOT EXISTS po_receipts (
    id SERIAL PRIMARY KEY,
    purchase_order_id INTEGER REFERENCES purchase_orders(id) ON DELETE CASCADE,
    file_name TEXT,
    mime_type TEXT,
    file_data BYTEA,
    uploaded_at TIMESTAMP DEFAULT NOW()
);
