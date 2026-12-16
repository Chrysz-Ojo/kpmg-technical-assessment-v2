import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config({ path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env' });

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

pool.on('error', (err) => {
  // Idle client errors (e.g. backend restart) should not crash the process.
  console.error('Unexpected PostgreSQL pool error', err);
});
