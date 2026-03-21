'use strict';

const ping = require('ping');
const wifi = require('node-wifi');
const chalk = require('chalk');
const { createSpinner } = require('../utils/spinner.js');
const {
  printBanner,
  printSectionHeader,
  printSuccess,
  printWarning,
  printError,
  printInfo,
  printTable,
  printJsonOutput,
  formatMs,
  formatMbps,
  formatSignal,
  statusBadge,
} = require('../utils/logger.js');

wifi.init({ iface: null });

async function checkConnectivity() {
  const hosts = ['1.1.1.1', '8.8.8.8'];
  const results = [];

  for (const host of hosts) {
    try {
      const res = await ping.promise.probe(host, { timeout: 5, extra: ['-c', '3'] });
      const time = parseFloat(res.time);
      results.push({ host, alive: res.alive, latency: isNaN(time) ? null : time });
    } catch {
      results.push({ host, alive: false, latency: null });
    }
  }

  const anyAlive = results.some(r => r.alive);
  const latencies = results.filter(r => r.latency !== null).map(r => r.latency);
  const avgLatency = latencies.length ? latencies.reduce((a, b) => a + b, 0) / latencies.length : null;

  return {
    status: anyAlive ? (avgLatency && avgLatency > 150 ? 'warn' : 'ok') : 'fail',
    results,
    avgLatency,
  };
}

async function checkWifi() {
  try {
    const connections = await wifi.getCurrentConnections();
    if (!connections || connections.length === 0) {
      return { status: 'fail', connected: false };
    }
    const conn = connections[0];
    const signal = conn.signal_level;
    let status = 'ok';
    if (signal !== undefined) {
      if (signal < -70) status = 'warn';
      if (signal < -80) status = 'fail';
    }
    return { status, connected: true, ssid: conn.ssid, signal, quality: conn.quality };
  } catch {
    return { status: 'unknown', connected: null, error: 'Wi-Fi info unavailable' };
  }
}

function getOverallStatus(statuses) {
  if (statuses.includes('fail')) return 'fail';
  if (statuses.includes('warn')) return 'warn';
  if (statuses.includes('unknown')) return 'warn';
  return 'ok';
}

async function runFullCheck(opts = {}) {
  if (!opts.json) {
    printBanner();
    printSectionHeader('Full Network Diagnostics');
    console.log(chalk.gray('  Running all checks... (speed test skipped in full check for speed)'));
    console.log(chalk.gray('  Run `netpulse speed` for a dedicated speed test.\n'));
  }

  const spinner = opts.json ? null : createSpinner('Running diagnostics...');
  if (spinner) spinner.start();

  const [connectivity, wifiResult] = await Promise.all([
    checkConnectivity(),
    checkWifi(),
  ]);

  if (spinner) spinner.stop();

  const overall = getOverallStatus([connectivity.status, wifiResult.status]);

  if (opts.json) {
    printJsonOutput({
      command: 'check',
      overall,
      connectivity: {
        status: connectivity.status,
        avgLatency: connectivity.avgLatency ? `${connectivity.avgLatency.toFixed(1)}ms` : null,
        hosts: connectivity.results,
      },
      wifi: wifiResult,
      timestamp: new Date().toISOString(),
    });
    process.exit(overall === 'fail' ? 2 : overall === 'warn' ? 1 : 0);
    return;
  }

  // ── Connectivity ──
  printSectionHeader('Connectivity & Latency');
  console.log('');
  printTable(
    ['Host', 'Reachable', 'Latency', 'Status'],
    connectivity.results.map(r => [
      chalk.white(r.host),
      r.alive ? chalk.green('Yes') : chalk.red('No'),
      formatMs(r.latency),
      statusBadge(r.alive ? (r.latency && r.latency > 150 ? 'warn' : 'ok') : 'fail'),
    ])
  );

  // ── Wi-Fi ──
  printSectionHeader('Wi-Fi');
  console.log('');
  if (wifiResult.connected) {
    printTable(
      ['Property', 'Value', 'Status'],
      [
        ['SSID',    chalk.white(wifiResult.ssid || 'N/A'), statusBadge(wifiResult.status)],
        ['Signal',  formatSignal(wifiResult.signal), ''],
        ['Quality', wifiResult.quality !== undefined ? chalk.white(`${wifiResult.quality}%`) : chalk.gray('N/A'), ''],
      ]
    );
  } else if (wifiResult.error) {
    printInfo(wifiResult.error);
  } else {
    printError('Not connected to Wi-Fi.');
  }

  // ── Summary ──
  printSectionHeader('Summary');
  console.log('');
  printTable(
    ['Check', 'Status'],
    [
      ['Connectivity', statusBadge(connectivity.status)],
      ['Wi-Fi',        statusBadge(wifiResult.status)],
      ['Overall',      statusBadge(overall)],
    ]
  );

  if (overall === 'ok')   printSuccess('All checks passed. Your network looks healthy.');
  else if (overall === 'warn') printWarning('Some checks flagged issues. Review above for details.');
  else                    printError('Critical network issues detected.');

  console.log('');
  console.log(chalk.gray(`  Tip: Run ${chalk.cyan('netpulse speed')} for a full speed test.`));
  console.log(chalk.gray(`  Tip: Run ${chalk.cyan('netpulse --help')} to see all commands.`));
  console.log('');

  process.exit(overall === 'fail' ? 2 : overall === 'warn' ? 1 : 0);
}

module.exports = { runFullCheck };
