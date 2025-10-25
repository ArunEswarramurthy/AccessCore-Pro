-- Fix missing display_result column in tests table
USE test_platform;

ALTER TABLE tests ADD COLUMN IF NOT EXISTS display_result BOOLEAN DEFAULT TRUE;

-- Verify the column was added
DESCRIBE tests;