#!/usr/bin/env node

import { program } from 'commander';
import chalk from 'chalk';
import { runConnectivity } from '../src/commands/connectivity.js';
import { runSpeedtest } from '../src/commands/speedtest.js';
import { runWifi } from '../src/commands/wifi.js';
import { runPortCheck } from '../src/commands/port.js';
import { runFullCheck } from '../src/commands/check.js';
import { runUi } from '../src/commands/ui.js';
import { printBanner } from '../src/utils/logger.js';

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

program
  .command('ui')
  .description('Launch the netpulse web dashboard (accessible on your LAN)')
  .option('-p, --port <number>', 'Port to run the server on', '3001')
  .action((opts) => runUi(opts));

// Show banner on help
program.addHelpText('beforeAll', () => {
  printBanner();
  return '';
});

// If no command provided, show help (Commander handles --help/--version too)
const args = process.argv.slice(2);
if (args.length === 0) {
  program.outputHelp();
  process.exit(0);
}

program.parse(process.argv);
