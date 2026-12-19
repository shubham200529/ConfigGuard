
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');

const healthRoutes = require('./routes/healthRoutes');
const configRoutes = require('./routes/configRoutes');
const scanRoutes = require('./routes/scanRoutes');
const vulnerabilityRoutes = require('./routes/vulnerabilityRoutes');
const uploadScanRoutes = require('./routes/uploadScanRoutes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api/health', healthRoutes);
app.use('/api/configurations', configRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/vulnerabilities', vulnerabilityRoutes);

// New real .env scanning endpoint
app.use('/api/env-scan', uploadScanRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to ConfigGuard API',
    version: '1.0.0',
    status: 'Running'
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.'
  });
});

app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);

  res.status(500).json({
    success: false,
    message: 'Internal server error.'
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log('CONFIGGUARD SERVER');
      console.log(`Server running on port ${PORT}`);
      console.log(`API: http://localhost:${PORT}`);
      console.log('Database: Connected');
      console.log('Status: Operational');
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
