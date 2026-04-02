import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import db, { initDb } from './database.js';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// Initialize DB tables lazily on first request
let dbInitialized = false;
async function ensureDb() {
  if (!dbInitialized) {
    await initDb();
    dbInitialized = true;
  }
}

// --- Auth Routes ---

app.post('/api/auth/signup', async (req, res) => {
  await ensureDb();
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });

  const id = crypto.randomUUID();
  try {
    await db.execute({
      sql: 'INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)',
      args: [id, name, email, password],
    });
    await db.execute({
      sql: "INSERT INTO budgets (user_id, monthly, categories) VALUES (?, 5000, '{}')",
      args: [id],
    });
    res.json({ user: { id, name, email } });
  } catch (error) {
    if (error.message?.includes('UNIQUE constraint failed')) {
      res.status(400).json({ error: 'Email already exists' });
    } else {
      console.error(error);
      res.status(500).json({ error: 'Server error' });
    }
  }
});

app.post('/api/auth/login', async (req, res) => {
  await ensureDb();
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

  try {
    const result = await db.execute({
      sql: 'SELECT id, name, email, password FROM users WHERE email = ?',
      args: [email],
    });
    const user = result.rows[0];
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- Middleware ---
const requireUserId = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  req.userId = userId;
  next();
};

// --- Transactions Routes ---

app.get('/api/transactions', requireUserId, async (req, res) => {
  try {
    const result = await db.execute({
      sql: 'SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC, created_at DESC',
      args: [req.userId],
    });
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/transactions', requireUserId, async (req, res) => {
  const { type, category, amount, date, description } = req.body;
  const id = crypto.randomUUID();
  try {
    await db.execute({
      sql: 'INSERT INTO transactions (id, user_id, type, category, amount, date, description) VALUES (?, ?, ?, ?, ?, ?, ?)',
      args: [id, req.userId, type, category, amount, date, description],
    });
    const newResult = await db.execute({
      sql: 'SELECT * FROM transactions WHERE id = ?',
      args: [id],
    });
    res.status(201).json(newResult.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/transactions/:id', requireUserId, async (req, res) => {
  const { type, category, amount, date, description } = req.body;
  const { id } = req.params;
  try {
    await db.execute({
      sql: 'UPDATE transactions SET type = ?, category = ?, amount = ?, date = ?, description = ? WHERE id = ? AND user_id = ?',
      args: [type, category, amount, date, description, id, req.userId],
    });
    const updated = await db.execute({
      sql: 'SELECT * FROM transactions WHERE id = ?',
      args: [id],
    });
    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/transactions/:id', requireUserId, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.execute({
      sql: 'DELETE FROM transactions WHERE id = ? AND user_id = ?',
      args: [id, req.userId],
    });
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Budget Routes ---

app.get('/api/budget', requireUserId, async (req, res) => {
  try {
    const result = await db.execute({
      sql: 'SELECT monthly, categories FROM budgets WHERE user_id = ?',
      args: [req.userId],
    });
    const budget = result.rows[0];
    if (!budget) return res.status(404).json({ error: 'Not found' });
    res.json({
      monthly: budget.monthly,
      categories: JSON.parse(budget.categories),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/budget', requireUserId, async (req, res) => {
  const { monthly, categories } = req.body;
  try {
    await db.execute({
      sql: 'INSERT INTO budgets (user_id, monthly, categories) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET monthly = excluded.monthly, categories = excluded.categories',
      args: [req.userId, monthly, JSON.stringify(categories || {})],
    });
    res.json({ monthly, categories: categories || {} });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Scholarships Routes ---

app.get('/api/scholarships', requireUserId, async (req, res) => {
  try {
    const result = await db.execute({
      sql: 'SELECT * FROM scholarships WHERE user_id = ? ORDER BY created_at DESC',
      args: [req.userId],
    });
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/scholarships', requireUserId, async (req, res) => {
  const { name, amount, status } = req.body;
  const id = crypto.randomUUID();
  try {
    await db.execute({
      sql: 'INSERT INTO scholarships (id, user_id, name, amount, status) VALUES (?, ?, ?, ?, ?)',
      args: [id, req.userId, name, amount, status || 'pending'],
    });
    const newResult = await db.execute({
      sql: 'SELECT * FROM scholarships WHERE id = ?',
      args: [id],
    });
    res.status(201).json(newResult.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/scholarships/:id', requireUserId, async (req, res) => {
  const { name, amount, status } = req.body;
  const { id } = req.params;
  try {
    await db.execute({
      sql: 'UPDATE scholarships SET name = ?, amount = ?, status = ? WHERE id = ? AND user_id = ?',
      args: [name, amount, status, id, req.userId],
    });
    const updated = await db.execute({
      sql: 'SELECT * FROM scholarships WHERE id = ?',
      args: [id],
    });
    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/scholarships/:id', requireUserId, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.execute({
      sql: 'DELETE FROM scholarships WHERE id = ? AND user_id = ?',
      args: [id, req.userId],
    });
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Reminders Routes ---

app.get('/api/reminders', requireUserId, async (req, res) => {
  try {
    const result = await db.execute({
      sql: 'SELECT * FROM reminders WHERE user_id = ? ORDER BY dueDate ASC',
      args: [req.userId],
    });
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reminders', requireUserId, async (req, res) => {
  const { title, dueDate, type } = req.body;
  const id = crypto.randomUUID();
  try {
    await db.execute({
      sql: 'INSERT INTO reminders (id, user_id, title, dueDate, type) VALUES (?, ?, ?, ?, ?)',
      args: [id, req.userId, title, dueDate, type],
    });
    const newResult = await db.execute({
      sql: 'SELECT * FROM reminders WHERE id = ?',
      args: [id],
    });
    res.status(201).json(newResult.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/reminders/:id', requireUserId, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.execute({
      sql: 'DELETE FROM reminders WHERE id = ? AND user_id = ?',
      args: [id, req.userId],
    });
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Local dev server
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(port, '0.0.0.0', () => {
    console.log(`Backend server running on http://127.0.0.1:${port}`);
  });
}

export default app;
