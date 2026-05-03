const express = require('express');
const router = express.Router();
const pool = require('../db');

// Summary stats for a given period
router.get('/summary', async (req, res) => {
  const { period = 'today' } = req.query;

  let dateFilter;
  if (period === 'today') {
    dateFilter = "CURRENT_DATE";
  } else if (period === 'month') {
    dateFilter = "DATE_TRUNC('month', CURRENT_DATE)";
  } else if (period === 'year') {
    dateFilter = "DATE_TRUNC('year', CURRENT_DATE)";
  } else {
    dateFilter = "CURRENT_DATE";
  }

  const salesDateCol = period === 'today' ? 'sale_date = CURRENT_DATE' : `sale_date >= ${dateFilter}`;
  const purchaseDateCol = period === 'today' ? 'purchase_date = CURRENT_DATE' : `purchase_date >= ${dateFilter}`;
  const incomeDateCol = period === 'today' ? 'income_date = CURRENT_DATE' : `income_date >= ${dateFilter}`;
  const expenseDateCol = period === 'today' ? 'expense_date = CURRENT_DATE' : `expense_date >= ${dateFilter}`;

  try {
    const [sales, purchases, income, expenses, salesCount, purchasesCount] = await Promise.all([
      pool.query(`SELECT COALESCE(SUM(total_amount), 0) as total FROM sales WHERE ${salesDateCol}`),
      pool.query(`SELECT COALESCE(SUM(total_amount), 0) as total FROM purchases WHERE ${purchaseDateCol}`),
      pool.query(`SELECT COALESCE(SUM(amount), 0) as total FROM income WHERE ${incomeDateCol}`),
      pool.query(`SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE ${expenseDateCol}`),
      pool.query(`SELECT COUNT(*) FROM sales WHERE ${salesDateCol}`),
      pool.query(`SELECT COUNT(*) FROM purchases WHERE ${purchaseDateCol}`),
    ]);

    const totalSales = parseFloat(sales.rows[0].total);
    const totalPurchases = parseFloat(purchases.rows[0].total);
    const totalIncome = parseFloat(income.rows[0].total);
    const totalExpenses = parseFloat(expenses.rows[0].total);

    res.json({
      sales: totalSales,
      purchases: totalPurchases,
      income: totalIncome,
      expenses: totalExpenses,
      net_profit: (totalSales + totalIncome) - (totalPurchases + totalExpenses),
      sales_count: parseInt(salesCount.rows[0].count),
      purchases_count: parseInt(purchasesCount.rows[0].count),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Daily sales chart - last 30 days
router.get('/daily-sales', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        TO_CHAR(d.date, 'DD Mon') as label,
        d.date::text as date,
        COALESCE(s.total, 0) as sales,
        COALESCE(p.total, 0) as purchases,
        COALESCE(e.total, 0) as expenses
      FROM (
        SELECT generate_series(
          CURRENT_DATE - INTERVAL '29 days',
          CURRENT_DATE,
          '1 day'::interval
        )::date AS date
      ) d
      LEFT JOIN (
        SELECT sale_date, SUM(total_amount) as total FROM sales GROUP BY sale_date
      ) s ON s.sale_date = d.date
      LEFT JOIN (
        SELECT purchase_date, SUM(total_amount) as total FROM purchases GROUP BY purchase_date
      ) p ON p.purchase_date = d.date
      LEFT JOIN (
        SELECT expense_date, SUM(amount) as total FROM expenses GROUP BY expense_date
      ) e ON e.expense_date = d.date
      ORDER BY d.date ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Monthly chart - current year
router.get('/monthly', async (req, res) => {
  const year = req.query.year || new Date().getFullYear();
  try {
    const result = await pool.query(`
      SELECT
        TO_CHAR(m.month, 'Mon') as label,
        m.month::text as month,
        COALESCE(s.total, 0) as sales,
        COALESCE(p.total, 0) as purchases,
        COALESCE(i.total, 0) as income,
        COALESCE(e.total, 0) as expenses
      FROM (
        SELECT generate_series(
          DATE '$1-01-01',
          DATE '$1-12-01',
          '1 month'::interval
        )::date AS month
      ) m
      LEFT JOIN (
        SELECT DATE_TRUNC('month', sale_date)::date as month, SUM(total_amount) as total
        FROM sales WHERE EXTRACT(YEAR FROM sale_date) = $1 GROUP BY 1
      ) s ON s.month = m.month
      LEFT JOIN (
        SELECT DATE_TRUNC('month', purchase_date)::date as month, SUM(total_amount) as total
        FROM purchases WHERE EXTRACT(YEAR FROM purchase_date) = $1 GROUP BY 1
      ) p ON p.month = m.month
      LEFT JOIN (
        SELECT DATE_TRUNC('month', income_date)::date as month, SUM(amount) as total
        FROM income WHERE EXTRACT(YEAR FROM income_date) = $1 GROUP BY 1
      ) i ON i.month = m.month
      LEFT JOIN (
        SELECT DATE_TRUNC('month', expense_date)::date as month, SUM(amount) as total
        FROM expenses WHERE EXTRACT(YEAR FROM expense_date) = $1 GROUP BY 1
      ) e ON e.month = m.month
      ORDER BY m.month ASC
    `, [year]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Top selling products - current month
router.get('/top-products', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT product_name, SUM(total_amount) as revenue, SUM(quantity) as qty
      FROM sales
      WHERE sale_date >= DATE_TRUNC('month', CURRENT_DATE)
      GROUP BY product_name
      ORDER BY revenue DESC
      LIMIT 8
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Expense breakdown by category - current month
router.get('/expense-categories', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT category, SUM(amount) as total
      FROM expenses
      WHERE expense_date >= DATE_TRUNC('month', CURRENT_DATE)
      GROUP BY category
      ORDER BY total DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Yearly summary - last 5 years
router.get('/yearly', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        y.year,
        COALESCE(s.total, 0) as sales,
        COALESCE(p.total, 0) as purchases,
        COALESCE(i.total, 0) as income,
        COALESCE(e.total, 0) as expenses
      FROM (
        SELECT generate_series(
          EXTRACT(YEAR FROM CURRENT_DATE)::int - 4,
          EXTRACT(YEAR FROM CURRENT_DATE)::int,
          1
        ) AS year
      ) y
      LEFT JOIN (
        SELECT EXTRACT(YEAR FROM sale_date)::int as year, SUM(total_amount) as total FROM sales GROUP BY 1
      ) s ON s.year = y.year
      LEFT JOIN (
        SELECT EXTRACT(YEAR FROM purchase_date)::int as year, SUM(total_amount) as total FROM purchases GROUP BY 1
      ) p ON p.year = y.year
      LEFT JOIN (
        SELECT EXTRACT(YEAR FROM income_date)::int as year, SUM(amount) as total FROM income GROUP BY 1
      ) i ON i.year = y.year
      LEFT JOIN (
        SELECT EXTRACT(YEAR FROM expense_date)::int as year, SUM(amount) as total FROM expenses GROUP BY 1
      ) e ON e.year = y.year
      ORDER BY y.year ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
