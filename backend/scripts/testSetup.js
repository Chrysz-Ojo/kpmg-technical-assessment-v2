#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env.test') });

async function main() {
  const testUrl = new URL(process.env.DATABASE_URL);
  const targetDb = testUrl.pathname.replace(/^\//, '');

  const adminUrl = new URL(testUrl);
  adminUrl.pathname = '/postgres';

  const adminClient = new pg.Client({ connectionString: adminUrl.toString() });
  await adminClient.connect();
  try {
    const { rows } = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [targetDb]);
    if (rows.length === 0) {
      await adminClient.query(`CREATE DATABASE "${targetDb}"`);
    }
  } finally {
    await adminClient.end();
  }

  const schemaSql = fs.readFileSync(path.resolve(__dirname, '..', '..', 'sql', '01_schema.sql'), 'utf8');
  const testClient = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await testClient.connect();
  try {
    await testClient.query(schemaSql);
  } finally {
    await testClient.end();
  }

  console.log(`Test database "${targetDb}" is ready.`);
}

main().catch((err) => {
  console.error('Failed to prepare the test database:', err);
  process.exit(1);
});
