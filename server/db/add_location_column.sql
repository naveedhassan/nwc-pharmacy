-- Migration: Add location column to medicines table
-- Date: 2025-12-25

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS location VARCHAR(100);
