// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const flightsRouter = require('./routes/flights');

// ── Swagger (OpenAPI)
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/openapi'); // poskrbi, da imaš docs/openapi.js iz prejšnjega koraka

const app = express();

/* =========================
   CORS (več originov podprtih)
   ========================= */
const DEFAULT_FRONTEND = 'http://localhost:8080';
const RAW_ALLOWED = process.env.ALLOWED_ORIGINS || process.env.FRONTEND_ORIGIN || DEFAULT_FRONTEND;
// primer: ALLOWED_ORIGINS="http://localhost:8080,https://moja-domena.si"
const ALLOWED_ORIGINS = RAW_ALLOWED.split(',').map(s => s.trim()).filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;

  // po potrebi dovoli vse
  if (ALLOWED_ORIGINS.includes('*')) {
    res.header('Access-Control-Allow-Origin', '*');
  } else if (origin && ALLOWED_ORIGINS.includes(origin)) {
    // dinamično odobri točen origin iz seznama
    res.header('Access-Control-Allow-Origin', origin);
  }

  res.header('Vary', 'Origin');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  // če bi uporabljal cookies: res.header('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json());

/* =========================
   Health
   ========================= */
app.get('/', (_req, res) => {
  res.json({ message: 'Flights Service running' });
});

/* =========================
   Swagger UI & OpenAPI JSON
   ========================= */
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));

/* =========================
   API routes
   ========================= */
app.use('/api/flights', flightsRouter);

/* =========================
   404 & Error handler
   ========================= */
app.use((req, res, _next) => {
  res.status(404).json({ error: 'Not Found' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

/* =========================
   DB + Server start
   ========================= */
const PORT = process.env.PORT || 4001;
// v Dockerju uporabi ime kontejnerja: "mongo"
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://mongo:27017/flightsdb';

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Flights Service running on port ${PORT}`);
      console.log(`CORS allowed origins: ${ALLOWED_ORIGINS.join(', ')}`);
      console.log(`Swagger UI: http://localhost:${PORT}/docs`);
      console.log(`OpenAPI JSON: http://localhost:${PORT}/api-docs.json`);
    });
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
}

// globalni catch za promise-e
process.on('unhandledRejection', (reason) => {
  console.error('unhandledRejection:', reason);
});

startServer();
