#!/usr/bin/env node

'use strict';

const { program } = require('commander');
const chalk = require('chalk');
const { runConnectivity } = require('../src/commands/connectivity');
const { runSpeedtest } = require('../src/commands/speedtest');
const { runWifi } = require('../src/commands/wifi');
const { runPortCheck } = require('../src/commands/port');
const { runFullCheck } = require('../src/commands/check');
const { printBanner } = require('../src/utils/logger');

program
  .name('netpulse')
  .description(chalk.cyan('Network diagnostics CLI — connectivity, speed, Wi-Fi, and ports'))
  .version('1.0.0');

program
  .command('check')
  .description('Run full network diagnostics (all checks)')
  .option('--json', 'Output results as JSON')
  .action((opts) => runFullCheck(opts));

program
  .command('ping [host]')
  .description('Check latency and packet loss to a host (default: 1.1.1.1)')
  .option('-c, --count <number>', 'Number of ping attempts', '5')
  .option('--json', 'Output results as JSON')
  .action((host, opts) => runConnectivity(host || '1.1.1.1', opts));

program
  .command('speed')
  .description('Run a download/upload speed test')
  .option('--json', 'Output results as JSON')
  .action((opts) => runSpeedtest(opts));

program
  .command('wifi')
  .description('Show Wi-Fi signal strength and connection info')
  .option('--json', 'Output results as JSON')
  .action((opts) => runWifi(opts));

program
  .command('port <host> <port>')
  .description('Check if a host:port is reachable')
  .option('-t, --timeout <ms>', 'Connection timeout in ms', '3000')
  .option('--json', 'Output results as JSON')
  .action((host, port, opts) => runPortCheck(host, port, opts));

// Show banner on help
program.addHelpText('beforeAll', () => {
  printBanner();
  return '';
});

program.parse(process.argv);

if (!process.argv.slice(2).length) {
  printBanner();
  program.outputHelp();
}
