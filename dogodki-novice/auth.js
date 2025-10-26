const axios = require('axios');

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://user-service:5000';

async function getUserFromToken(req) {
  const auth = req.headers.authorization || '';
  const [, token] = auth.split(' ');
  if (!token) {
    const err = new Error('Missing Bearer token'); err.status = 401; throw err;
  }

  try {
    const resp = await axios.get(`${USER_SERVICE_URL}/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return resp.data; // { id, email, name, is_admin ... }
  } catch (e) {
    const err = new Error('Invalid token or user-service unavailable');
    err.status = 401;
    throw err;
  }
}

async function requireAuth(req, _res, next) {
  try {
    req.user = await getUserFromToken(req);
    next();
  } catch (e) {
    next(e);
  }
}

async function requireAdmin(req, _res, next) {
  try {
    const user = await getUserFromToken(req);
    if (!user?.is_admin) {
      const err = new Error('Admin only'); err.status = 403; throw err;
    }
    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
}

module.exports = { requireAuth, requireAdmin };
