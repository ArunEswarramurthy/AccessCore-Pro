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

// Test basic routes first
app.get("/", (req, res) => {
  return res.json({ 
    status: "Server is running",
    timestamp: new Date().toISOString(),
    port: 5000
  });
});

// Add routes one by one to find the problematic one
try {
  console.log("Loading authRoutes...");
  const authRoutes = require('./routes/authRoutes');
  app.use('/api/auth', authRoutes);
  console.log("✅ authRoutes loaded");
} catch (error) {
  console.error("❌ Error loading authRoutes:", error.message);
}

try {
  console.log("Loading testRoutes...");
  const testRoutes = require('./routes/testRoutes');
  app.use('/api/test', testRoutes);
  console.log("✅ testRoutes loaded");
} catch (error) {
  console.error("❌ Error loading testRoutes:", error.message);
}

try {
  console.log("Loading questionRoutes...");
  const questionRoutes = require('./routes/questionRoutes');
  app.use('/api/questions', questionRoutes);
  console.log("✅ questionRoutes loaded");
} catch (error) {
  console.error("❌ Error loading questionRoutes:", error.message);
}

try {
  console.log("Loading passcodeRoutes...");
  const passcodeRoutes = require('./routes/passcodeRoutes');
  app.use('/api/passcode', passcodeRoutes);
  console.log("✅ passcodeRoutes loaded");
} catch (error) {
  console.error("❌ Error loading passcodeRoutes:", error.message);
}

try {
  console.log("Loading reportsRoutes...");
  const reportsRoutes = require('./routes/reportsRoutes');
  app.use('/api/reports', reportsRoutes);
  console.log("✅ reportsRoutes loaded");
} catch (error) {
  console.error("❌ Error loading reportsRoutes:", error.message);
}

try {
  console.log("Loading studentTestRoutes...");
  const studentTestRoutes = require('./routes/studentTestRoutes');
  app.use('/api/student/tests', studentTestRoutes);
  console.log("✅ studentTestRoutes loaded");
} catch (error) {
  console.error("❌ Error loading studentTestRoutes:", error.message);
}

try {
  console.log("Loading testResultRoutes...");
  const testResultRoutes = require('./routes/testResultRoutes');
  app.use('/api/test-result', testResultRoutes);
  console.log("✅ testResultRoutes loaded");
} catch (error) {
  console.error("❌ Error loading testResultRoutes:", error.message);
}

try {
  console.log("Loading testResultsRoutes...");
  const testResultsRoutes = require('./routes/testResultsRoutes');
  app.use('/api/test-results', testResultsRoutes);
  console.log("✅ testResultsRoutes loaded");
} catch (error) {
  console.error("❌ Error loading testResultsRoutes:", error.message);
}

try {
  console.log("Loading loadTestRoutes...");
  const loadTestRoutes = require('./routes/loadTestRoutes');
  app.use('/api/load-test', loadTestRoutes);
  console.log("✅ loadTestRoutes loaded");
} catch (error) {
  console.error("❌ Error loading loadTestRoutes:", error.message);
}

try {
  console.log("Loading sectionTimerRoutes...");
  const sectionTimerRoutes = require('./routes/sectionTimerRoutes');
  app.use('/api/section-timer', sectionTimerRoutes);
  console.log("✅ sectionTimerRoutes loaded");
} catch (error) {
  console.error("❌ Error loading sectionTimerRoutes:", error.message);
}

try {
  console.log("Loading testSessionRoutes...");
  const testSessionRoutes = require('./routes/testSessionRoutes');
  app.use('/api/test-session', testSessionRoutes);
  console.log("✅ testSessionRoutes loaded");
} catch (error) {
  console.error("❌ Error loading testSessionRoutes:", error.message);
}

try {
  console.log("Loading autoSaveRoutes...");
  const autoSaveRoutes = require('./routes/autoSaveRoutes');
  app.use('/api/auto-save', autoSaveRoutes);
  console.log("✅ autoSaveRoutes loaded");
} catch (error) {
  console.error("❌ Error loading autoSaveRoutes:", error.message);
}

try {
  console.log("Loading leaderboardRoutes...");
  const leaderboardRoutes = require('./routes/leaderboardRoutes');
  app.use('/api/leaderboard', leaderboardRoutes);
  console.log("✅ leaderboardRoutes loaded");
} catch (error) {
  console.error("❌ Error loading leaderboardRoutes:", error.message);
}

try {
  console.log("Loading codingRoutes...");
  const codingRoutes = require('./routes/codingRoutes');
  app.use('/api/coding', codingRoutes);
  console.log("✅ codingRoutes loaded");
} catch (error) {
  console.error("❌ Error loading codingRoutes:", error.message);
}

try {
  console.log("Loading studentReportsRoutes...");
  const studentReportsRoutes = require('./routes/studentReportsRoutes');
  app.use('/api/student', studentReportsRoutes);
  console.log("✅ studentReportsRoutes loaded");
} catch (error) {
  console.error("❌ Error loading studentReportsRoutes:", error.message);
}

try {
  console.log("Loading studentReportStorageRoutes...");
  const studentReportStorageRoutes = require('./routes/studentReportStorageRoutes');
  app.use('/api/student', studentReportStorageRoutes);
  console.log("✅ studentReportStorageRoutes loaded");
} catch (error) {
  console.error("❌ Error loading studentReportStorageRoutes:", error.message);
}

