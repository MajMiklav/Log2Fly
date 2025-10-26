const express = require('express');
const router = express.Router();
const Flight = require('../models/Flight');
const { authRequired } = require('../middleware/auth');
const axios = require('axios');

const STATS_URL = process.env.STATS_URL || 'https://stats-service-bgxa.onrender.com';

/**
 * GET /api/flights
 * Vrne samo lete prijavljenega userja.
 * Filtri: status, date (YYYY-MM-DD)
 */
router.get('/', authRequired, async (req, res) => {
  try {
    const filter = { userId: Number(req.user.id) };

    if (req.query.status) filter.status = req.query.status;

    if (req.query.date) {
      const d = new Date(req.query.date); // YYYY-MM-DD
      if (Number.isNaN(d.getTime())) {
        return res.status(400).json({ message: 'Invalid date format (use YYYY-MM-DD)' });
      }
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      filter.date = { $gte: start, $lt: end };
    }

    const flights = await Flight.find(filter).lean();
    res.json(flights);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET /api/flights/:id
 * Vrne en polet; dovoljen owner ali admin.
 */
router.get('/:id', authRequired, async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) return res.status(404).json({ message: 'Flight not found' });

    const isOwner = flight.userId === Number(req.user.id);
    if (!isOwner && !req.user.is_admin) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json(flight);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * POST /api/flights
 * Ustvari polet za prijavljenega userja.
 */
router.post('/', authRequired, async (req, res) => {
  try {
    const flight = new Flight({
      ...req.body,
      userId: Number(req.user.id),
    });
    await flight.save();

    // fire-and-forget statistika
    axios.post(`${STATS_URL}/event`, {
      type: 'flight_created',
      userId: req.user.id
    }).catch(err => console.error('Stats service unreachable:', err.message));

    res.status(201).json(flight);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * POST /api/flights/bulk
 * Vse dodeli prijavljenemu userju.
 */
router.post('/bulk', authRequired, async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ message: 'Expected an array of flights' });
    }
    const docs = req.body.map(f => ({ ...f, userId: Number(req.user.id) }));
    const flights = await Flight.insertMany(docs);
    res.status(201).json(flights);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * DELETE /api/flights/reset-status/:id
 */
router.delete('/reset-status/:id', authRequired, async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) return res.status(404).json({ message: 'Flight not found' });

    const isOwner = flight.userId === Number(req.user.id);
    if (!isOwner && !req.user.is_admin) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    flight.status = 'scheduled';
    await flight.save();
    res.json({ message: 'Flight status reset to scheduled', flight });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * PUT /api/flights/:id
 */
router.put('/:id', authRequired, async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) return res.status(404).json({ message: 'Flight not found' });

    const isOwner = flight.userId === Number(req.user.id);
    if (!isOwner && !req.user.is_admin) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    Object.assign(flight, req.body);
    await flight.save();
    res.json(flight);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * PUT /api/flights/:id/status
 */
router.put('/:id/status', authRequired, async (req, res) => {
  try {
    if (!req.body.status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const flight = await Flight.findById(req.params.id);
    if (!flight) return res.status(404).json({ message: 'Flight not found' });

    const isOwner = flight.userId === Number(req.user.id);
    if (!isOwner && !req.user.is_admin) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    flight.status = req.body.status;
    await flight.save();
    res.json(flight);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * DELETE /api/flights/:id
 */
router.delete('/:id', authRequired, async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) return res.status(404).json({ message: 'Flight not found' });

    const isOwner = flight.userId === Number(req.user.id);
    if (!isOwner && !req.user.is_admin) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await flight.deleteOne();
    res.json({ message: 'Flight deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
