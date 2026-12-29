ALTER TABLE pharmacy_settings ADD COLUMN IF NOT EXISTS gst_rate INTEGER DEFAULT 0 CHECK (gst_rate IN (0, 5, 12, 18));
