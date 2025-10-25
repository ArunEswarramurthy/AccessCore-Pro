const fs = require('fs');
const path = require('path');

console.log('🔒 MCQ Platform Security Fix Script');
console.log('=====================================');

// Security fixes to apply
const securityFixes = [
  {
    file: 'backend/.env.example',
    description: 'Add missing environment variables for security',
    content: `# Database Configuration
DB_NAME=mcq_platform_new
DB_USER=root
DB_PASSWORD=your_password_here
DB_HOST=localhost
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_very_secure_jwt_secret_key_here_minimum_32_characters

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here

# Admin Configuration
ADMIN_EMAILS=admin@example.com,admin2@example.com

# Email Configuration (if using email features)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password_here

# Environment
NODE_ENV=development

# Security
CSRF_SECRET=your_csrf_secret_here
SESSION_SECRET=your_session_secret_here`
  }
];

// Create security middleware
const csrfMiddleware = `const csrf = require('csurf');
const rateLimit = require('express-rate-limit');

// CSRF Protection
const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  }
});

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Input Sanitization
const sanitizeInput = (req, res, next) => {
  // Basic XSS protection
  const sanitize = (obj) => {
    for (let key in obj) {
      if (typeof obj[key] === 'string') {
        obj[key] = obj[key]
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#x27;')
          .replace(/\\//g, '&#x2F;');
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitize(obj[key]);
      }
    }
  };
  
  if (req.body) sanitize(req.body);
  if (req.query) sanitize(req.query);
  if (req.params) sanitize(req.params);
  
  next();
};

// Path Validation
const validatePath = (inputPath) => {
  const normalizedPath = path.normalize(inputPath);
  const basePath = path.resolve('./uploads');
  const resolvedPath = path.resolve(basePath, normalizedPath);
  
  if (!resolvedPath.startsWith(basePath)) {
    throw new Error('Invalid path: Path traversal detected');
  }
  
  return resolvedPath;
};

module.exports = {
  csrfProtection,
  limiter,
  sanitizeInput,
  validatePath
};`;

// Create input validation utility
const inputValidation = `const validator = require('validator');

class InputValidator {
  static validateEmail(email) {
    if (!email || !validator.isEmail(email)) {
      throw new Error('Invalid email format');
    }
    return validator.normalizeEmail(email);
  }
  
  static validateString(str, minLength = 1, maxLength = 255) {
    if (!str || typeof str !== 'string') {
      throw new Error('Invalid string input');
    }
    
    const trimmed = str.trim();
    if (trimmed.length < minLength || trimmed.length > maxLength) {
      throw new Error(\`String length must be between \${minLength} and \${maxLength} characters\`);
    }
    
    return validator.escape(trimmed);
  }
  
  static validateNumber(num, min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER) {
    const parsed = parseInt(num);
    if (isNaN(parsed) || parsed < min || parsed > max) {
      throw new Error(\`Number must be between \${min} and \${max}\`);
    }
    return parsed;
  }
  
  static sanitizeHtml(html) {
    // Basic HTML sanitization - consider using DOMPurify for production
    return html
      .replace(/<script[^>]*>.*?<\\/script>/gi, '')
      .replace(/<iframe[^>]*>.*?<\\/iframe>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\\w+\\s*=/gi, '');
  }
  
  static validateFilePath(filePath) {
    // Prevent path traversal
    if (filePath.includes('..') || filePath.includes('~')) {
      throw new Error('Invalid file path');
    }
    
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.pdf', '.xlsx', '.csv'];
    const ext = path.extname(filePath).toLowerCase();
    
    if (!allowedExtensions.includes(ext)) {
      throw new Error('File type not allowed');
    }
    
    return path.normalize(filePath);
  }
}

module.exports = InputValidator;`;

// Apply fixes
try {
  // Create .env.example with security variables
  const envExamplePath = path.join(__dirname, 'backend', '.env.example');
  fs.writeFileSync(envExamplePath, securityFixes[0].content);
  console.log('✅ Created secure .env.example file');

  // Create security middleware
  const securityMiddlewarePath = path.join(__dirname, 'backend', 'middlewares', 'security.js');
  fs.writeFileSync(securityMiddlewarePath, csrfMiddleware);
  console.log('✅ Created security middleware');

  // Create input validation utility
  const validationUtilPath = path.join(__dirname, 'backend', 'utils', 'inputValidation.js');
  fs.writeFileSync(validationUtilPath, inputValidation);
  console.log('✅ Created input validation utility');

  // Create package.json additions for security packages
  const securityPackages = {
    "csurf": "^1.11.0",
    "express-rate-limit": "^6.7.0",
    "helmet": "^6.1.5",
    "validator": "^13.9.0",
    "express-validator": "^6.15.0"
  };

  console.log('');
  console.log('📦 Additional security packages to install:');
  console.log('cd backend && npm install', Object.keys(securityPackages).join(' '));
  
  console.log('');
  console.log('🔧 Manual fixes required:');
  console.log('1. Remove hardcoded credentials from licenseController.js');
  console.log('2. Replace raw SQL queries with Sequelize methods');
  console.log('3. Add CSRF protection to all routes');
  console.log('4. Implement input validation in all controllers');
  console.log('5. Add helmet middleware for security headers');
  
  console.log('');
  console.log('✅ Security fix script completed!');
  console.log('📖 Check PROJECT_ANALYSIS_REPORT.md for detailed security recommendations');

} catch (error) {
  console.error('❌ Error applying security fixes:', error.message);
}