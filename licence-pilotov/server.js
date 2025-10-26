// index.js
const express = require('express');
const License = require('./models/License');
require('dotenv').config();
require('./db');
const { ensureAuth, ensureAdmin } = require('./auth');
const cors = require('cors');   // 🔹 dodaj
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/openapi');

const app = express();
app.use(cors()); 

app.use(express.json());

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));

// Health
app.get('/', (_req, res) => res.json({ message: 'License service is running' }));

// Vse /api rute zaščitimo (ali posamezne, če želiš bolj fino)
app.use('/api', ensureAuth);

// GET: moje licence (ne-archived)
app.get('/api/licenses', async (req, res) => {
  try {
    const licenses = await License.find({ archived: false, userId: req.user.id });
    res.json(licenses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET: ena licenca (lastnik ali admin)
app.get('/api/licenses/:id', async (req, res) => {
  try {
    const license = await License.findById(req.params.id);
    if (!license) return res.status(404).json({ error: 'License not found' });

    if (!req.user.is_admin && license.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.json(license);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST: ustvari licenco za prijavljenega uporabnika
app.post('/api/licenses', async (req, res) => {
  try {
    const body = {
      ...req.body,
      userId: req.user.id,
      userEmail: req.user.email, // opcijsko
    };
    const license = new License(body);
    await license.save();
    res.status(201).json(license);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST: bulk insert (samo admin)
// če payload NE vsebuje userId, privzeto zapišemo trenutno prijavljenega
app.post('/api/licenses/bulk', ensureAdmin, async (req, res) => {
  try {
    const docs = (req.body || []).map(doc => ({
      ...doc,
      userId: doc.userId ?? req.user.id,
    }));
    await License.insertMany(docs);
    res.status(201).json({ message: 'Bulk insert successful' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT: posodobi (lastnik ali admin)
app.put('/api/licenses/:id', async (req, res) => {
  try {
    const existing = await License.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'License not found' });

    if (!req.user.is_admin && existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const license = await License.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(license);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT: posodobi tip licence (lastnik ali admin)
app.put('/api/licenses/:id/update-type', async (req, res) => {
  try {
    const { licenseType } = req.body;
    if (!licenseType) return res.status(400).json({ error: 'Missing licenseType in request body' });

    const existing = await License.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'License not found' });

    if (!req.user.is_admin && existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const license = await License.findByIdAndUpdate(
      req.params.id,
      { licenseType },
      { new: true }
    );
    res.json(license);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE: izbriši (lastnik ali admin)
app.delete('/api/licenses/:id', async (req, res) => {
  try {
    const existing = await License.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'License not found' });

    if (!req.user.is_admin && existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await License.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ARCHIVE: arhiviraj (lastnik ali admin)
app.delete('/api/licenses/archive/:id', async (req, res) => {
  try {
    const existing = await License.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'License not found' });

    if (!req.user.is_admin && existing.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await License.findByIdAndUpdate(req.params.id, { archived: true }, { new: true });
    res.json({ message: 'License archived' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 4007;
app.listen(PORT, () => console.log(`License service running on port ${PORT}`));
