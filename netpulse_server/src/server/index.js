import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import os from 'os';
import { fileURLToPath } from 'url';
import { resolve } from 'path';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './docs/swagger.js';


import { corsMiddleware } from './middleware/cors.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { startEmitters } from './socket/emitters.js';

import statusRoute from './routes/status.js';
import pingRoute   from './routes/ping.js';
import wifiRoute   from './routes/wifi.js';
import speedRoute  from './routes/speed.js';
import portRoute   from './routes/port.js';

const DEFAULT_PORT = 3001;

/**
 * Returns the machine's LAN IP address.
 */
function getLanIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

/**
 * Boots the netpulse API server.
 *
 * @param {number} port - Port to listen on (default 3001)
 * @returns {Promise<{ server, io, url, lanUrl }>}
 */
async function startServer(port = DEFAULT_PORT) {
  const app = express();
  const httpServer = http.createServer(app);


  // ── Socket.io ──────────────────────────────────────────────────
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // ── Middleware ─────────────────────────────────────────────────
  app.use(corsMiddleware);
  app.use(express.json());

  // Request logger
  app.use((req, _res, next) => {
    console.log(`[netpulse] ${req.method} ${req.path} — ${req.ip}`);
    next();
  });

  // ── Routes ─────────────────────────────────────────────────────
  app.use('/api/status', statusRoute);
  app.use('/api/ping',   pingRoute);
  app.use('/api/wifi',   wifiRoute);
  app.use('/api/speed',  speedRoute);
  app.use('/api/port',   portRoute);

  // Health check
  app.get('/health', (_req, res) => res.json({ ok: true, timestamp: new Date().toISOString() }));

  // Mount Swagger UI
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Expose the raw OpenAPI JSON (useful for Postman import)
app.get('/api/docs.json', (req, res) => res.json(swaggerSpec));


  // ── Error handlers ─────────────────────────────────────────────
  app.use(notFound);
  app.use(errorHandler);

  // ── Start listening on all interfaces (LAN) ───────────────────
  await new Promise((resolve) => httpServer.listen(port, '0.0.0.0', resolve));

  const lanIp  = getLanIp();
  const url    = `http://localhost:${port}`;
  const lanUrl = `http://${lanIp}:${port}`;

  console.log('\n');
  console.log('  ⚡ netpulse API server running\n');
  console.log(`  Local:   ${url}`);
  console.log(`  Network: ${lanUrl}  ← share this with devices on your LAN`);
  console.log('\n  Endpoints:');
  console.log(`  GET  ${url}/api/status`);
  console.log(`  GET  ${url}/api/ping`);
  console.log(`  GET  ${url}/api/wifi/current`);
  console.log(`  GET  ${url}/api/wifi/nearby`);
  console.log(`  GET  ${url}/api/speed`);
  console.log(`  GET  ${url}/api/port?host=github.com&port=443`);
  console.log(`  WS   ws://localhost:${port}  (ping:update, wifi:signal, status:health, nearby:scan)`);
  console.log(`  GET  ${url}/api/docs`);
  console.log('\n');

  // ── Start WebSocket emitters ───────────────────────────────────
  startEmitters(io);

  return { server: httpServer, io, url, lanUrl };
}

// When run directly (node src/server/index.js), start the server
const __filename = fileURLToPath(import.meta.url);
if (__filename === resolve(process.argv[1])) {
  startServer().catch(err => {
    console.error(`[netpulse] Server error: ${err.message}`);
    process.exit(1);
  });
}

export default startServer;
