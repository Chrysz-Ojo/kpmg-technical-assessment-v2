import { pool } from '../db.js';

const TASK_COLUMNS = `
  taskid AS "id",
  title,
  description,
  status,
  priority,
  assignedto AS "assignedTo",
  createdby AS "createdBy",
  createdat AS "createdAt",
  updatedat AS "updatedAt"
`;

export async function findAll({ status, page, limit }) {
  const conditions = [];
  const params = [];

  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  // Deterministic ordering: newest first, TaskID as a tie-breaker.
  params.push(limit, offset);
  const dataQuery = `
    SELECT ${TASK_COLUMNS}
    FROM Tasks
    ${whereClause}
    ORDER BY createdat DESC, taskid DESC
    LIMIT $${params.length - 1} OFFSET $${params.length}
  `;
  const countQuery = `SELECT COUNT(*)::int AS total FROM Tasks ${whereClause}`;

  const [dataResult, countResult] = await Promise.all([
    pool.query(dataQuery, params),
    pool.query(countQuery, conditions.length ? params.slice(0, conditions.length) : []),
  ]);

  return { rows: dataResult.rows, total: countResult.rows[0].total };
}

export async function findById(id) {
  const { rows } = await pool.query(`SELECT ${TASK_COLUMNS} FROM Tasks WHERE taskid = $1`, [id]);
  return rows[0] || null;
}

export async function findByAssignedUser(userId) {
  const { rows } = await pool.query(
    `SELECT ${TASK_COLUMNS} FROM Tasks WHERE assignedto = $1 ORDER BY createdat DESC, taskid DESC`,
    [userId]
  );
  return rows;
}

export async function create({ title, description, status, priority, assignedTo, createdBy }) {
  const { rows } = await pool.query(
    `INSERT INTO Tasks (title, description, status, priority, assignedto, createdby)
     VALUES ($1, $2, COALESCE($3, 'pending'), COALESCE($4, 'medium'), $5, $6)
     RETURNING ${TASK_COLUMNS}`,
    [title, description || null, status, priority, assignedTo || null, createdBy]
  );
  return rows[0];
}

// Updates whichever fields are present in `fields`. If `fields.status` is
// present and differs from the task's current status, the update and the
// resulting audit row are written atomically in one transaction.
export async function updateWithOptionalAudit(id, fields, changedBy) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const current = await client.query('SELECT * FROM Tasks WHERE taskid = $1 FOR UPDATE', [id]);
    if (current.rowCount === 0) {
      await client.query('ROLLBACK');
      return null;
    }
    const existing = current.rows[0];

    const next = {
      title: fields.title !== undefined ? fields.title : existing.title,
      description: fields.description !== undefined ? fields.description : existing.description,
      status: fields.status !== undefined ? fields.status : existing.status,
      priority: fields.priority !== undefined ? fields.priority : existing.priority,
      assignedto: fields.assignedTo !== undefined ? fields.assignedTo : existing.assignedto,
    };

    await client.query(
      `UPDATE Tasks
       SET title = $1, description = $2, status = $3, priority = $4, assignedto = $5, updatedat = NOW()
       WHERE taskid = $6`,
      [next.title, next.description, next.status, next.priority, next.assignedto, id]
    );

    const statusChanged = fields.status !== undefined && fields.status !== existing.status;
    if (statusChanged) {
      await client.query(
        `INSERT INTO TaskAudit (taskid, changedby, oldstatus, newstatus)
         VALUES ($1, $2, $3, $4)`,
        [id, changedBy, existing.status, fields.status]
      );
    }

    const updated = await client.query(`SELECT ${TASK_COLUMNS} FROM Tasks WHERE taskid = $1`, [id]);
    await client.query('COMMIT');
    return updated.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM Tasks WHERE taskid = $1', [id]);
  return rowCount > 0;
}
