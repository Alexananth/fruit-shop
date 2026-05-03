const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  const { from, to, limit = 100, offset = 0 } = req.query;
  let query = 'SELECT * FROM expenses';
  const params = [];

  if (from && to) {
    query += ' WHERE expense_date BETWEEN $1 AND $2';
    params.push(from, to);
  }

  query += ' ORDER BY expense_date DESC, created_at DESC';
  query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(limit, offset);

  try {
    const result = await pool.query(query, params);
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM expenses' + (from && to ? ' WHERE expense_date BETWEEN $1 AND $2' : ''),
      from && to ? [from, to] : []
    );
    res.json({ rows: result.rows, total: parseInt(countResult.rows[0].count) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { category, amount, description, expense_date } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO expenses (category, amount, description, expense_date) VALUES ($1, $2, $3, $4) RETURNING *',
      [category, amount, description || null, expense_date || new Date().toISOString().split('T')[0]]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { category, amount, description, expense_date } = req.body;
  try {
    const result = await pool.query(
      'UPDATE expenses SET category=$1, amount=$2, description=$3, expense_date=$4 WHERE id=$5 RETURNING *',
      [category, amount, description || null, expense_date, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM expenses WHERE id=$1', [req.params.id]);
    res.json({ message: 'Expense deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
