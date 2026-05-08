const ccxt = require('ccxt');
const yahooFinance = require('yahoo-finance2').default;

class DataFetcher {
  constructor() {
    this.exchanges = {};
  }

  async fetchCryptoCandles(exchangeId, symbol, timeframe, since, limit) {
    if (!this.exchanges[exchangeId]) {
      this.exchanges[exchangeId] = new ccxt[exchangeId]();
    }
    try {
      const ohlcv = await this.exchanges[exchangeId].fetchOHLCV(symbol, timeframe, since, limit);
      return ohlcv.map(candle => this.normalizeCandle(candle, symbol, timeframe, 'crypto'));
    } catch (error) {
      console.error(`Error fetching crypto candles for ${symbol} on ${exchangeId}:`, error.message);
      return [];
    }
  }

  async fetchStockCandles(symbol, timeframe, queryOptions) {
    try {
      // yahoo-finance2 timeframes are different, need mapping
      let interval;
      switch (timeframe) {
        case '1m': interval = '1m'; break;
        case '5m': interval = '5m'; break;
        case '15m': interval = '15m'; break;
        default: interval = '1h'; // Default to 1 hour if not specified
      }

      const result = await yahooFinance.chart(symbol, { interval, ...queryOptions });
      if (result && result.indicators && result.indicators.quote && result.indicators.quote[0]) {
        const quotes = result.indicators.quote[0];
        const timestamps = result.timestamp;
        const ohlcv = timestamps.map((ts, i) => [
          ts * 1000, // Convert to milliseconds
          quotes.open[i],
          quotes.high[i],
          quotes.low[i],
          quotes.close[i],
          quotes.volume[i],
        ]);
        return ohlcv.map(candle => this.normalizeCandle(candle, symbol, timeframe, 'stock'));
      } else {
        console.warn(`No OHLCV data found for stock ${symbol} with timeframe ${timeframe}`);
        return [];
      }
    } catch (error) {
      console.error(`Error fetching stock candles for ${symbol}:`, error.message);
      return [];
    }
  }

  async fetchForexCandles(symbol, timeframe, queryOptions) {
    // Placeholder for Forex data fetching
    // In a real system, you would integrate a Forex API here (e.g., OANDA, FXCM, Alpha Vantage)
    console.warn(`Forex data fetching for ${symbol} is not implemented. Using dummy data.`);
    // Return dummy data for now
    const dummyCandle = (timestamp) => ({
      timestamp: timestamp,
      open: 1.0800 + Math.random() * 0.001,
      high: 1.0805 + Math.random() * 0.001,
      low: 1.0795 - Math.random() * 0.001,
      close: 1.0800 + Math.random() * 0.001,
      volume: 100000 + Math.random() * 50000,
      symbol: symbol,
      timeframe: timeframe,
      type: 'forex',
    });

    const now = Date.now();
    const candles = [];
    const intervalMs = this.timeframeToMs(timeframe);
    for (let i = 0; i < 200; i++) {
      candles.unshift(dummyCandle(now - (i * intervalMs)));
    }
    return candles;
  }

  normalizeCandle(candle, symbol, timeframe, type) {
    // CCXT OHLCV format: [timestamp, open, high, low, close, volume]
    return {
      timestamp: candle[0],
      open: candle[1],
      high: candle[2],
      low: candle[3],
      close: candle[4],
      volume: candle[5],
      symbol: symbol,
      timeframe: timeframe,
      type: type,
    };
  }

  timeframeToMs(timeframe) {
    const unit = timeframe.slice(-1);
    const value = parseInt(timeframe.slice(0, -1));
    switch (unit) {
      case 'm': return value * 60 * 1000;
      case 'h': return value * 60 * 60 * 1000;
      case 'd': return value * 24 * 60 * 60 * 1000;
      default: return 60 * 1000; // Default to 1 minute
    }
  }
}

module.exports = DataFetcher;
