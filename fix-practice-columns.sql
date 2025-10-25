-- Fix missing columns in practice tables

-- Add missing columns to practice_topics table
ALTER TABLE practice_topics 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS created_by VARCHAR(100) DEFAULT 'system';

-- Add missing columns to practice_results table  
ALTER TABLE practice_results
ADD COLUMN IF NOT EXISTS percentage DECIMAL(5,2) DEFAULT 0.00;

-- Update existing records
UPDATE practice_results SET percentage = ROUND((score / total_questions) * 100, 2) WHERE percentage IS NULL OR percentage = 0;