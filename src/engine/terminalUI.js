const chalk = require('chalk');
const { round } = require('../utils/helpers');

class TerminalUI {
  constructor(dataStore, indicatorManager, signalGenerator, lifecycleManager) {
    this.dataStore = dataStore;
    this.indicatorManager = indicatorManager;
    this.signalGenerator = signalGenerator;
    this.lifecycleManager = lifecycleManager;
  }

  start() {
    // Clear screen and start refresh loop
    setInterval(() => {
      this.render();
    }, 1000); // Refresh every second
  }

  render() {
    console.clear();
    console.log(chalk.bold.cyan('=== TRADING INTELLIGENCE SYSTEM ==='));
    console.log(`Status: ${this.getStatusColor(this.lifecycleManager.getStatus())}`);
    console.log(`Time: ${new Date().toLocaleString()}`);
    console.log('-----------------------------------');

    const assets = this.dataStore.getAllAssets();
    assets.forEach(symbol => {
      const timeframes = this.dataStore.getAllTimeframes(symbol);
      timeframes.forEach(tf => {
        const indicators = this.indicatorManager.getIndicators(symbol, tf);
        const signal = this.signalGenerator.lastSignals[symbol] ? this.signalGenerator.lastSignals[symbol][tf] : 'HOLD';
        const latestCandle = this.dataStore.getLatestCandle(symbol, tf);

        if (indicators && latestCandle && indicators.rsi !== null) {
          console.log(chalk.bold(`[${symbol} - ${tf}]`));
          console.log(`Price: ${chalk.yellow(round(latestCandle.close, 2))}`);
          console.log(`RSI: ${this.getRSIColor(indicators.rsi)}`);
          console.log(`EMA: 9(${round(indicators.ema9, 2)}) / 21(${round(indicators.ema21, 2)})`);
          console.log(`MACD: ${round(indicators.macd.histogram, 4)}`);
          console.log(`Signal: ${this.getSignalColor(signal)}`);
          console.log('-----------------------------------');
        }
      });
    });

    this.renderMarketSentiment();
  }

  getStatusColor(status) {
    switch (status) {
      case 'ACTIVE': return chalk.green(status);
      case 'WARMUP': return chalk.yellow(status);
      case 'INIT': return chalk.blue(status);
      default: return status;
    }
  }

  getRSIColor(rsi) {
    const val = round(rsi, 2);
    if (rsi < 30) return chalk.green(val);
    if (rsi > 70) return chalk.red(val);
    return chalk.white(val);
  }

  getSignalColor(signal) {
    switch (signal) {
      case 'BUY': return chalk.bold.green(signal);
      case 'SELL': return chalk.bold.red(signal);
      default: return chalk.gray(signal);
    }
  }

  renderMarketSentiment() {
    const signals = Object.values(this.signalGenerator.lastSignals).flatMap(s => Object.values(s));
    const buyCount = signals.filter(s => s === 'BUY').length;
    const sellCount = signals.filter(s => s === 'SELL').length;

    let sentiment = 'Neutral';
    let color = chalk.gray;

    if (buyCount > sellCount) {
      sentiment = 'Bullish';
      color = chalk.green;
    } else if (sellCount > buyCount) {
      sentiment = 'Bearish';
      color = chalk.red;
    }

    console.log(`Market Sentiment: ${color.bold(sentiment)}`);
  }
}

module.exports = TerminalUI;
