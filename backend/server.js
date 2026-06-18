require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const clientRoutes = require('./routes/clients');
const dashboardRoutes = require('./routes/dashboard');
const reportRoutes = require('./routes/reports');

const initializeDatabase = require('./db/init');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend dev server
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));

app.use(express.json());

// Ensure uploads folder exists and serve statically
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Register API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Wildcard fallback
app.use((req, res) => {
  res.status(404).json({ message: 'API Route Not Found.' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error.' });
});

let serverInstance;

// Auto-initialize DB and start server
initializeDatabase()
  .then(() => {
    serverInstance = app.listen(PORT, () => {
      console.log(`========================================`);
      console.log(`Ak Bhuker Music Tracker API running!`);
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/health`);
      console.log(`========================================`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database. Server could not start:', err);
    process.exit(1);
  });

module.exports = {
  app,
  closeServer: () => {
    return new Promise((resolve) => {
      if (serverInstance) {
        serverInstance.close(() => resolve());
      } else {
        resolve();
      }
    });
  }
};
