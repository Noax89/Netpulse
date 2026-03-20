'use strict';

const ora = require('ora');
const chalk = require('chalk');

function createSpinner(text) {
  return ora({
    text: chalk.gray(text),
    spinner: 'dots',
    color: 'cyan',
  });
}

module.exports = { createSpinner };
