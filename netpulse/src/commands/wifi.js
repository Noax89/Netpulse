'use strict';

const wifi = require('node-wifi');
const chalk = require('chalk');
const { createSpinner } = require('../utils/spinner.js');
const {
  printSectionHeader,
  printSuccess,
  printWarning,
  printError,
  printTable,
  printJsonOutput,
  formatSignal,
  statusBadge,
} = require('../utils/logger.js');

wifi.init({ iface: null }); // null = auto-select interface

async function runWifi(opts = {}) {
  if (!opts.json) {
    printSectionHeader('Wi-Fi Signal & Info');
  }

  const spinner = opts.json ? null : createSpinner('Reading Wi-Fi connection...');
  if (spinner) spinner.start();

  let status = 'ok';

  try {
    const connections = await wifi.getCurrentConnections();

    if (spinner) spinner.stop();

    if (!connections || connections.length === 0) {
      status = 'fail';

      if (opts.json) {
        printJsonOutput({ command: 'wifi', status: 'fail', error: 'Not connected to any Wi-Fi network.' });
        process.exit(2);
        return;
      }

      printError('Not connected to any Wi-Fi network.');
      console.log('');
      process.exit(2);
      return;
    }

    const conn = connections[0];
    const signal = conn.signal_level !== undefined ? conn.signal_level : null;

    if (signal !== null) {
      if (signal < -70) status = 'warn';
      if (signal < -80) status = 'fail';
    }

    if (opts.json) {
      printJsonOutput({
        command: 'wifi',
        status,
        ssid: conn.ssid,
        bssid: conn.bssid,
        signal_dbm: signal,
        quality: conn.quality !== undefined ? `${conn.quality}%` : null,
        frequency: conn.frequency ? `${conn.frequency} GHz` : null,
        security: conn.security || null,
        channel: conn.channel || null,
      });
      process.exit(status === 'fail' ? 2 : status === 'warn' ? 1 : 0);
      return;
    }

    console.log('');
    printTable(
      ['Property', 'Value', 'Status'],
      [
        ['SSID',      chalk.white(conn.ssid || 'N/A'), statusBadge(status)],
        ['BSSID',     chalk.white(conn.bssid || 'N/A'), ''],
        ['Signal',    formatSignal(signal), signal >= -60 ? statusBadge('ok') : signal >= -70 ? statusBadge('warn') : statusBadge('fail')],
        ['Quality',   conn.quality !== undefined ? chalk.white(`${conn.quality}%`) : chalk.gray('N/A'), ''],
        ['Frequency', conn.frequency ? chalk.white(`${conn.frequency} GHz`) : chalk.gray('N/A'), ''],
        ['Channel',   conn.channel ? chalk.white(`${conn.channel}`) : chalk.gray('N/A'), ''],
        ['Security',  chalk.white(conn.security || 'N/A'), ''],
      ]
    );

    if (status === 'ok') printSuccess(`Wi-Fi signal is strong on "${conn.ssid}".`);
    else if (status === 'warn') printWarning(`Wi-Fi signal is weak on "${conn.ssid}". Consider moving closer to your router.`);
    else printError(`Wi-Fi signal is critically weak. Connection may be unstable.`);

  } catch (err) {
    if (spinner) spinner.stop();
    status = 'fail';

    const isPermission = err.message && err.message.toLowerCase().includes('permission');

    if (opts.json) {
      printJsonOutput({ command: 'wifi', status: 'fail', error: err.message });
      process.exit(2);
      return;
    }

    printError(`Wi-Fi check failed: ${err.message}`);
    if (isPermission) {
      console.log(chalk.gray('  Tip: Try running with sudo or check OS Wi-Fi permissions.'));
    }
  }

  console.log('');
  process.exit(status === 'fail' ? 2 : status === 'warn' ? 1 : 0);
}

module.exports = { runWifi };
