import ora from 'ora';
import chalk from 'chalk';

export function createSpinner(text) {
  return ora({
    text: chalk.gray(text),
    spinner: 'dots',
    color: 'cyan',
  });
}
