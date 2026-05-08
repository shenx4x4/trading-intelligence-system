const chalk = require("chalk");

const log = console.log;

const logger = {
  info: (message) => {
    log(chalk.blue(`[INFO] ${new Date().toISOString()} ${message}`));
  },
  warn: (message) => {
    log(chalk.yellow(`[WARN] ${new Date().toISOString()} ${message}`));
  },
  error: (message) => {
    log(chalk.red(`[ERROR] ${new Date().toISOString()} ${message}`));
  },
  debug: (message) => {
    log(chalk.gray(`[DEBUG] ${new Date().toISOString()} ${message}`));
  },
  success: (message) => {
    log(chalk.green(`[SUCCESS] ${new Date().toISOString()} ${message}`));
  },
  // For UI updates, without timestamp or specific tag
  ui: (message) => {
    log(message);
  }
};

module.exports = logger;
