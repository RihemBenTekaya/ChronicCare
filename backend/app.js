const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const metaRoutes = require('./routes/metaRoutes');
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const measurementRoutes = require('./routes/measurementRoutes');
const patientRoutes = require('./routes/patientRoutes');
const programRoutes = require('./routes/programRoutes');
const noteRoutes = require('./routes/noteRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
app.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : false);

// CORS: Dynamic origin configuration for production
const allowedOrigins = new Set((process.env.CORS_ORIGINS || process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean));

if (process.env.NODE_ENV !== 'production') {
  allowedOrigins.add('http://localhost:5173');
  allowedOrigins.add('http://127.0.0.1:5173');
}

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.has(origin)) return cb(null, true);
      cb(new Error('CORS policy: Origin not allowed'));
    }
  })
);

app.use(express.json({ limit: '100kb' }));

// Health check endpoint (used by Render deployment probe)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'chronic-care-api',
    database: process.env.MONGO_URI
      ? mongoose.connection.readyState === 1
        ? 'connected'
        : 'connecting'
      : 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// Root health check for Render
app.get('/', (req, res) => res.json({ status: 'ok', service: 'chronic-care-api' }));

// API Routes
app.use('/api/meta', metaRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/programs', programRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/ai', aiRoutes);

app.use(notFound);
app.use(errorHandler); // must be the LAST middleware

module.exports = app;
