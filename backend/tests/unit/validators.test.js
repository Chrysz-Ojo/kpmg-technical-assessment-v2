import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTaskInput, parsePagination } from '../../src/utils/validators.js';

test('validateTaskInput requires a non-empty title on full validation', () => {
  assert.ok(validateTaskInput({}).includes('Title is required and must be a non-empty string.'));
  assert.ok(validateTaskInput({ title: '   ' }).includes('Title is required and must be a non-empty string.'));
});

test('validateTaskInput accepts a valid full task payload', () => {
  assert.deepEqual(validateTaskInput({ title: 'Ship it', status: 'pending', priority: 'medium' }), []);
});

test('validateTaskInput rejects an invalid status value', () => {
  const errors = validateTaskInput({ title: 'X', status: 'nope' });
  assert.ok(errors.some((e) => e.includes('Status must be one of')));
});

test('validateTaskInput in partial mode does not require title when omitted', () => {
  assert.deepEqual(validateTaskInput({ priority: 'high' }, { partial: true }), []);
});

test('parsePagination defaults to page 1, limit 10', () => {
  assert.deepEqual(parsePagination({}), { page: 1, limit: 10, errors: [] });
});

test('parsePagination caps limit at 100', () => {
  assert.deepEqual(parsePagination({ limit: '500' }), { page: 1, limit: 100, errors: [] });
});

test('parsePagination reports an error for a non-numeric page', () => {
  const result = parsePagination({ page: 'abc' });
  assert.ok(result.errors.length > 0);
});
