import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config({ path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env' });

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

pool.on('error', (err) => {

  console.error('Unexpected PostgreSQL pool error', err);
});
