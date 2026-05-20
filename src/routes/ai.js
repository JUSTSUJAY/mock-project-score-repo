import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/requireAuth.js';
import { generateTaskBreakdown } from '../services/aiService.js';

export const aiRouter = Router();
aiRouter.use(requireAuth);

const BreakdownInput = z.object({
  title: z.string().min(3),
  description: z.string().optional()
});

aiRouter.post('/breakdown', async (req, res, next) => {
  try {
    const input = BreakdownInput.parse(req.body);
    const breakdown = await generateTaskBreakdown(input);
    res.json({ breakdown });
  } catch (error) {
    next(error);
  }
});
