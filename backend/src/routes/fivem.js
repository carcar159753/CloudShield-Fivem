import { Router } from 'express';
import { z } from 'zod';
import { requireFivemKey } from '../middleware/auth.js';
import { state } from '../models/state.js';
import { emitRealtime } from '../services/realtime.js';

const router = Router();
router.use(requireFivemKey);

function getServer(serverId) {
  if (!state.servers.has(serverId)) {
    state.servers.set(serverId, { id: serverId, players: new Map() });
  }
  return state.servers.get(serverId);
}

const heartbeatSchema = z.object({
  serverId: z.string().min(1),
  player: z.object({ id: z.number(), name: z.string(), identifiers: z.array(z.string()) }),
  position: z.object({ x: z.number(), y: z.number(), z: z.number() }),
  flags: z.number().int().nonnegative(),
  at: z.string()
});

router.post('/heartbeat', (req, res) => {
  const parsed = heartbeatSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Payload inválido' });

  const data = parsed.data;
  const server = getServer(data.serverId);
  const current = server.players.get(data.player.id) || {};
  server.players.set(data.player.id, {
    ...current,
    ...data.player,
    position: data.position,
    flags: data.flags,
    lastUpdate: data.at,
    replay: current.replay || []
  });

  emitRealtime('player:update', { serverId: data.serverId, playerId: data.player.id, player: server.players.get(data.player.id) });
  return res.json({ ok: true });
});

const moveSchema = z.object({
  serverId: z.string().min(1),
  player: z.object({ id: z.number(), name: z.string(), identifiers: z.array(z.string()) }),
  position: z.object({ x: z.number(), y: z.number(), z: z.number() }),
  speed: z.number(),
  replay: z.array(z.object({ x: z.number(), y: z.number(), z: z.number(), speed: z.number(), ts: z.number() })).max(240),
  at: z.string()
});

router.post('/movement', (req, res) => {
  const parsed = moveSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Payload inválido' });

  const data = parsed.data;
  const server = getServer(data.serverId);
  const current = server.players.get(data.player.id) || { ...data.player };
  current.position = data.position;
  current.speed = data.speed;
  current.replay = data.replay;
  current.lastUpdate = data.at;
  server.players.set(data.player.id, current);

  emitRealtime('player:movement', { serverId: data.serverId, playerId: data.player.id, position: data.position, replay: data.replay });
  return res.json({ ok: true });
});

const detectionSchema = z.object({
  serverId: z.string().min(1),
  player: z.object({ id: z.number(), name: z.string(), identifiers: z.array(z.string()) }),
  reason: z.string(),
  severity: z.number(),
  totalFlags: z.number(),
  metadata: z.record(z.any()),
  at: z.string()
});

router.post('/detection', (req, res) => {
  const parsed = detectionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Payload inválido' });

  const detection = { id: state.detections.length + 1, ...parsed.data };
  state.detections.push(detection);
  emitRealtime('detection:new', detection);
  return res.status(201).json({ ok: true });
});

router.post('/enforcement', (req, res) => {
  const enforcement = req.body;
  if (enforcement.action === 'ban') {
    state.bans.set(`${enforcement.serverId}:${enforcement.player.id}`, enforcement);
  }
  emitRealtime('enforcement:new', enforcement);
  return res.json({ ok: true });
});

router.post('/disconnect', (req, res) => {
  const { serverId, player } = req.body;
  const server = getServer(serverId);
  server.players.delete(player.id);
  emitRealtime('player:disconnect', { serverId, playerId: player.id });
  return res.json({ ok: true });
});

router.get('/actions/:serverId', (req, res) => {
  const serverId = req.params.serverId;
  const queue = state.actionsQueue.get(serverId) || [];
  state.actionsQueue.set(serverId, []);
  return res.json({ actions: queue });
});

export default router;
