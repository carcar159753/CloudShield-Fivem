import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { state } from '../models/state.js';
import { env } from '../config/env.js';

const router = Router();

const loginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(4)
});

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos' });

  const { username, password } = parsed.data;
  const user = state.staff.find((s) => s.username === username);
  if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Credenciais inválidas' });

  const token = jwt.sign({ id: user.id, username: user.username, level: user.level, role: user.role }, env.jwtSecret, {
    expiresIn: '12h'
  });

  return res.json({ token, user: { username: user.username, level: user.level, role: user.role } });
});

export default router;
