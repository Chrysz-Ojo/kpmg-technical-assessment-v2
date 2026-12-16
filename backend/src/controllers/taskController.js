import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import * as taskService from '../services/taskService.js';

function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

export const getTasks = asyncHandler(async (req, res) => {
  const result = await taskService.listTasks(req.query);
  res.status(200).json(result);
});

export const getTaskById = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    throw ApiError.notFound('Task not found');
  }
  const task = await taskService.getTaskById(id);
  res.status(200).json({ data: task });
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body || {}, req.user.id);
  res.status(201).json({ data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    throw ApiError.notFound('Task not found');
  }
  const task = await taskService.updateTask(id, req.body || {}, req.user);
  res.status(200).json({ data: task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    throw ApiError.notFound('Task not found');
  }
  await taskService.deleteTask(id, req.user);
  res.status(204).send();
});