try {
  console.log("Loading codingReportsRoutes...");
  const codingReportsRoutes = require('./routes/codingReportsRoutes');
  app.use('/api/coding-reports', codingReportsRoutes);
  console.log("✅ codingReportsRoutes loaded");
} catch (error) {
  console.error("❌ Error loading codingReportsRoutes:", error.message);
}

try {
  console.log("Loading questionBankRoutes...");
  const questionBankRoutes = require('./routes/questionBankRoutes');
  app.use('/api/question-bank', questionBankRoutes);
  console.log("✅ questionBankRoutes loaded");
} catch (error) {
  console.error("❌ Error loading questionBankRoutes:", error.message);
}

try {
  console.log("Loading answerRoutes...");
  const answerRoutes = require('./routes/answerRoutes');
  app.use('/api/answers', answerRoutes);
  console.log("✅ answerRoutes loaded");
} catch (error) {
  console.error("❌ Error loading answerRoutes:", error.message);
}

try {
  console.log("Loading codeTestRoutes...");
  const codeTestRoutes = require('./routes/codeTestRoutes');
  app.use('/api/code-test', codeTestRoutes);
  console.log("✅ codeTestRoutes loaded");
} catch (error) {
  console.error("❌ Error loading codeTestRoutes:", error.message);
}

try {
  console.log("Loading practiceRoutes...");
  const practiceRoutes = require('./routes/practiceRoutes');
  app.use('/api/practice', practiceRoutes);
  console.log("✅ practiceRoutes loaded");
} catch (error) {
  console.error("❌ Error loading practiceRoutes:", error.message);
}

try {
  console.log("Loading challengeRoutes...");
  const challengeRoutes = require('./routes/challengeRoutes');
  app.use('/api/challenges', challengeRoutes);
  console.log("✅ challengeRoutes loaded");
} catch (error) {
  console.error("❌ Error loading challengeRoutes:", error.message);
}

try {
  console.log("Loading licenseRoutes...");
  const licenseRoutes = require('./routes/licenseRoutes');
  app.use('/api/license', licenseRoutes);
  console.log("✅ licenseRoutes loaded");
} catch (error) {
  console.error("❌ Error loading licenseRoutes:", error.message);
}

try {
  console.log("Loading studentDashboardRoutes...");
  const studentDashboardRoutes = require('./routes/studentDashboardRoutes');
  app.use('/api/student-dashboard', studentDashboardRoutes);
  console.log("✅ studentDashboardRoutes loaded");
} catch (error) {
  console.error("❌ Error loading studentDashboardRoutes:", error.message);
}

try {
  console.log("Loading studentTestResultRoutes...");
  const studentTestResultRoutes = require('./routes/studentTestResultRoutes');
  app.use('/api/student', studentTestResultRoutes);
  console.log("✅ studentTestResultRoutes loaded");
} catch (error) {
  console.error("❌ Error loading studentTestResultRoutes:", error.message);
}

try {
  console.log("Loading simpleTestResultRoutes...");
  const simpleTestResultRoutes = require('./routes/simpleTestResultRoutes');
  app.use('/api/student', simpleTestResultRoutes);
  console.log("✅ simpleTestResultRoutes loaded");
} catch (error) {
  console.error("❌ Error loading simpleTestResultRoutes:", error.message);
}

try {
  console.log("Loading codingInterfaceRoutes...");
  const codingInterfaceRoutes = require('./routes/codingInterfaceRoutes');
  app.use('/api/coding-interface', codingInterfaceRoutes);
  console.log("✅ codingInterfaceRoutes loaded");
} catch (error) {
  console.error("❌ Error loading codingInterfaceRoutes:", error.message);
}

try {
  console.log("Loading adminReportRoutes...");
  const adminReportRoutes = require('./routes/adminReportRoutes');
  app.use('/api/admin', adminReportRoutes);
  console.log("✅ adminReportRoutes loaded");
} catch (error) {
  console.error("❌ Error loading adminReportRoutes:", error.message);
}

try {
  console.log("Loading testAssignmentRoutes...");
  const testAssignmentRoutes = require('./routes/testAssignmentRoutes');
  app.use('/api/test-assignments', testAssignmentRoutes);
  console.log("✅ testAssignmentRoutes loaded");
} catch (error) {
  console.error("❌ Error loading testAssignmentRoutes:", error.message);
}

try {
  console.log("Loading studentReportRoutes...");
  const studentReportRoutes = require('./routes/studentReportRoutes');
  app.use('/api/student-reports', studentReportRoutes);
  console.log("✅ studentReportRoutes loaded");
} catch (error) {
  console.error("❌ Error loading studentReportRoutes:", error.message);
}

try {
  console.log("Loading testReportRoutes...");
  const testReportRoutes = require('./routes/testReportRoutes');
  app.use('/api/test-reports', testReportRoutes);
  console.log("✅ testReportRoutes loaded");
} catch (error) {
  console.error("❌ Error loading testReportRoutes:", error.message);
}

// Start server with database initialization
async function startServer() {
  try {
    // Initialize database and models
    console.log("Initializing database...");
    await initializeDatabase();
    console.log("✅ Database initialized");

    const PORT = process.env.PORT || 5000;
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Debug server running on http://localhost:${PORT}`);
      console.log("✅ All routes registered and ready");
    });
  } catch (error) {
    console.error("❌ Server startup failed:", error);
    process.exit(1);
  }
}

startServer();