'use strict';

import FastSpeedtest from 'fast-speedtest-api';
import chalk from 'chalk';
import { createSpinner } from '../utils/spinner.js';
import {
  printSectionHeader,
  printSuccess,
  printWarning,
  printError,
  printTable,
  printJsonOutput,
  formatMbps,
  statusBadge,
} from '../utils/logger.js';

async function runSpeedtest(opts = {}) {
  if (!opts.json) {
    printSectionHeader('Speed Test');
    console.log(chalk.gray('  This may take 20–40 seconds...'));
  }

  const spinner = opts.json ? null : createSpinner('Running speed test...');
  if (spinner) spinner.start();

  let status = 'ok';

  try {
    const speedtest = new FastSpeedtest({
      token: 'YXNkZmFzZGxmbnNkYWZoYXNkZmhrYWxm',
      verbose: false,
      timeout: 10000,
      https: true,
      urlCount: 5,
      bufferSize: 8,
      unit: FastSpeedtest.UNITS.Mbps,
    });

    const download = await speedtest.getSpeed();

    if (spinner) spinner.stop();

    if (download < 5) status = 'warn';
    if (download < 1) status = 'fail';

    if (opts.json) {
      printJsonOutput({
        command: 'speed',
        status,
        download: `${download.toFixed(2)} Mbps`,
      });
      process.exit(status === 'fail' ? 2 : status === 'warn' ? 1 : 0);
      return;
    }

    console.log('');
    printTable(
      ['Metric', 'Value', 'Status'],
      [
        ['Download', formatMbps(download), statusBadge(download >= 25 ? 'ok' : download >= 5 ? 'warn' : 'fail')],
      ]
    );

    if (status === 'ok')        printSuccess('Speed test complete. Connection looks healthy.');
    else if (status === 'warn') printWarning('Speed test complete. Connection is below recommended speeds.');
    else                        printError('Speed test complete. Connection is critically slow.');

  } catch (err) {
    if (spinner) spinner.stop();
    status = 'fail';

    if (opts.json) {
      printJsonOutput({ command: 'speed', status: 'fail', error: err.message });
      process.exit(2);
      return;
    }

    printError(`Speed test failed: ${err.message}`);
  }

  console.log('');
  process.exit(status === 'fail' ? 2 : status === 'warn' ? 1 : 0);
}

export { runSpeedtest };