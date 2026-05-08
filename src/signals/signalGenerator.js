const calculateSignalScore = require('./signalScoring');
const SignalCooldown = require('./signalCooldown');
const { SIGNAL_TYPE } = require('../utils/constants');

class SignalGenerator {
  constructor() {
    this.cooldownManager = new SignalCooldown(300000); // 5 minutes cooldown
    this.lastSignals = {}; // { symbol: { timeframe: signalType } }
  }

  generateSignal(symbol, timeframe, indicators) {
    if (!indicators) return null;

    const result = calculateSignalScore(indicators);
    const currentTimestamp = Date.now();

    // Only trigger if signal changed or cooldown passed
    const lastSignal = this.lastSignals[symbol] ? this.lastSignals[symbol][timeframe] : null;
    const isNewSignal = result.type !== lastSignal;
    const canTrigger = this.cooldownManager.canTrigger(symbol, timeframe, currentTimestamp);

    if (isNewSignal && canTrigger && result.type !== SIGNAL_TYPE.HOLD) {
      this.cooldownManager.updateLastTrigger(symbol, timeframe, currentTimestamp);
      if (!this.lastSignals[symbol]) this.lastSignals[symbol] = {};
      this.lastSignals[symbol][timeframe] = result.type;
      return result;
    }

    // If no new signal, return current state but marked as not "new"
    return { ...result, isNew: false };
  }
}

module.exports = SignalGenerator;
