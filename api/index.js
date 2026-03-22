import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import db from './database.js';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// --- Auth Routes ---

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });

  const id = crypto.randomUUID();
  try {
    const insertUser = db.prepare('INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)');
    insertUser.run(id, name, email, password); // Note: Should hash password in production
    
    // Create default budget
    db.prepare("INSERT INTO budgets (user_id, monthly, categories) VALUES (?, 5000, '{}')").run(id);

    res.json({ user: { id, name, email } });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(400).json({ error: 'Email already exists' });
    } else {
      console.error(error);
      res.status(500).json({ error: 'Server error' });
    }
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

  try {
    const user = db.prepare('SELECT id, name, email, password FROM users WHERE email = ?').get(email);
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    res.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- Middleware to check user auth (simplified via header for now) ---
const requireUserId = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  req.userId = userId;
  next();
};

// --- Transactions Routes ---

app.get('/api/transactions', requireUserId, (req, res) => {
  try {
    const transactions = db.prepare('SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC, created_at DESC').all(req.userId);
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/transactions', requireUserId, (req, res) => {
  const { type, category, amount, date, description } = req.body;
  const id = crypto.randomUUID();
  try {
    db.prepare('INSERT INTO transactions (id, user_id, type, category, amount, date, description) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(id, req.userId, type, category, amount, date, description);
    
    const newTransaction = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
    res.status(201).json(newTransaction);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/transactions/:id', requireUserId, (req, res) => {
  const { type, category, amount, date, description } = req.body;
  const { id } = req.params;
  try {
    db.prepare('UPDATE transactions SET type = ?, category = ?, amount = ?, date = ?, description = ? WHERE id = ? AND user_id = ?')
      .run(type, category, amount, date, description, id, req.userId);
    
    const updatedTransaction = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
    res.json(updatedTransaction);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/transactions/:id', requireUserId, (req, res) => {
  const { id } = req.params;
  try {
    const result = db.prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?').run(id, req.userId);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Budget Routes ---

app.get('/api/budget', requireUserId, (req, res) => {
  try {
    const budget = db.prepare('SELECT monthly, categories FROM budgets WHERE user_id = ?').get(req.userId);
    if (!budget) return res.status(404).json({ error: 'Not found' });
    
    res.json({
      monthly: budget.monthly,
      categories: JSON.parse(budget.categories)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/budget', requireUserId, (req, res) => {
  const { monthly, categories } = req.body;
  try {
    db.prepare('INSERT INTO budgets (user_id, monthly, categories) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET monthly = ?, categories = ?')
      .run(req.userId, monthly, JSON.stringify(categories || {}), monthly, JSON.stringify(categories || {}));
    
    res.json({ monthly, categories: categories || {} });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Scholarships Routes ---

app.get('/api/scholarships', requireUserId, (req, res) => {
  try {
    const scholarships = db.prepare('SELECT * FROM scholarships WHERE user_id = ? ORDER BY created_at DESC').all(req.userId);
    res.json(scholarships);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/scholarships', requireUserId, (req, res) => {
  const { name, amount, status } = req.body;
  const id = crypto.randomUUID();
  try {
    db.prepare('INSERT INTO scholarships (id, user_id, name, amount, status) VALUES (?, ?, ?, ?, ?)')
      .run(id, req.userId, name, amount, status || 'pending');
    
    const newScholarship = db.prepare('SELECT * FROM scholarships WHERE id = ?').get(id);
    res.status(201).json(newScholarship);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/scholarships/:id', requireUserId, (req, res) => {
  const { name, amount, status } = req.body;
  const { id } = req.params;
  try {
    db.prepare('UPDATE scholarships SET name = ?, amount = ?, status = ? WHERE id = ? AND user_id = ?')
      .run(name, amount, status, id, req.userId);
    
    const updated = db.prepare('SELECT * FROM scholarships WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/scholarships/:id', requireUserId, (req, res) => {
  const { id } = req.params;
  try {
    const result = db.prepare('DELETE FROM scholarships WHERE id = ? AND user_id = ?').run(id, req.userId);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- Reminders Routes ---

app.get('/api/reminders', requireUserId, (req, res) => {
  try {
    const reminders = db.prepare('SELECT * FROM reminders WHERE user_id = ? ORDER BY dueDate ASC').all(req.userId);
    res.json(reminders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reminders', requireUserId, (req, res) => {
  const { title, dueDate, type } = req.body;
  const id = crypto.randomUUID();
  try {
    db.prepare('INSERT INTO reminders (id, user_id, title, dueDate, type) VALUES (?, ?, ?, ?, ?)')
      .run(id, req.userId, title, dueDate, type);
    
    const newReminder = db.prepare('SELECT * FROM reminders WHERE id = ?').get(id);
    res.status(201).json(newReminder);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/reminders/:id', requireUserId, (req, res) => {
  const { id } = req.params;
  try {
    const result = db.prepare('DELETE FROM reminders WHERE id = ? AND user_id = ?').run(id, req.userId);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(port, '0.0.0.0', () => {
    console.log(`Backend server running on http://127.0.0.1:${port}`);
  });
}

export default app;
