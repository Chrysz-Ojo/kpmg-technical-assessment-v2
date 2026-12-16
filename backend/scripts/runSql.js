#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config({ path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env' });

async function main() {
  const relativePath = process.argv[2];
  if (!relativePath) {
    console.error('Usage: node scripts/runSql.js <path-to-sql-file>');
    process.exit(1);
  }

  const filePath = path.resolve(process.cwd(), relativePath);
  const sql = fs.readFileSync(filePath, 'utf8');

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    console.log(`Running ${relativePath} against ${process.env.DATABASE_URL} ...`);
    await client.query(sql);
    console.log('Done.');
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Failed to run SQL script:', err.message);
  process.exit(1);
});
