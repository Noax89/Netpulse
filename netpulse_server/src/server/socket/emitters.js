import { getLatencyData, getNetworkHealth } from '../../core/connectivity.js';
import { getWifiData, getNearbyNetworks } from '../../core/wifi.js';

const INTERVALS = {
  ping: 3000,
  wifi: 5000,
  status: 5000,
  nearby: 15000,
};

/**
 * Starts all Socket.io emitters that push live network data
 * to every connected client on the defined intervals.
 *
 * @param {import('socket.io').Server} io
 */
function startEmitters(io) {
  // ── Live latency every 3s ──────────────────────────────────────
  const pingInterval = setInterval(async () => {
    if (io.engine.clientsCount === 0) return;
    try {
      const data = await getLatencyData('1.1.1.1', 1);
      io.emit('ping:update', {
        latency: data.latency.avg,
        packetLoss: data.packetLoss,
        timestamp: data.timestamp,
      });
    } catch (err) {
      io.emit('ping:update', { error: err.message, timestamp: new Date().toISOString() });
    }
  }, INTERVALS.ping);

  // ── Wi-Fi signal every 5s ──────────────────────────────────────
  const wifiInterval = setInterval(async () => {
    if (io.engine.clientsCount === 0) return;
    try {
      const data = await getWifiData();
      io.emit('wifi:signal', data);
    } catch (err) {
      io.emit('wifi:signal', { error: err.message, timestamp: new Date().toISOString() });
    }
  }, INTERVALS.wifi);

  // ── Overall health status every 5s ────────────────────────────
  const statusInterval = setInterval(async () => {
    if (io.engine.clientsCount === 0) return;
    try {
      const data = await getNetworkHealth();
      io.emit('status:health', data);
    } catch (err) {
      io.emit('status:health', { error: err.message, timestamp: new Date().toISOString() });
    }
  }, INTERVALS.status);

  // ── Nearby network scan every 15s ─────────────────────────────
  const nearbyInterval = setInterval(async () => {
    if (io.engine.clientsCount === 0) return;
    try {
      const networks = await getNearbyNetworks();
      io.emit('nearby:scan', {
        count: networks.length,
        networks,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      io.emit('nearby:scan', { error: err.message, timestamp: new Date().toISOString() });
    }
  }, INTERVALS.nearby);

  // ── Send initial data burst on new client connection ──────────
  io.on('connection', async (socket) => {
    console.log(`[netpulse] Client connected: ${socket.handshake.address}`);

    try {
      const [ping, wifi, health, nearby] = await Promise.all([
        getLatencyData('1.1.1.1', 3),
        getWifiData(),
        getNetworkHealth(),
        getNearbyNetworks(),
      ]);

      socket.emit('ping:update', {
        latency: ping.latency.avg,
        packetLoss: ping.packetLoss,
        timestamp: ping.timestamp,
      });
      socket.emit('wifi:signal', wifi);
      socket.emit('status:health', health);
      socket.emit('nearby:scan', {
        count: nearby.length,
        networks: nearby,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('[netpulse] Error sending initial data:', err.message);
    }

    socket.on('disconnect', () => {
      console.log(`[netpulse] Client disconnected: ${socket.handshake.address}`);
    });
  });

  // ── Cleanup on process exit ────────────────────────────────────
  process.on('SIGINT', () => {
    clearInterval(pingInterval);
    clearInterval(wifiInterval);
    clearInterval(statusInterval);
    clearInterval(nearbyInterval);
  });

  console.log('[netpulse] Socket.io emitters started.');
  console.log(`  ping:update   → every ${INTERVALS.ping / 1000}s`);
  console.log(`  wifi:signal   → every ${INTERVALS.wifi / 1000}s`);
  console.log(`  status:health → every ${INTERVALS.status / 1000}s`);
  console.log(`  nearby:scan   → every ${INTERVALS.nearby / 1000}s`);
}

export { startEmitters };
