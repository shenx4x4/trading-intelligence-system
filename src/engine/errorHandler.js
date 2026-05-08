const logger = require('../utils/logger');

class ErrorHandler {
  static handle(error, context = '') {
    const message = context ? `[${context}] ${error.message}` : error.message;
    logger.error(message);
    
    // In a real system, you might want to send alerts or log to a file
    if (error.stack) {
      // logger.debug(error.stack);
    }
  }

  static async retry(fn, retries = 3, delay = 1000) {
    try {
      return await fn();
    } catch (error) {
      if (retries <= 0) throw error;
      await new Promise(resolve => setTimeout(resolve, delay));
      return this.retry(fn, retries - 1, delay * 2);
    }
  }
}

module.exports = ErrorHandler;
