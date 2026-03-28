import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import panelRoutes from './routes/panel.js';
import fivemRoutes from './routes/fivem.js';
import { setIo } from './services/realtime.js';
import { logInfo } from './utils/logger.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: '*' } });

setIo(io);

app.use(cors());
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.get('/api/health', (_, res) => res.json({ ok: true, at: new Date().toISOString() }));
app.use('/api/auth', authRoutes);
app.use('/api/panel', panelRoutes);
app.use('/api/fivem', fivemRoutes);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webPath = path.resolve(__dirname, '../../web/public');
app.use('/', express.static(webPath));

io.on('connection', (socket) => {
  logInfo('socket', 'new connection', { id: socket.id });
});

httpServer.listen(env.port, () => {
  logInfo('http', 'CloudShield backend online', { port: env.port });
});
