import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../../src/db.js';

export async function resetDatabase() {
  await pool.query('TRUNCATE TaskAudit, Tasks, Users RESTART IDENTITY CASCADE');
}

export async function createUser({ fullName, email, password }) {
  const passwordHash = await bcrypt.hash(password, 4); // low cost factor: tests only, never for prod seed data
  const { rows } = await pool.query(
    `INSERT INTO Users (fullname, email, passwordhash)
     VALUES ($1, $2, $3)
     RETURNING userid AS "id", fullname AS "fullName", email`,
    [fullName, email, passwordHash]
  );
  return rows[0];
}

export function tokenFor(user) {
  return jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

export async function createTask({ title, description = null, status = 'pending', priority = 'medium', assignedTo = null, createdBy }) {
  const { rows } = await pool.query(
    `INSERT INTO Tasks (title, description, status, priority, assignedto, createdby)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING taskid AS "id", title, status, priority, assignedto AS "assignedTo", createdby AS "createdBy"`,
    [title, description, status, priority, assignedTo, createdBy]
  );
  return rows[0];
}

export { pool };
