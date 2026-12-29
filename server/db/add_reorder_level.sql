-- Migration: Add reorder_level to products, add min_stock_level to medicines
-- Date: 2025-12-29

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS min_stock_level INTEGER DEFAULT 10;
ALTER TABLE products ADD COLUMN IF NOT EXISTS reorder_level INTEGER DEFAULT 10;
