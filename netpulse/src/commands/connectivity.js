'use strict';

const ping = require('ping');
const chalk = require('chalk');
const { createSpinner } = require('../utils/spinner.js');
const {
  printSectionHeader,
  printSuccess,
  printError,
  printWarning,
  printTable,
  printJsonOutput,
  formatMs,
  statusBadge,
} = require('../utils/logger.js');

async function runConnectivity(host, opts = {}) {
  const count = parseInt(opts.count || 5, 10);

  if (!opts.json) {
    printSectionHeader(`Connectivity & Latency → ${host}`);
  }

  const spinner = opts.json ? null : createSpinner(`Pinging ${host} (${count}x)...`);
  if (spinner) spinner.start();

  const results = [];

  for (let i = 0; i < count; i++) {
    try {
      const res = await ping.promise.probe(host, {
        timeout: 5,
        extra: ['-c', '1'],
      });
      results.push({
        seq: i + 1,
        alive: res.alive,
        time: res.alive ? parseFloat(res.time) : null,
      });
    } catch (err) {
      results.push({ seq: i + 1, alive: false, time: null });
    }
  }

  if (spinner) spinner.stop();

  const alive = results.filter(r => r.alive);
  const times = alive.map(r => r.time).filter(t => t !== null && !isNaN(t));
  const packetLoss = ((results.length - alive.length) / results.length) * 100;
  const avgLatency = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;
  const minLatency = times.length ? Math.min(...times) : null;
  const maxLatency = times.length ? Math.max(...times) : null;

  let status = 'ok';
  if (packetLoss === 100) status = 'fail';
  else if (packetLoss > 0 || (avgLatency && avgLatency > 150)) status = 'warn';

  if (opts.json) {
    printJsonOutput({
      command: 'ping',
      host,
      status,
      packetLoss: `${packetLoss.toFixed(0)}%`,
      latency: {
        avg: avgLatency ? `${avgLatency.toFixed(1)}ms` : null,
        min: minLatency ? `${minLatency.toFixed(1)}ms` : null,
        max: maxLatency ? `${maxLatency.toFixed(1)}ms` : null,
      },
      samples: results,
    });
    process.exit(status === 'fail' ? 2 : status === 'warn' ? 1 : 0);
    return;
  }

  // Human-readable output
  console.log('');
  printTable(
    ['Metric', 'Value', 'Status'],
    [
      ['Host', chalk.white(host), statusBadge(status)],
      ['Packet Loss', chalk.white(`${packetLoss.toFixed(0)}%`), packetLoss === 0 ? statusBadge('ok') : packetLoss < 20 ? statusBadge('warn') : statusBadge('fail')],
      ['Avg Latency', formatMs(avgLatency), ''],
      ['Min Latency', formatMs(minLatency), ''],
      ['Max Latency', formatMs(maxLatency), ''],
      ['Samples', chalk.white(`${count}`), ''],
    ]
  );

  if (status === 'ok') printSuccess(`${host} is reachable with no packet loss.`);
  else if (status === 'warn') printWarning(`${host} is reachable but with degraded performance.`);
  else printError(`${host} is unreachable. Check your connection.`);

  console.log('');
  process.exit(status === 'fail' ? 2 : status === 'warn' ? 1 : 0);
}

module.exports = { runConnectivity };
