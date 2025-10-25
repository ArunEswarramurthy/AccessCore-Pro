-- Create user_codes table for compiler functionality
CREATE TABLE IF NOT EXISTS user_codes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    language VARCHAR(20) NOT NULL,
    code TEXT NOT NULL,
    title VARCHAR(255) DEFAULT 'Untitled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_language (language)
);