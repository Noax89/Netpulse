'use strict';

const speedTest = require('speedtest-net');
const chalk = require('chalk');
const { createSpinner } = require('../utils/spinner.js');
const {
  printSectionHeader,
  printSuccess,
  printWarning,
  printError,
  printTable,
  printJsonOutput,
  formatMbps,
  statusBadge,
} = require('../utils/logger.js');

async function runSpeedtest(opts = {}) {
  if (!opts.json) {
    printSectionHeader('Speed Test');
    console.log(chalk.gray('  This may take 20–40 seconds...'));
  }

  const spinner = opts.json ? null : createSpinner('Running speed test...');
  if (spinner) spinner.start();

  let result;
  let status = 'ok';

  try {
    result = await speedTest({ acceptLicense: true, acceptGdpr: true });

    const download = result.download.bandwidth / 125000; // bytes/s → Mbps
    const upload = result.upload.bandwidth / 125000;
    const ping = result.ping.latency;
    const jitter = result.ping.jitter;
    const server = result.server;
    const isp = result.isp;

    if (download < 5 || upload < 2) status = 'warn';
    if (download < 1) status = 'fail';

    if (spinner) spinner.stop();

    if (opts.json) {
      printJsonOutput({
        command: 'speed',
        status,
        isp,
        server: `${server.name}, ${server.location}`,
        download: `${download.toFixed(2)} Mbps`,
        upload: `${upload.toFixed(2)} Mbps`,
        ping: `${ping.toFixed(1)}ms`,
        jitter: `${jitter.toFixed(1)}ms`,
      });
      process.exit(status === 'fail' ? 2 : status === 'warn' ? 1 : 0);
      return;
    }

    console.log('');
    printTable(
      ['Metric', 'Value', 'Status'],
      [
        ['ISP',         chalk.white(isp), ''],
        ['Server',      chalk.white(`${server.name}, ${server.location}`), ''],
        ['Download',    formatMbps(download), statusBadge(download >= 25 ? 'ok' : download >= 5 ? 'warn' : 'fail')],
        ['Upload',      formatMbps(upload),   statusBadge(upload >= 10 ? 'ok' : upload >= 2 ? 'warn' : 'fail')],
        ['Ping',        chalk.white(`${ping.toFixed(1)}ms`), ''],
        ['Jitter',      chalk.white(`${jitter.toFixed(1)}ms`), ''],
      ]
    );

    if (status === 'ok') printSuccess(`Speed test complete. Connection looks healthy.`);
    else if (status === 'warn') printWarning(`Speed test complete. Connection is below recommended speeds.`);
    else printError(`Speed test complete. Connection is critically slow.`);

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

module.exports = { runSpeedtest };
