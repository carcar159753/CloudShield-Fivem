import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token ausente' });
  }

  const token = authHeader.slice(7);
  try {
    req.user = jwt.verify(token, env.jwtSecret);
    return next();
  } catch {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

export function requireStaffLevel(minLevel) {
  return (req, res, next) => {
    if (!req.user || req.user.level < minLevel) {
      return res.status(403).json({ error: 'Nível de staff insuficiente' });
    }
    return next();
  };
}

export function requireFivemKey(req, res, next) {
  const key = req.headers['x-fivem-key'];
  if (!key || key !== env.fivemApiKey) {
    return res.status(401).json({ error: 'Chave inválida' });
  }
  return next();
}
