const express = require('express');
const cors = require('cors');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((o) => o.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => res.json({ status: 'ok', service: 'chronic-care-api' })); // health check for Render

app.use('/api/meta', require('./routes/metaRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/profile', require('./routes/profileRoutes'));
app.use('/api/measurements', require('./routes/measurementRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/programs', require('./routes/programRoutes'));
app.use('/api/notes', require('./routes/noteRoutes'));

app.use(notFound);
app.use(errorHandler); // must be the LAST middleware

module.exports = app;
