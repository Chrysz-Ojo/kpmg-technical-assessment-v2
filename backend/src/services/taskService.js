import { ApiError } from '../utils/ApiError.js';
import * as taskRepository from '../repositories/taskRepository.js';
import * as userRepository from '../repositories/userRepository.js';
import { validateTaskInput, parsePagination } from '../utils/validators.js';

// Authorization rule (documented in README "Authorization rule"):
// a user may modify or delete a task only if they created it OR are
// currently assigned to it. Admin/role-based overrides are out of scope.
function assertCanModify(task, user) {
  if (task.createdBy !== user.id && task.assignedTo !== user.id) {
    throw ApiError.forbidden('You may only modify tasks you created or are assigned to.');
  }
}

export async function listTasks(query) {
  const { status } = query;
  const { page, limit, errors } = parsePagination(query);
  if (errors.length > 0) {
    throw ApiError.badRequest(errors.join(' '));

  }
  if (status && !['pending', 'in_progress', 'completed'].includes(status)) {
    throw ApiError.badRequest('status must be one of: pending, in_progress, completed.');
  }

  const { rows, total } = await taskRepository.findAll({ status, page, limit });
  return { data: rows, pagination: { page, limit, total } };
}

export async function getTaskById(id) {
  const task = await taskRepository.findById(id);
  if (!task) {
    throw ApiError.notFound('Task not found');
  }
  return task;
}

export async function getTasksForUser(userId) {
  const userExists = await userRepository.exists(userId);
  if (!userExists) {
    throw ApiError.notFound('User not found');
  }
  return taskRepository.findByAssignedUser(userId);
}

export async function createTask(body, createdBy) {
  const errors = validateTaskInput(body);
  if (errors.length > 0) {
    throw ApiError.badRequest(errors.join(' '));
  }

  if (body.assignedTo !== undefined && body.assignedTo !== null) {
    const assigneeExists = await userRepository.exists(Number(body.assignedTo));
    if (!assigneeExists) {
      throw ApiError.badRequest('assignedTo does not reference an existing user.');
    }
  }

  return taskRepository.create({
    title: body.title.trim(),
    description: body.description ? body.description.trim() : null,
    status: body.status,
    priority: body.priority,
    assignedTo: body.assignedTo !== undefined ? Number(body.assignedTo) : null,
    createdBy,
  });
}

export async function updateTask(id, body, user) {
  const errors = validateTaskInput(body, { partial: true });
  if (errors.length > 0) {
    throw ApiError.badRequest(errors.join(' '));
  }

  const existing = await taskRepository.findById(id);
  if (!existing) {
    throw ApiError.notFound('Task not found');
  }
  assertCanModify(existing, user);

  if (body.assignedTo !== undefined && body.assignedTo !== null) {
    const assigneeExists = await userRepository.exists(Number(body.assignedTo));
    if (!assigneeExists) {
      throw ApiError.badRequest('assignedTo does not reference an existing user.');
    }
  }

  const fields = { ...body };
  if (fields.title !== undefined) fields.title = fields.title.trim();
  if (fields.description !== undefined) fields.description = fields.description ? fields.description.trim() : null;
  if (fields.assignedTo !== undefined) fields.assignedTo = fields.assignedTo === null ? null : Number(fields.assignedTo);

  return taskRepository.updateWithOptionalAudit(id, fields, user.id);
}

export async function deleteTask(id, user) {
  const existing = await taskRepository.findById(id);
  if (!existing) {
    throw ApiError.notFound('Task not found');
  }
  assertCanModify(existing, user);

  await taskRepository.remove(id);
}
