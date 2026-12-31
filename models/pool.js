import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Automatically enable SSL in production or when connecting to cloud hosts like Neon
const isCloudOrProd =
  process.env.NODE_ENV === 'production' ||
  (process.env.DATABASE_URL && process.env.DATABASE_URL.includes('neon.tech'));

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isCloudOrProd ? { rejectUnauthorized: false } : false,
});

// Log unexpected idle client errors instead of silently crashing
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

// Quick helper to test the connection on startup
export async function testConnection() {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('PostgreSQL connected:', res.rows[0].now);
  } catch (err) {
    console.error('PostgreSQL connection failed:', err.message);
    process.exit(1);
  }
}