import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../../src/server.js';
import { resetDatabase, createUser, createTask, tokenFor, pool } from '../helpers/fixtures.js';

let userA;
let userB;
let tokenA;
let tokenB;

async function seedUsers() {
  await resetDatabase();
  userA = await createUser({ fullName: 'Alice Owner', email: 'alice@example.com', password: 'password1' });
  userB = await createUser({ fullName: 'Bob Other', email: 'bob@example.com', password: 'password2' });
  tokenA = tokenFor(userA);
  tokenB = tokenFor(userB);
}

test('tasks API', async (t) => {
  t.after(async () => {
    await pool.end();
  });

  await t.test('POST /api/tasks', async (t2) => {
    t2.beforeEach(seedUsers);

    await t2.test('creates a task and returns 201 with the created resource', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: 'Write senior assessment', priority: 'high' });

      assert.equal(res.status, 201);
      assert.equal(res.body.data.title, 'Write senior assessment');
      assert.equal(res.body.data.status, 'pending');
      assert.equal(res.body.data.priority, 'high');
      assert.equal(res.body.data.createdBy, userA.id);
      assert.ok(res.body.data.id);
    });

    await t2.test('rejects an unauthenticated write with 401', async () => {
      const res = await request(app).post('/api/tasks').send({ title: 'No token here' });
      assert.equal(res.status, 401);
      assert.ok(res.body.error);
    });

    await t2.test('rejects a missing title with 400', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ priority: 'low' });
      assert.equal(res.status, 400);
    });

    await t2.test('rejects an invalid status value with 400', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: 'Bad status task', status: 'not-a-real-status' });
      assert.equal(res.status, 400);
      assert.ok(res.body.error);
    });
  });

  await t.test('GET /api/tasks', async (t2) => {
    t2.beforeEach(async () => {
      await seedUsers();
      await createTask({ title: 'Pending one', status: 'pending', assignedTo: userA.id, createdBy: userA.id });
      await createTask({ title: 'Pending two', status: 'pending', assignedTo: userB.id, createdBy: userA.id });
      await createTask({ title: 'Completed one', status: 'completed', assignedTo: userA.id, createdBy: userA.id });
    });

    await t2.test('filters tasks by status and returns the pagination envelope', async () => {
      const res = await request(app).get('/api/tasks').query({ status: 'pending', page: 1, limit: 10 });

      assert.equal(res.status, 200);
      assert.equal(res.body.data.length, 2);
      assert.ok(res.body.data.every((task) => task.status === 'pending'));
      assert.deepEqual(res.body.pagination, { page: 1, limit: 10, total: 2 });
    });

    await t2.test('paginates deterministically', async () => {
      const res = await request(app).get('/api/tasks').query({ page: 1, limit: 2 });

      assert.equal(res.status, 200);
      assert.equal(res.body.data.length, 2);
      assert.deepEqual(res.body.pagination, { page: 1, limit: 2, total: 3 });
    });
  });

  await t.test('GET /api/tasks/:id', async (t2) => {
    t2.beforeEach(seedUsers);

    await t2.test('returns 404 for an unknown id', async () => {
      const res = await request(app).get('/api/tasks/999999');
      assert.equal(res.status, 404);
      assert.deepEqual(res.body, { error: 'Task not found' });
    });
  });

  await t.test('PUT /api/tasks/:id', async (t2) => {
    t2.beforeEach(seedUsers);

    await t2.test('allows the creator to update status and writes a TaskAudit row in one transaction', async () => {
      const task = await createTask({ title: 'Needs doing', status: 'pending', createdBy: userA.id, assignedTo: userB.id });

      const res = await request(app)
        .put(`/api/tasks/${task.id}`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ status: 'completed' });

      assert.equal(res.status, 200);
      assert.equal(res.body.data.status, 'completed');

      const audit = await pool.query('SELECT * FROM TaskAudit WHERE taskid = $1', [task.id]);
      assert.equal(audit.rowCount, 1);
      assert.equal(audit.rows[0].oldstatus, 'pending');
      assert.equal(audit.rows[0].newstatus, 'completed');
      assert.equal(audit.rows[0].changedby, userA.id);
    });

    await t2.test('allows the assignee (not just the creator) to update the task', async () => {
      const task = await createTask({ title: 'Assigned to Bob', status: 'pending', createdBy: userA.id, assignedTo: userB.id });

      const res = await request(app)
        .put(`/api/tasks/${task.id}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ status: 'in_progress' });

      assert.equal(res.status, 200);
    });

    await t2.test('rejects an update from a user who neither created nor is assigned to the task with 403', async () => {
      const task = await createTask({ title: 'Not yours', status: 'pending', createdBy: userA.id, assignedTo: userA.id });

      const res = await request(app)
        .put(`/api/tasks/${task.id}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ status: 'completed' });

      assert.equal(res.status, 403);
    });

    await t2.test('does not insert an audit row when status is left unchanged', async () => {
      const task = await createTask({ title: 'Just a rename', status: 'pending', createdBy: userA.id });

      const res = await request(app)
        .put(`/api/tasks/${task.id}`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: 'Renamed task' });

      assert.equal(res.status, 200);
      const audit = await pool.query('SELECT * FROM TaskAudit WHERE taskid = $1', [task.id]);
      assert.equal(audit.rowCount, 0);
    });
  });

  await t.test('DELETE /api/tasks/:id', async (t2) => {
    t2.beforeEach(seedUsers);

    await t2.test('deletes a task the caller created, returning 204, then 404 on re-fetch', async () => {
      const task = await createTask({ title: 'Temporary', createdBy: userA.id });

      const deleteRes = await request(app).delete(`/api/tasks/${task.id}`).set('Authorization', `Bearer ${tokenA}`);
      assert.equal(deleteRes.status, 204);

      const getRes = await request(app).get(`/api/tasks/${task.id}`);
      assert.equal(getRes.status, 404);
    });
  });

  await t.test('GET /api/users/:id/tasks', async (t2) => {
    t2.beforeEach(seedUsers);

    await t2.test('returns only the tasks assigned to that user', async () => {
      await createTask({ title: 'For Alice', assignedTo: userA.id, createdBy: userA.id });
      await createTask({ title: 'For Bob', assignedTo: userB.id, createdBy: userA.id });

      const res = await request(app).get(`/api/users/${userA.id}/tasks`);

      assert.equal(res.status, 200);
      assert.equal(res.body.data.length, 1);
      assert.equal(res.body.data[0].title, 'For Alice');
    });

    await t2.test('returns 404 for an unknown user', async () => {
      const res = await request(app).get('/api/users/999999/tasks');
      assert.equal(res.status, 404);
    });
  });
});
