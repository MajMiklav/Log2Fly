import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { knex } from './db.js';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
const swaggerDocument = YAML.load('./docs/openapi.yaml');
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Middleware za preverjanje JWT
function ensureAuth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// 📌 POST 1 - Registracija
app.post('/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  const hash = await bcrypt.hash(password, 12);
  try {
    const [id] = await knex('users')
      .insert({ email, password_hash: hash, name })
      .returning('id');
    res.status(201).json({ id });
  } catch {
    res.status(400).json({ error: 'Email already in use' });
  }
});

// 📌 POST 2 - Login
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await knex('users').where({ email }).first();
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// 📌 GET 1 - Trenutni uporabnik
app.get('/me', ensureAuth, async (req, res) => {
  const user = await knex('users').where({ id: req.user.sub }).first();
  res.json(user);
});

// 📌 GET 2 - Seznam vseh uporabnikov (admin)
app.get('/users', ensureAuth, async (req, res) => {
  const users = await knex('users').select('id', 'email', 'name', 'is_admin');
  res.json(users);
});

// 📌 PUT 1 - Posodobitev profila
app.put('/me', ensureAuth, async (req, res) => {
  const { name } = req.body;
  await knex('users').where({ id: req.user.sub }).update({ name });
  res.json({ success: true });
});

// 📌 PUT 2 - Sprememba gesla
app.put('/me/password', ensureAuth, async (req, res) => {
  const { password } = req.body;
  const hash = await bcrypt.hash(password, 12);
  await knex('users').where({ id: req.user.sub }).update({ password_hash: hash });
  res.json({ success: true });
});

// 📌 DELETE 1 - Brisanje lastnega računa
app.delete('/me', ensureAuth, async (req, res) => {
  await knex('users').where({ id: req.user.sub }).del();
  res.json({ success: true });
});

// 📌 DELETE 2 - Brisanje uporabnika po ID (admin)
app.delete('/users/:id', ensureAuth, async (req, res) => {
  await knex('users').where({ id: req.params.id }).del();
  res.json({ success: true });
});

// Promote na admin (začasno orodje)
// Kličeš ga z tokenom *že admina* ali ga pustiš odprtega le za lokalni razvoj.
app.put('/users/:id/admin', ensureAuth, async (req, res) => {
  // POZOR: v produkciji dodaj ensureAdmin!
  const id = Number(req.params.id);
  await knex('users').where({ id }).update({ is_admin: true });
  res.json({ success: true });
});

// Health check
app.get('/', (_req, res) => {
  res.send('User service is running!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`User service running on port ${PORT}`));
