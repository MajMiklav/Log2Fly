// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');

// Swagger
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/openapi'); // pripravi docs/openapi.js kot prej

const app = express();

/* =========================
   CORS (več originov podprtih)
   ========================= */
const DEFAULT_FRONTEND = 'http://localhost:8080';
const RAW_ALLOWED = process.env.ALLOWED_ORIGINS || process.env.FRONTEND_ORIGIN || DEFAULT_FRONTEND;
const ALLOWED_ORIGINS = RAW_ALLOWED.split(',').map(s => s.trim()).filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes('*')) {
    res.header('Access-Control-Allow-Origin', '*');
  } else if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  res.header('Vary', 'Origin');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json());

/* =========================
   Mongo povezava
   ========================= */
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/aeroklub';
mongoose.set('strictQuery', false);
(async function connectMongo() {
  console.log('Connecting to Mongo:', MONGO_URI);
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ Mongo connection error:', err.message);
  }
})();

/* =========================
   Health
   ========================= */
app.get('/', (_req, res) => res.json({ message: 'Dogodki & Novice service running' }));

/* =========================
   Swagger UI & OpenAPI JSON
   ========================= */
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));

/* =========================
   Models
   ========================= */
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  date: { type: Date, required: true },
  location: String,
  weatherForecast: String,
  airportId: { type: Number },
  createdBy: { type: Number },
}, { timestamps: true });
const Event = mongoose.model('Event', eventSchema);

const newsSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  publishedAt: { type: Date, default: Date.now },
  airportId: { type: Number },
  createdBy: { type: Number },
}, { timestamps: true });
const News = mongoose.model('News', newsSchema);

/* =========================
   Auth helperji
   ========================= */
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://user-service:5000';

async function getCurrentUser(req) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    const err = new Error('Missing Bearer token');
    err.status = 401;
    throw err;
  }
  const token = auth.split(' ')[1];
  try {
    const resp = await axios.get(`${USER_SERVICE_URL}/me`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 5000,
    });
    return resp.data;
  } catch {
    const err = new Error('User service unavailable or token invalid');
    err.status = 401;
    throw err;
  }
}

async function adminOnly(req, res, next) {
  try {
    const user = await getCurrentUser(req);
    if (!user?.is_admin) return res.status(403).json({ error: 'Admin only' });
    req.user = user;
    next();
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
}

async function authRequired(req, res, next) {
  try {
    const user = await getCurrentUser(req);
    req.user = user;
    next();
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
}

/* =========================
   EVENTS API
   ========================= */
app.get('/api/events', async (_req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/events', adminOnly, async (req, res) => {
  try {
    const payload = { ...req.body, createdBy: req.user.id };
    const event = new Event(payload);
    const newEvent = await event.save();
    res.status(201).json(newEvent);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.put('/api/events/:id', adminOnly, async (req, res) => {
  try {
    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Dogodek ni najden' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete('/api/events/:id', adminOnly, async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Dogodek ni najden' });
    res.json({ message: 'Dogodek izbrisan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   NEWS API
   ========================= */
app.get('/api/news', async (_req, res) => {
  try {
    const news = await News.find().sort({ publishedAt: -1 });
    res.json(news);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/news', adminOnly, async (req, res) => {
  try {
    const payload = { ...req.body, createdBy: req.user.id };
    const newsItem = new News(payload);
    const newNews = await newsItem.save();
    res.status(201).json(newNews);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.put('/api/news/:id', adminOnly, async (req, res) => {
  try {
    const updated = await News.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Novica ni najdena' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete('/api/news/:id', adminOnly, async (req, res) => {
  try {
    const deleted = await News.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Novica ni najdena' });
    res.json({ message: 'Novica izbrisana' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   404 & Error handler
   ========================= */
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

/* =========================
   Start
   ========================= */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Dogodki & Novice running on port ${PORT}`);
  console.log(`Swagger UI: http://localhost:${PORT}/docs`);
  console.log(`OpenAPI JSON: http://localhost:${PORT}/api-docs.json`);
});
