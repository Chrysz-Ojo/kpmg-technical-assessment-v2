import { pool } from '../db.js';

const PUBLIC_USER_COLUMNS = `
  userid AS "id",
  fullname AS "fullName",
  email,
  createdat AS "createdAt"
`;

// Includes passwordhash — only ever used internally by authService during
// login. Never pass this row shape back out over the API.
export async function findByEmailWithPassword(email) {
  const { rows } = await pool.query(
    `SELECT userid AS "id", fullname AS "fullName", email, passwordhash AS "passwordHash"
     FROM Users WHERE email = $1`,
    [email]
  );
  return rows[0] || null;
}

export async function findById(id) {
  const { rows } = await pool.query(`SELECT ${PUBLIC_USER_COLUMNS} FROM Users WHERE userid = $1`, [id]);
  return rows[0] || null;
}

export async function exists(id) {
  const { rows } = await pool.query('SELECT 1 FROM Users WHERE userid = $1', [id]);
  return rows.length > 0;
}
