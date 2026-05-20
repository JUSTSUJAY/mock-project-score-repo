import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/client.js';
import { hashPassword, signToken, verifyPassword } from '../services/authService.js';

export const authRouter = Router();

const RegisterSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8)
});
const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

authRouter.post('/register', async (req, res, next) => {
  try {
    const input = RegisterSchema.parse(req.body);
    const passwordHash = await hashPassword(input.password);
    const result = await query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      [input.name, input.email, passwordHash]
    );
    const user = result.rows[0];
    res.status(201).json({ user, token: signToken(user) });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const input = LoginSchema.parse(req.body);
    const result = await query('SELECT id, name, email, password_hash FROM users WHERE email = $1', [input.email]);
    const user = result.rows[0];
    if (!user || !(await verifyPassword(input.password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    res.json({ user: { id: user.id, name: user.name, email: user.email }, token: signToken(user) });
  } catch (error) {
    next(error);
  }
});
