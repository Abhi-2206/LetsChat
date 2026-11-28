const express = require('express');
const cors = require('cors');
const testRoutes = require('./routes/testRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    project: 'HabitMonitor API',
    message: 'Welcome to the HabitMonitor Backend Service',
    status: 'online',
    routes: {
      health: '/api/health',
      test: '/api/test',
    },
  });
});

// API Routes
app.use('/api', testRoutes);

module.exports = app;
