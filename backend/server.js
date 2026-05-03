const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const pool = require('./db');
const app = express();

app.use(cors());
app.use(express.json());

// Test connection + init tables
async function initDB() {
  // Brief wait so ensureDatabase() in db.js can finish first
  await new Promise(r => setTimeout(r, 500));

  try {
    await pool.query('SELECT 1');
    console.log('✅ Database connected');
  } catch (err) {
    console.error('\n❌ Cannot connect to database!');
    console.error('   Error:', err.message);
    console.error('\n👉 Fix: Open backend\\.env and check DATABASE_URL');
    console.error('   For local PostgreSQL:');
    console.error('   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/fruitshop\n');
    process.exit(1);
  }

  const fs = require('fs');
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  try {
    await pool.query(schema);
    console.log('✅ Tables ready');
  } catch (err) {
    console.error('Schema error:', err.message);
  }
}

initDB();

// Routes
app.use('/api/products',  require('./routes/products'));
app.use('/api/sales',     require('./routes/sales'));
app.use('/api/purchases', require('./routes/purchases'));
app.use('/api/income',    require('./routes/income'));
app.use('/api/expenses',  require('./routes/expenses'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Production: serve built frontend
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) =>
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'))
  );
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`\n🍎  Fruit Shop → http://localhost:${PORT}\n`));
