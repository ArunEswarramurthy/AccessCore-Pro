# MCQ Platform - Complete Setup Guide

## Overview
This guide will help you set up the MCQ Platform with a new secure database and address security vulnerabilities.

## Prerequisites

### Required Software
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MySQL Server** (v8.0 or higher) - [Download](https://dev.mysql.com/downloads/mysql/)
- **Java JDK** (v11 or higher) - For coding features
- **Python** (v3.8 or higher) - For coding features
- **Git** - For version control

### System Requirements
- **RAM**: Minimum 4GB, Recommended 8GB
- **Storage**: At least 2GB free space
- **OS**: Windows 10/11, macOS, or Linux

## Quick Setup (Automated)

### Option 1: Complete New Setup
```bash
# Run the automated setup script
setup-new-database.bat
```

This will:
- Create a new MySQL database (`mcq_platform_new`)
- Install all dependencies
- Initialize database tables
- Update configuration files

### Option 2: Manual Setup

#### Step 1: Database Setup
```bash
# Create new database
node create-new-database.js

# Or manually in MySQL:
# CREATE DATABASE mcq_platform_new CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### Step 2: Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Install security packages
npm install csurf express-rate-limit helmet validator express-validator

# Initialize database
npm run init-db

# Start development server
npm run dev
```

#### Step 3: Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## Security Setup (CRITICAL)

### Step 1: Apply Security Fixes
```bash
# Run security fix script
node fix-security-issues.js
```

### Step 2: Environment Configuration
1. Copy `.env.example` to `.env` in backend folder
2. Update all placeholder values:
   ```env
   DB_NAME=mcq_platform_new
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   JWT_SECRET=your_very_secure_jwt_secret_minimum_32_characters
   GOOGLE_CLIENT_ID=your_google_oauth_client_id
   ADMIN_EMAILS=your_admin_email@domain.com
   ```

### Step 3: Manual Security Fixes Required

#### Fix Hardcoded Credentials
- Remove hardcoded email credentials from `backend/controllers/licenseController.js`
- Move all sensitive data to environment variables

#### Fix SQL Injection Issues
Replace raw SQL queries with Sequelize methods:
```javascript
// ❌ Vulnerable
const query = `SELECT * FROM users WHERE id = ${userId}`;

// ✅ Secure
const user = await User.findByPk(userId);
```

#### Add Input Validation
```javascript
const { body, validationResult } = require('express-validator');

// Add validation middleware
const validateInput = [
  body('email').isEmail().normalizeEmail(),
  body('name').trim().isLength({ min: 1, max: 100 }).escape(),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];
```

## Application URLs

After successful setup:
- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## Default Credentials

### Admin Access
- Use Google OAuth with emails configured in `ADMIN_EMAILS`

### Student Access
- Passcodes are generated automatically
- Check console output for initial passcode values

## Feature Testing

### Test MCQ Functionality
1. Login as admin
2. Create a new test with MCQ questions
3. Assign test to students
4. Login as student with passcode
5. Take the test

### Test Coding Platform
1. Ensure Java and Python are installed
2. Create coding questions in admin panel
3. Test code execution with sample problems

### Test Reports
1. Complete some tests
2. Check student reports at `/student/reports`
3. Check admin reports at `/admin/reports`

## Troubleshooting

### Database Connection Issues
```bash
# Check MySQL service
# Windows: services.msc -> MySQL80
# Linux: sudo systemctl status mysql
# macOS: brew services list | grep mysql

# Test connection
mysql -u root -p
```

### Port Conflicts
```bash
# Check if ports are in use
# Windows: netstat -an | findstr :5000
# Linux/macOS: lsof -i :5000

# Kill process if needed
# Windows: taskkill /PID <process_id> /F
# Linux/macOS: kill -9 <process_id>
```

### Missing Dependencies
```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install

# Check Java installation
java -version
javac -version

# Check Python installation
python --version
```

### Common Errors

#### "localhost refused to connect"
- Ensure both backend and frontend servers are running
- Check firewall settings
- Verify port availability

#### "Unknown column" errors
```bash
# Run database schema fix
cd backend
npm run fix-complete-schema
```

#### "Field doesn't have default value"
```bash
# Fix email column issues
cd backend
npm run fix-email-column
```

## Performance Optimization

### Database Optimization
```sql
-- Add indexes for better performance
ALTER TABLE students_results ADD INDEX idx_user_email (user_email);
ALTER TABLE students_results ADD INDEX idx_test_id (test_id);
ALTER TABLE students_results ADD INDEX idx_completed_at (completed_at);
```

### Application Optimization
- Enable gzip compression
- Implement caching for static assets
- Use connection pooling (already configured)

## Production Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Use HTTPS for all connections
3. Configure proper CORS origins
4. Set up reverse proxy (nginx/Apache)
5. Enable SSL certificates

### Security Checklist
- [ ] All credentials in environment variables
- [ ] CSRF protection enabled
- [ ] Input validation implemented
- [ ] SQL injection vulnerabilities fixed
- [ ] XSS protection in place
- [ ] Rate limiting configured
- [ ] Security headers added (helmet)
- [ ] File upload restrictions
- [ ] Path traversal protection

### Monitoring
- Set up application monitoring (PM2, New Relic, etc.)
- Configure error logging
- Implement health checks
- Set up database monitoring

## Backup and Recovery

### Database Backup
```bash
# Create backup
mysqldump -u root -p mcq_platform_new > backup_$(date +%Y%m%d).sql

# Restore backup
mysql -u root -p mcq_platform_new < backup_20240101.sql
```

### Application Backup
- Backup uploaded files in `backend/uploads/`
- Backup generated reports in `backend/outputs/`
- Backup configuration files

## Support and Maintenance

### Regular Maintenance
- Update dependencies regularly
- Monitor database performance
- Clean up old test sessions
- Archive old reports
- Update security patches

### Logs Location
- Backend logs: Console output
- Database logs: MySQL error log
- Application errors: Check browser console

## Additional Resources

- **Project Analysis**: See `PROJECT_ANALYSIS_REPORT.md`
- **Security Issues**: Check Code Issues panel
- **API Documentation**: Available at `/api/health`
- **Database Schema**: See `backend/models/` directory

## Getting Help

If you encounter issues:
1. Check the troubleshooting section above
2. Review error messages in console
3. Check database connection and credentials
4. Verify all dependencies are installed
5. Ensure ports are not blocked by firewall

For security-related issues, prioritize fixing the critical vulnerabilities identified in the code review before deploying to production.