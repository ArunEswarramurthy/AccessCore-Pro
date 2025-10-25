require('dotenv').config();
const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:8080', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Only passcode routes
const passcodeRoutes = require('./routes/passcodeRoutes');
app.use('/api/passcode', passcodeRoutes);

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Minimal server working' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Minimal server healthy' });
});

const PORT = 5002;
app.listen(PORT, () => {
  console.log(`🧪 Minimal server running on http://localhost:${PORT}`);
  console.log('Test passcode: http://localhost:5002/api/passcode/current');
});