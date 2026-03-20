'use strict';

const chalk = require('chalk');
const Table = require('cli-table3');

function printBanner() {
  console.log('');
  console.log(chalk.cyan.bold('  ███╗   ██╗███████╗████████╗██████╗ ██╗   ██╗██╗     ███████╗███████╗'));
  console.log(chalk.cyan.bold('  ████╗  ██║██╔════╝╚══██╔══╝██╔══██╗██║   ██║██║     ██╔════╝██╔════╝'));
  console.log(chalk.cyan.bold('  ██╔██╗ ██║█████╗     ██║   ██████╔╝██║   ██║██║     ███████╗█████╗  '));
  console.log(chalk.cyan.bold('  ██║╚██╗██║██╔══╝     ██║   ██╔═══╝ ██║   ██║██║     ╚════██║██╔══╝  '));
  console.log(chalk.cyan.bold('  ██║ ╚████║███████╗   ██║   ██║     ╚██████╔╝███████╗███████║███████╗'));
  console.log(chalk.cyan.bold('  ╚═╝  ╚═══╝╚══════╝   ╚═╝   ╚═╝      ╚═════╝ ╚══════╝╚══════╝╚══════╝'));
  console.log(chalk.gray('                        Network Diagnostics CLI v1.0.0'));
  console.log('');
}

function printSectionHeader(title) {
  console.log('');
  console.log(chalk.cyan('┌─────────────────────────────────────────┐'));
  console.log(chalk.cyan('│ ') + chalk.white.bold(title.padEnd(41)) + chalk.cyan('│'));
  console.log(chalk.cyan('└─────────────────────────────────────────┘'));
}

function printSuccess(msg) {
  console.log(chalk.green('  ✔ ') + chalk.white(msg));
}

function printError(msg) {
  console.log(chalk.red('  ✖ ') + chalk.white(msg));
}

function printWarning(msg) {
  console.log(chalk.yellow('  ⚠ ') + chalk.white(msg));
}

function printInfo(msg) {
  console.log(chalk.blue('  ℹ ') + chalk.white(msg));
}

function printTable(headers, rows) {
  const table = new Table({
    head: headers.map(h => chalk.cyan.bold(h)),
    style: {
      head: [],
      border: ['gray'],
    },
    chars: {
      top: '─', 'top-mid': '┬', 'top-left': '┌', 'top-right': '┐',
      bottom: '─', 'bottom-mid': '┴', 'bottom-left': '└', 'bottom-right': '┘',
      left: '│', 'left-mid': '├', mid: '─', 'mid-mid': '┼',
      right: '│', 'right-mid': '┤', middle: '│'
    }
  });

  rows.forEach(row => table.push(row));
  console.log(table.toString());
}

function statusBadge(status) {
  switch (status) {
    case 'ok':      return chalk.bgGreen.black(' OK ');
    case 'warn':    return chalk.bgYellow.black(' WARN ');
    case 'fail':    return chalk.bgRed.white(' FAIL ');
    default:        return chalk.bgGray.white(' UNKNOWN ');
  }
}

function formatMs(ms) {
  if (ms === null || ms === undefined) return chalk.gray('N/A');
  if (ms < 50)  return chalk.green(`${ms.toFixed(1)}ms`);
  if (ms < 150) return chalk.yellow(`${ms.toFixed(1)}ms`);
  return chalk.red(`${ms.toFixed(1)}ms`);
}

function formatMbps(mbps) {
  if (mbps === null || mbps === undefined) return chalk.gray('N/A');
  const val = `${mbps.toFixed(2)} Mbps`;
  if (mbps >= 50)  return chalk.green(val);
  if (mbps >= 10)  return chalk.yellow(val);
  return chalk.red(val);
}

function formatSignal(dbm) {
  if (dbm === null || dbm === undefined) return chalk.gray('N/A');
  if (dbm >= -50) return chalk.green(`${dbm} dBm (Excellent)`);
  if (dbm >= -60) return chalk.green(`${dbm} dBm (Good)`);
  if (dbm >= -70) return chalk.yellow(`${dbm} dBm (Fair)`);
  return chalk.red(`${dbm} dBm (Weak)`);
}

function printJsonOutput(data) {
  console.log(JSON.stringify(data, null, 2));
}

module.exports = {
  printBanner,
  printSectionHeader,
  printSuccess,
  printError,
  printWarning,
  printInfo,
  printTable,
  statusBadge,
  formatMs,
  formatMbps,
  formatSignal,
  printJsonOutput,
};
