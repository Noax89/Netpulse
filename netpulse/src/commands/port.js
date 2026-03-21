'use strict';

const net = require('net');
const chalk = require('chalk');
const { createSpinner } = require('../utils/spinner.js');
const {
  printSectionHeader,
  printSuccess,
  printError,
  printTable,
  printJsonOutput,
  statusBadge,
} = require('../utils/logger.js');

function checkPort(host, port, timeout) {
  return new Promise((resolve) => {
    const start = Date.now();
    const socket = new net.Socket();

    socket.setTimeout(timeout);

    socket.on('connect', () => {
      const duration = Date.now() - start;
      socket.destroy();
      resolve({ open: true, duration });
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve({ open: false, duration: timeout, reason: 'timeout' });
    });

    socket.on('error', (err) => {
      socket.destroy();
      resolve({ open: false, duration: Date.now() - start, reason: err.code || err.message });
    });

    socket.connect(parseInt(port, 10), host);
  });
}

// Well-known port names
const PORT_NAMES = {
  21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS',
  80: 'HTTP', 110: 'POP3', 143: 'IMAP', 443: 'HTTPS', 465: 'SMTPS',
  587: 'SMTP (TLS)', 993: 'IMAPS', 995: 'POP3S', 3306: 'MySQL',
  5432: 'PostgreSQL', 6379: 'Redis', 8080: 'HTTP Alt', 8443: 'HTTPS Alt',
  27017: 'MongoDB', 3000: 'Dev Server', 5000: 'Dev Server',
};

async function runPortCheck(host, port, opts = {}) {
  const timeout = parseInt(opts.timeout || 3000, 10);
  const portNum = parseInt(port, 10);
  const portLabel = PORT_NAMES[portNum] ? `${port} (${PORT_NAMES[portNum]})` : port;

  if (!opts.json) {
    printSectionHeader(`Port Check → ${host}:${portLabel}`);
  }

  if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
    if (opts.json) {
      printJsonOutput({ command: 'port', status: 'fail', error: 'Invalid port number. Must be 1–65535.' });
    } else {
      printError('Invalid port number. Must be between 1 and 65535.');
    }
    process.exit(2);
    return;
  }

  const spinner = opts.json ? null : createSpinner(`Checking ${host}:${port}...`);
  if (spinner) spinner.start();

  const result = await checkPort(host, portNum, timeout);

  if (spinner) spinner.stop();

  const status = result.open ? 'ok' : 'fail';

  if (opts.json) {
    printJsonOutput({
      command: 'port',
      status,
      host,
      port: portNum,
      service: PORT_NAMES[portNum] || null,
      open: result.open,
      responseTime: result.open ? `${result.duration}ms` : null,
      reason: result.reason || null,
    });
    process.exit(result.open ? 0 : 2);
    return;
  }

  console.log('');
  printTable(
    ['Property', 'Value', 'Status'],
    [
      ['Host',          chalk.white(host), ''],
      ['Port',          chalk.white(portLabel), statusBadge(status)],
      ['Reachable',     result.open ? chalk.green('Yes') : chalk.red('No'), ''],
      ['Response Time', result.open ? chalk.white(`${result.duration}ms`) : chalk.gray('N/A'), ''],
      ['Reason',        result.reason ? chalk.yellow(result.reason) : chalk.gray('—'), ''],
    ]
  );

  if (result.open) {
    printSuccess(`Port ${portNum} on ${host} is open and accepting connections.`);
  } else {
    printError(`Port ${portNum} on ${host} is closed or unreachable (${result.reason || 'no response'}).`);
  }

  console.log('');
  process.exit(result.open ? 0 : 2);
}

module.exports = { runPortCheck };
