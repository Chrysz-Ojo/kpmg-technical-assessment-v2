#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const testsDir = path.resolve(__dirname, '..', 'tests');

function collectTestFiles(dir) {
  const entries = readdirSync(dir).sort();
  let files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      files = files.concat(collectTestFiles(full));
    } else if (entry.endsWith('.test.js')) {
      files.push(full);
    }
  }
  return files;
}

const files = collectTestFiles(testsDir);
let failed = false;

for (const file of files) {
  console.log(`\n--- ${path.relative(process.cwd(), file)} ---`);
  const result = spawnSync(process.execPath, ['--test', file], { stdio: 'inherit' });
  if (result.status !== 0) failed = true;
}

process.exit(failed ? 1 : 0);
