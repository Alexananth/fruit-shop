const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  const { from, to, limit = 100, offset = 0 } = req.query;
  let query = 'SELECT * FROM purchases';
  const params = [];

  if (from && to) {
    query += ' WHERE purchase_date BETWEEN $1 AND $2';
    params.push(from, to);
  } else if (from) {
    query += ' WHERE purchase_date >= $1';
    params.push(from);
  }

  query += ' ORDER BY purchase_date DESC, created_at DESC';
  query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(limit, offset);

  try {
    const result = await pool.query(query, params);
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM purchases' + (from && to ? ' WHERE purchase_date BETWEEN $1 AND $2' : ''),
      from && to ? [from, to] : []
    );
    res.json({ rows: result.rows, total: parseInt(countResult.rows[0].count) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { product_id, product_name, quantity, unit, cost_per_unit, supplier_name, notes, purchase_date } = req.body;
  const total_amount = parseFloat(quantity) * parseFloat(cost_per_unit);
  try {
    const result = await pool.query(
      `INSERT INTO purchases (product_id, product_name, quantity, unit, cost_per_unit, total_amount, supplier_name, notes, purchase_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [product_id || null, product_name, quantity, unit || 'kg', cost_per_unit, total_amount, supplier_name || null, notes || null, purchase_date || new Date().toISOString().split('T')[0]]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { product_id, product_name, quantity, unit, cost_per_unit, supplier_name, notes, purchase_date } = req.body;
  const total_amount = parseFloat(quantity) * parseFloat(cost_per_unit);
  try {
    const result = await pool.query(
      `UPDATE purchases SET product_id=$1, product_name=$2, quantity=$3, unit=$4, cost_per_unit=$5,
       total_amount=$6, supplier_name=$7, notes=$8, purchase_date=$9 WHERE id=$10 RETURNING *`,
      [product_id || null, product_name, quantity, unit, cost_per_unit, total_amount, supplier_name || null, notes || null, purchase_date, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM purchases WHERE id=$1', [req.params.id]);
    res.json({ message: 'Purchase deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
