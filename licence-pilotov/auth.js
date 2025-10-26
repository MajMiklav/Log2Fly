// auth.js
const axios = require('axios');

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://user-service:5000';

async function ensureAuth(req, res, next) {
  try {
    const auth = req.headers.authorization; // "Bearer <token>"
    if (!auth) return res.status(401).json({ error: 'Missing Authorization header' });

    // delegiramo validacijo na user-service
    const resp = await axios.get(`${USER_SERVICE_URL}/me`, {
      headers: { Authorization: auth },
      timeout: 4000,
    });

    // pričakujemo objekt userja { id, email, name, is_admin }
    req.user = resp.data;
    next();
  } catch (err) {
    if (err.response?.status === 401) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.error('Auth error:', err.message);
    return res.status(503).json({ error: 'User service unavailable' });
  }
}

function ensureAdmin(req, res, next) {
  if (req.user?.is_admin) return next();
  return res.status(403).json({ error: 'Admin only' });
}

module.exports = { ensureAuth, ensureAdmin };
