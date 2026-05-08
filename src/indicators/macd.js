const { calculateEMASeries } = require('./ema');

/**
 * Moving Average Convergence Divergence (MACD)
 * MACD Line = 12-period EMA - 26-period EMA
 * Signal Line = 9-period EMA of MACD Line
 * Histogram = MACD Line - Signal Line
 */
function calculateMACD(prices, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
  if (prices.length < slowPeriod + signalPeriod) return null;

  const fastEMA = calculateEMASeries(prices, fastPeriod);
  const slowEMA = calculateEMASeries(prices, slowPeriod);

  // Align series lengths (slowEMA will be shorter)
  const offset = slowPeriod - fastPeriod;
  const macdLine = [];
  for (let i = 0; i < slowEMA.length; i++) {
    macdLine.push(fastEMA[i + offset] - slowEMA[i]);
  }

  if (macdLine.length < signalPeriod) return { macd: 0, signal: 0, histogram: 0 };

  const signalLineSeries = calculateEMASeries(macdLine, signalPeriod);
  const signalLine = signalLineSeries[signalLineSeries.length - 1];
  const currentMACD = macdLine[macdLine.length - 1];
  const histogram = currentMACD - signalLine;

  return {
    macd: currentMACD,
    signal: signalLine,
    histogram: histogram,
  };
}

module.exports = calculateMACD;
