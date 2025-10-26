const axios = require('axios');
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://user-service:5000';

async function authRequired(req, res, next) {
  const auth = req.header('Authorization');
  if (!auth) return res.status(401).json({ error: 'No token provided' });

  try {
    const { data: user } = await axios.get(`${USER_SERVICE_URL}/me`, {
      headers: { Authorization: auth },
      timeout: 4000,          // da se ne visi
    });

    if (!user?.id) return res.status(401).json({ error: 'Invalid token' });

    req.user = { id: user.id, is_admin: !!user.is_admin };
    next();
  } catch (err) {
    console.error('authRequired error ->', err.code || err.message);
    if (err.response?.status === 401) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    return res.status(503).json({ error: 'User service unavailable' });
  }
}

module.exports = { authRequired };
