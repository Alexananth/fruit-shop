const { Pool } = require('pg');
require('dotenv').config();

const DATABASE_URL = process.env.DATABASE_URL;

// Extract database name from the URL
function getDBName(url) {
  try {
    return url.split('/').pop().split('?')[0];
  } catch {
    return 'fruitshop';
  }
}

// Build admin URL (connects to default 'postgres' db to create our db)
function getAdminURL(url) {
  const dbName = getDBName(url);
  return url.replace(new RegExp('/' + dbName + '(\\?.*)?$'), '/postgres');
}

async function ensureDatabase() {
  const isCloud = DATABASE_URL.includes('neon.tech') || DATABASE_URL.includes('supabase') || DATABASE_URL.includes('render.com');
  if (isCloud) return; // cloud DBs always exist, skip

  const dbName = getDBName(DATABASE_URL);
  const adminURL = getAdminURL(DATABASE_URL);

  const adminPool = new Pool({ connectionString: adminURL, ssl: false });
  try {
    await adminPool.query(`CREATE DATABASE "${dbName}"`);
    console.log(`✅ Created database: ${dbName}`);
  } catch (err) {
    if (err.message.includes('already exists')) {
      // fine — already there
    } else {
      console.warn('⚠️  Could not auto-create database:', err.message);
    }
  } finally {
    await adminPool.end();
  }
}

// Main pool used by all routes
const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL && (DATABASE_URL.includes('neon.tech') || DATABASE_URL.includes('sslmode=require'))
    ? { rejectUnauthorized: false }
    : false,
});

// Run DB setup once at startup
ensureDatabase().catch(() => {});

module.exports = pool;
