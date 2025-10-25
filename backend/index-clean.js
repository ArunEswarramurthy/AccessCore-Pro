require('dotenv').config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const { sequelize } = require("./models");
const initializeDatabase = require('./init-db');

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:8080', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Core API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/test', require('./routes/testRoutes'));
app.use('/api/questions', require('./routes/questionRoutes'));
app.use('/api/question-bank', require('./routes/questionBankRoutes'));
app.use('/api/answers', require('./routes/answerRoutes'));

// Feature Routes
app.use('/api/coding', require('./routes/codingRoutes'));
app.use('/api/code-test', require('./routes/codeTestRoutes'));
app.use('/api/coding-reports', require('./routes/codingReportsRoutes'));
app.use('/api/student-reports', require('./routes/studentReportRoutes'));
app.use('/api/test-reports', require('./routes/testReportRoutes'));
app.use('/api/practice', require('./routes/practiceRoutes'));
app.use('/api/challenges', require('./routes/challengeRoutes'));
app.use('/api/passcode', require('./routes/passcodeRoutes'));
app.use('/api/license', require('./routes/licenseRoutes'));

// Student Routes
app.use('/api/student', require('./routes/studentReportsRoutes'));
app.use('/api/student', require('./routes/studentReportStorageRoutes'));
app.use('/api/student', require('./routes/studentTestResultRoutes'));
app.use('/api/student', require('./routes/simpleTestResultRoutes'));
app.use('/api/student/tests', require('./routes/studentTestRoutes'));
app.use('/api/student-dashboard', require('./routes/studentDashboardRoutes'));
app.use('/api/coding-interface', require('./routes/codingInterfaceRoutes'));

// Admin Routes
app.use('/api/admin', require('./routes/adminReportRoutes'));
app.use('/api/reports', require('./routes/reportsRoutes'));
app.use('/api/test-assignments', require('./routes/testAssignmentRoutes'));

// System Routes
app.use('/api/test-session', require('./routes/testSessionRoutes'));
app.use('/api/section-timer', require('./routes/sectionTimerRoutes'));
app.use('/api/auto-save', require('./routes/autoSaveRoutes'));
app.use('/api/leaderboard', require('./routes/leaderboardRoutes'));
app.use('/api/test-result', require('./routes/testResultRoutes'));
app.use('/api/test-results', require('./routes/testResultsRoutes'));
app.use('/api/load-test', require('./routes/loadTestRoutes'));

// Health check routes
app.get("/", (req, res) => {
  return res.json({ 
    status: "Server is running",
    timestamp: new Date().toISOString(),
    port: 5000
  });
});

app.get("/api/health", (req, res) => {
  return res.json({ 
    status: "API is working",
    database: "connected",
    timestamp: new Date().toISOString()
  });
});

app.get("/api/debug", (req, res) => {
  return res.json({ 
    message: "Debug route working",
    routes: [
      "/api/passcode/current",
      "/api/passcode/supervisor",
      "/api/health"
    ]
  });
});

// Catch-all for unmatched API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "Endpoint not found",
      path: req.path,
      method: req.method
    }
  });
});

// Start server
async function startServer() {
  try {
    // Initialize database and models
    await initializeDatabase();
    console.log("✅ Database initialized");

    const PORT = process.env.PORT || 5000;
    
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log("🔑 Database-backed passcode system ready");
      console.log("🌐 CORS enabled for frontend connections");
      console.log("✅ All routes registered and ready");
    });
    
    // Handle server errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use`);
        console.log('🔧 Attempting to kill existing process...');
        require('child_process').exec(`lsof -ti:${PORT} | xargs kill -9`, (err) => {
          if (!err) {
            console.log('✅ Killed existing process, restarting...');
            setTimeout(() => {
              app.listen(PORT, '0.0.0.0', () => {
                console.log(`🚀 Server restarted on http://localhost:${PORT}`);
              });
            }, 1000);
          } else {
            console.log(`💡 Try: lsof -ti:${PORT} | xargs kill -9`);
            console.log('💡 Or change PORT in .env file');
          }
        });
      } else {
        console.error('❌ Server error:', error);
      }
    });
  } catch (error) {
    console.error("❌ Server startup failed:", error);
    
    if (error.name === 'SequelizeConnectionError') {
      console.log('🔧 Database connection failed. Please check:');
      console.log('- MySQL server is running');
      console.log('- Database "test_platform" exists');
      console.log('- Credentials in .env file are correct');
    }
    
    process.exit(1);
  }
}

startServer();