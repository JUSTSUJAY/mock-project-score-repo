import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/requireAuth.js';
import { createTask, deleteTask, listTasksByUser, updateTask } from '../services/taskService.js';

export const taskRouter = Router();
taskRouter.use(requireAuth);

const TaskSchema = z.object({
  title: z.string().min(1, 'Task title is required'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  dueDate: z.string().optional()
});
const PatchTaskSchema = TaskSchema.partial().extend({ completed: z.boolean().optional() });

taskRouter.get('/', async (req, res, next) => {
  try {
    res.json({ tasks: await listTasksByUser(req.user.id) });
  } catch (error) {
    next(error);
  }
});

taskRouter.post('/', async (req, res, next) => {
  try {
    const input = TaskSchema.parse(req.body);
    const task = await createTask(req.user.id, input);
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
});

taskRouter.patch('/:id', async (req, res, next) => {
  try {
    const patch = PatchTaskSchema.parse(req.body);
    const task = await updateTask(req.user.id, req.params.id, patch);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ task });
  } catch (error) {
    next(error);
  }
});

taskRouter.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await deleteTask(req.user.id, req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Task not found' });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
