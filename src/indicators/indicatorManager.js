const calculateRSI = require('./rsi');
const { calculateEMA } = require('./ema');
const calculateMACD = require('./macd');
const analyzeVolume = require('./volumeAnalysis');
const { DEFAULT_INDICATOR_PERIODS } = require('../utils/constants');

class IndicatorManager {
  constructor() {
    this.results = {}; // { symbol: { timeframe: { rsi, ema9, ema21, macd, volume } } }
  }

  updateIndicators(symbol, timeframe, candles) {
    if (candles.length < 30) return; // Need enough data

    const prices = candles.map(c => c.close);
    
    if (!this.results[symbol]) this.results[symbol] = {};
    
    this.results[symbol][timeframe] = {
      rsi: calculateRSI(prices, DEFAULT_INDICATOR_PERIODS.RSI),
      ema9: calculateEMA(prices, DEFAULT_INDICATOR_PERIODS.EMA_SHORT),
      ema21: calculateEMA(prices, DEFAULT_INDICATOR_PERIODS.EMA_LONG),
      macd: calculateMACD(prices, DEFAULT_INDICATOR_PERIODS.MACD_FAST, DEFAULT_INDICATOR_PERIODS.MACD_SLOW, DEFAULT_INDICATOR_PERIODS.MACD_SIGNAL),
      volume: analyzeVolume(candles),
      lastPrice: prices[prices.length - 1],
      timestamp: candles[candles.length - 1].timestamp
    };
  }

  getIndicators(symbol, timeframe) {
    return this.results[symbol] ? this.results[symbol][timeframe] : null;
  }
}

module.exports = IndicatorManager;
