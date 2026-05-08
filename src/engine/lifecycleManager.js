const { SYSTEM_STATUS } = require('../utils/constants');
const logger = require('../utils/logger');

class LifecycleManager {
  constructor() {
    this.status = SYSTEM_STATUS.INIT;
    this.startTime = Date.now();
  }

  setStatus(newStatus) {
    if (this.status !== newStatus) {
      logger.info(`System status changed: ${this.status} -> ${newStatus}`);
      this.status = newStatus;
    }
  }

  getStatus() {
    return this.status;
  }

  isWarmupComplete(dataStore, assets) {
    // Check if all assets have enough candles preloaded
    for (const asset of assets) {
      for (const tf of asset.timeframes) {
        const candles = dataStore.getCandles(asset.symbol, tf);
        if (candles.length < 100) {
          return false;
        }
      }
    }
    return true;
  }
}

module.exports = LifecycleManager;
