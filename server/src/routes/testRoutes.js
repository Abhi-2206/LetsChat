const express = require('express');
const router = express.Router();

// GET /api/health - Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'HabitMonitor Backend API is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

// GET /api/test - Basic test route
router.get('/test', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'HabitMonitor test route is active and functional!',
    project: 'HabitMonitor',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  });
});

module.exports = router;
