import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../../src/server.js';
import { resetDatabase, createUser, pool } from '../helpers/fixtures.js';

test('POST /api/auth/login', async (t) => {
  t.beforeEach(async () => {
    await resetDatabase();
    await createUser({ fullName: 'Ada Lovelace', email: 'ada@example.com', password: 'correct-horse' });
  });

  t.after(async () => {
    await pool.end();
  });

  await t.test('returns a token and the user profile for valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ada@example.com', password: 'correct-horse' });

    assert.equal(res.status, 200);
    assert.equal(typeof res.body.token, 'string');
    assert.equal(res.body.user.email, 'ada@example.com');
    assert.equal(res.body.user.fullName, 'Ada Lovelace');
    assert.equal(res.body.user.passwordHash, undefined);
  
  });

  await t.test('rejects an incorrect password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ada@example.com', password: 'wrong-password' });

    assert.equal(res.status, 401);
    assert.ok(res.body.error);
  });

  await t.test('rejects an unknown email with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'whatever' });

    assert.equal(res.status, 401);
  });

  await t.test('rejects a request missing the password field with 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'ada@example.com' });

    assert.equal(res.status, 400);
    assert.ok(res.body.error);
  });
});
