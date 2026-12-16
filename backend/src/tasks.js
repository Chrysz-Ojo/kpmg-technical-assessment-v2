import { Router } from 'express';
import * as taskController from './controllers/taskController.js';
import { requireAuth } from './middleware/auth.js';

export const tasksRouter = Router();

// Reads are public per the assessment spec ("JWT authentication for write
// operations"); writes require a valid bearer token.
tasksRouter.get('/', taskController.getTasks);
tasksRouter.get('/:id', taskController.getTaskById);
tasksRouter.post('/', requireAuth, taskController.createTask);
tasksRouter.put('/:id', requireAuth, taskController.updateTask);
tasksRouter.delete('/:id', requireAuth, taskController.deleteTask);
