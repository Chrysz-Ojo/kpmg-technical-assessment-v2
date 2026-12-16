#!/usr/bin/env node
// Runs every *.test.js file under tests/ with `node --test`, one file at a
// time. The integration tests truncate and reseed a *shared* test database
// between cases, so running test files concurrently (node --test's default
// when given a directory) would race; this Node version (18.x) also
// predates the --test-concurrency flag that could otherwise force that.
// Running one file per `node --test` invocation sidesteps both issues.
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
