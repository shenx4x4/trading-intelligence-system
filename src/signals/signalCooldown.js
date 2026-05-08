class SignalCooldown {
  constructor(cooldownMs = 60000) { // Default 1 minute cooldown
    this.cooldowns = {}; // { symbol: { timeframe: lastSignalTimestamp } }
    this.cooldownMs = cooldownMs;
  }

  canTrigger(symbol, timeframe, currentTimestamp) {
    if (!this.cooldowns[symbol]) this.cooldowns[symbol] = {};
    const lastTrigger = this.cooldowns[symbol][timeframe] || 0;
    return (currentTimestamp - lastTrigger) >= this.cooldownMs;
  }

  updateLastTrigger(symbol, timeframe, timestamp) {
    if (!this.cooldowns[symbol]) this.cooldowns[symbol] = {};
    this.cooldowns[symbol][timeframe] = timestamp;
  }
}

module.exports = SignalCooldown;
