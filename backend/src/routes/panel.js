import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireStaffLevel } from '../middleware/auth.js';
import { state } from '../models/state.js';
import { emitRealtime } from '../services/realtime.js';

const router = Router();

router.use(requireAuth);

router.get('/dashboard', (req, res) => {
  const players = [];
  for (const [, server] of state.servers.entries()) {
    players.push(...server.players.values());
  }

  return res.json({
    onlinePlayers: players.length,
    players,
    detections: state.detections.slice(-100),
    reports: state.reports.slice(-100),
    bans: Array.from(state.bans.values()).slice(-100)
  });
});

router.get('/replay/:playerId', (req, res) => {
  const playerId = Number(req.params.playerId);
  for (const [, server] of state.servers.entries()) {
    const player = server.players.get(playerId);
    if (player) {
      return res.json({ playerId, replay: player.replay || [] });
    }
  }
  return res.status(404).json({ error: 'Replay não encontrado' });
});

const actionSchema = z.object({
  serverId: z.string().min(1),
  playerId: z.number().int(),
  type: z.enum(['kick', 'ban']),
  reason: z.string().min(3)
});

router.post('/actions', requireStaffLevel(2), (req, res) => {
  const parsed = actionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos' });

  const action = { ...parsed.data, createdBy: req.user.username, at: new Date().toISOString() };
  const queue = state.actionsQueue.get(action.serverId) || [];
  queue.push(action);
  state.actionsQueue.set(action.serverId, queue);

  if (action.type === 'ban') {
    state.bans.set(`${action.serverId}:${action.playerId}`, action);
  }

  emitRealtime('panel:action', action);
  return res.json({ ok: true });
});

const reportSchema = z.object({
  playerId: z.number().int(),
  title: z.string().min(3),
  description: z.string().min(10)
});

router.post('/reports', (req, res) => {
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos' });

  const report = {
    id: state.reports.length + 1,
    ...parsed.data,
    createdBy: req.user.username,
    at: new Date().toISOString()
  };
  state.reports.push(report);
  emitRealtime('panel:report', report);

  return res.status(201).json(report);
});

export default router;
