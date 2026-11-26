const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const paymentRoutes = require('./src/routes/paymentRoutes');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 4000;

// Application-level Middlewares (Module 8)
app.use(cors());
app.use(express.json()); // Built-in middleware for JSON body parsing
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files (Module 9: express.static)
app.use(express.static(path.join(__dirname, 'public')));

// Health Check / Root API route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    message: 'ASD Workshop 2 - Razorpay Integration Backend is running',
    timestamp: new Date().toISOString(),
  });
});

// REST API Routes (Module 9: Express Router)
app.use('/api/payment', paymentRoutes);

// Fallback 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found at ${req.originalUrl}`,
  });
});

// Global Error Handler Middleware
app.use(errorHandler);

// Start HTTP Server (Module 5)
app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`  ASD Workshop 2: Razorpay Backend Service     `);
  console.log(`  Server running on http://localhost:${PORT}   `);
  console.log(`  Test Checkout UI: http://localhost:${PORT}   `);
  console.log(`===============================================`);
});

module.exports = app;
