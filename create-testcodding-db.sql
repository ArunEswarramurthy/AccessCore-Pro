-- Create Testcodding database
CREATE DATABASE IF NOT EXISTS Testcodding;

-- Use the database
USE Testcodding;

-- Grant privileges (if needed)
GRANT ALL PRIVILEGES ON Testcodding.* TO 'root'@'localhost';
FLUSH PRIVILEGES;

-- Show confirmation
SELECT 'Testcodding database created successfully!' as Status;