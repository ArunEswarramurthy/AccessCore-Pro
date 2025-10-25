-- Create table for storing user codes
CREATE TABLE IF NOT EXISTS user_codes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(100) NOT NULL,
    language ENUM('java', 'cpp', 'c', 'python') NOT NULL,
    title VARCHAR(255) DEFAULT 'Untitled',
    code TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_language (user_id, language),
    INDEX idx_created_at (created_at)
);

-- Create table for execution history
CREATE TABLE IF NOT EXISTS code_executions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(100) NOT NULL,
    language ENUM('java', 'cpp', 'c', 'python') NOT NULL,
    code TEXT NOT NULL,
    input TEXT,
    output TEXT,
    error TEXT,
    execution_time INT,
    success BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_executions (user_id, created_at)
);

-- Create table for AI assistance logs
CREATE TABLE IF NOT EXISTS ai_assistance_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(100) NOT NULL,
    language ENUM('java', 'cpp', 'c', 'python') NOT NULL,
    assistance_type ENUM('debug', 'explain', 'optimize', 'complete') NOT NULL,
    code TEXT NOT NULL,
    assistance_response TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_assistance (user_id, created_at)
);