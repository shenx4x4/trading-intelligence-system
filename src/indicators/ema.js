/**
 * Exponential Moving Average (EMA)
 * Formula: EMA = (Price - EMA_previous) * Multiplier + EMA_previous
 * Multiplier = 2 / (Period + 1)
 */
function calculateEMA(prices, period) {
  if (prices.length < period) return null;

  const multiplier = 2 / (period + 1);
  
  // Start with SMA as the first EMA value
  let ema = prices.slice(0, period).reduce((sum, val) => sum + val, 0) / period;

  // Calculate EMA for the rest of the prices
  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema;
  }

  return ema;
}

// Function to calculate a series of EMA values (useful for MACD)
function calculateEMASeries(prices, period) {
  if (prices.length < period) return [];

  const multiplier = 2 / (period + 1);
  const emaSeries = [];
  
  let ema = prices.slice(0, period).reduce((sum, val) => sum + val, 0) / period;
  emaSeries.push(ema);

  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema;
    emaSeries.push(ema);
  }

  return emaSeries;
}

module.exports = { calculateEMA, calculateEMASeries };
