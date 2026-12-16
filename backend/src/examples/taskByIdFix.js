import express from 'express';
import { pool } from '../db.js';

const app = express();

app.get('/api/tasks/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ error: 'Task not found' });
  }

  try {
    
    const result = await pool.query('SELECT * FROM Tasks WHERE TaskID = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(200).json({ data: result.rows[0] });
  } catch (err) {
    console.error('Failed to fetch task:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default app;
