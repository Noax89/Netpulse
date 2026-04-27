import ping from 'ping';

/**
 * Pings a host N times and returns latency statistics.
 * Returns null for latency fields if the host is unreachable.
 *
 * @param {string} host - Hostname or IP to probe
 * @param {number} count - Number of ping samples
 * @returns {Promise<{ host, status, packetLoss, latency: { avg, min, max }, samples }>}
 */
async function getLatencyData(host = '1.1.1.1', count = 5) {
  const samples = [];

  for (let i = 0; i < count; i++) {
    try {
      const res = await ping.promise.probe(host, {
        timeout: 5,
        extra: ['-c', '1'],
      });
      samples.push({
        seq: i + 1,
        alive: res.alive,
        time: res.alive ? parseFloat(res.time) : null,
      });
    } catch {
      samples.push({ seq: i + 1, alive: false, time: null });
    }
  }

  const alive = samples.filter(r => r.alive);
  const times = alive.map(r => r.time).filter(t => t !== null && !isNaN(t));
  const packetLoss = ((samples.length - alive.length) / samples.length) * 100;
  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;
  const min = times.length ? Math.min(...times) : null;
  const max = times.length ? Math.max(...times) : null;

  let status = 'ok';
  if (packetLoss === 100) status = 'fail';
  else if (packetLoss > 0 || (avg && avg > 150)) status = 'warn';

  return {
    host,
    status,
    packetLoss: parseFloat(packetLoss.toFixed(1)),
    latency: {
      avg: avg !== null ? parseFloat(avg.toFixed(1)) : null,
      min: min !== null ? parseFloat(min.toFixed(1)) : null,
      max: max !== null ? parseFloat(max.toFixed(1)) : null,
    },
    samples,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Quick reachability check against multiple hosts.
 * Returns overall network health status.
 *
 * @returns {Promise<{ online, status, avgLatency, hosts }>}
 */
async function getNetworkHealth() {
  const hosts = ['1.1.1.1', '8.8.8.8'];
  const results = await Promise.all(
    hosts.map(async (host) => {
      try {
        const res = await ping.promise.probe(host, { timeout: 5, extra: ['-c', '1'] });
        const time = parseFloat(res.time);
        return { host, alive: res.alive, latency: isNaN(time) ? null : time };
      } catch {
        return { host, alive: false, latency: null };
      }
    })
  );

  const anyAlive = results.some(r => r.alive);
  const latencies = results.filter(r => r.latency !== null).map(r => r.latency);
  const avgLatency = latencies.length
    ? latencies.reduce((a, b) => a + b, 0) / latencies.length
    : null;

  let status = 'ok';
  if (!anyAlive) status = 'fail';
  else if (avgLatency && avgLatency > 150) status = 'warn';

  return {
    online: anyAlive,
    status,
    avgLatency: avgLatency !== null ? parseFloat(avgLatency.toFixed(1)) : null,
    hosts: results,
    timestamp: new Date().toISOString(),
  };
}

export { getLatencyData, getNetworkHealth };
