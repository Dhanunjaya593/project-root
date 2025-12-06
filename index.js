// index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('express').json;
const db = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser());

// helper: promise wrapper
const runQuery = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
});

app.get('/api/products', async (req, res) => {
  try {
    const { search = '', category, page = 1, limit = 8 } = req.query;
    const offset = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);

    const whereParts = [];
    const params = [];

    if (search) {
      whereParts.push('(name LIKE ? OR short_desc LIKE ? OR long_desc LIKE ?)');
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    if (category) {
      whereParts.push('category = ?');
      params.push(category);
    }

    const where = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
    const totalObj = await runQuery(`SELECT COUNT(*) as count FROM products ${where}`, params);
    const total = totalObj[0].count;

    const rows = await runQuery(
      `SELECT * FROM products ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    res.json({ products: rows, meta: { total, page: parseInt(page), limit: parseInt(limit) }});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/products/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    if (!row) return res.status(404).json({ error: 'Product not found' });
    res.json({ product: row });
  });
});

app.post('/api/enquiries', (req, res) => {
  const { product_id, name, email, phone = '', message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'name, email and message are required' });

  const insert = `INSERT INTO enquiries (product_id, name, email, phone, message) VALUES (?, ?, ?, ?, ?)`;
  db.run(insert, [product_id || null, name, email, phone, message], function(err) {
    if (err) return res.status(500).json({ error: 'DB insert error' });
    res.status(201).json({ success: true, enquiryId: this.lastID });
  });
});

// admin fetch enquiries
app.get('/api/enquiries', (req, res) => {
  db.all('SELECT * FROM enquiries ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ enquiries: rows });
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
