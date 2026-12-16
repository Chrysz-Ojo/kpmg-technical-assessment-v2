import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import * as taskService from '../services/taskService.js';

export const getTasksForUser = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw ApiError.notFound('User not found');
  }
  const tasks = await taskService.getTasksForUser(id);
  res.status(200).json({ data: tasks });
});
