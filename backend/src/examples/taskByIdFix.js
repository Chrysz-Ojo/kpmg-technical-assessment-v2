// S5. "Identify and fix" exercise.
//
// This file documents the fix in isolation, as given in the assessment
// prompt. The real, production code path for GET /api/tasks/:id lives in
// taskController.getTaskById -> taskService.getTaskById ->
// taskRepository.findById, which already applies the same fixes (it was
// written correctly from the start, not patched after the fact) — see
// src/repositories/taskRepository.js.
//
// ---------------------------------------------------------------------------
// BEFORE (as given) — four bugs:
//
//   app.get("/api/tasks/:id", async (req, res) => {
//     const id = req.params.id;
//     const result = await db.query(`SELECT * FROM Tasks WHERE TaskID = ${id}`);
//     res.json(result.rows[0]);
//   });
//
//   1. SQL injection: the id is interpolated directly into the query
//      string. A request like /api/tasks/1%3BDROP%20TABLE%20Tasks lets an
//      attacker run arbitrary SQL.
//   2. Invalid ID: req.params.id is never validated or converted — a
//      non-numeric id (e.g. "abc") reaches the database as literal text
//      inside the template string instead of being rejected up front.
//   3. Missing 404: when no row matches, result.rows[0] is undefined and
//      the handler still responds 200 with a `null`/empty body instead of
//      a 404.
//   4. Unhandled DB errors: there is no try/catch (or asyncHandler), so a
//      rejected promise (DB down, bad query, etc.) becomes an unhandled
//      rejection and can crash the process instead of returning a clean
//      500 JSON error.
// ---------------------------------------------------------------------------

import express from 'express';
import { pool } from '../db.js';

const app = express();

app.get('/api/tasks/:id', async (req, res) => {
  // Fix #2: validate/convert the id before it ever touches a query.
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ error: 'Task not found' });
  }

  try {
    // Fix #1: parameterized query via the pg driver's $1 placeholder syntax
    // — the value is sent separately from the SQL text, so it can never be
    // interpreted as SQL.
    const result = await pool.query('SELECT * FROM Tasks WHERE TaskID = $1', [id]);

    // Fix #3: respond 404 when nothing matches instead of 200 with nothing.
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(200).json({ data: result.rows[0] });
  } catch (err) {
    // Fix #4: catch DB errors and return a safe, generic 500 instead of
    // crashing or leaking internals.
    console.error('Failed to fetch task:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default app;
