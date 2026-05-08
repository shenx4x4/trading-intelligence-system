class DataStore {
  constructor() {
    this.data = {}; // Stores OHLCV data: { symbol: { timeframe: [candle1, candle2, ...] } }
  }

  initializeAsset(symbol, timeframes) {
    if (!this.data[symbol]) {
      this.data[symbol] = {};
    }
    timeframes.forEach(tf => {
      if (!this.data[symbol][tf]) {
        this.data[symbol][tf] = [];
      }
    });
  }

  addCandle(symbol, timeframe, candle) {
    if (!this.data[symbol] || !this.data[symbol][timeframe]) {
      this.initializeAsset(symbol, [timeframe]);
    }
    // Ensure candles are sorted by timestamp (newest last)
    const candles = this.data[symbol][timeframe];
    if (candles.length === 0 || candle.timestamp > candles[candles.length - 1].timestamp) {
      candles.push(candle);
    } else if (candle.timestamp === candles[candles.length - 1].timestamp) {
      // Update existing candle if it's the same timestamp (e.g., real-time update of current candle)
      candles[candles.length - 1] = candle;
    } else {
      // This case should ideally not happen with real-time data, but for historical data,
      // we might need to insert in order or re-sort. For simplicity, we assume data comes in order.
      console.warn(`Out-of-order candle received for ${symbol} ${timeframe}:`, candle);
      // A more robust solution would involve inserting at the correct position or re-sorting
      candles.push(candle); // For now, just push and rely on later sorting if needed
      candles.sort((a, b) => a.timestamp - b.timestamp);
    }
  }

  addCandles(symbol, timeframe, newCandles) {
    if (!this.data[symbol] || !this.data[symbol][timeframe]) {
      this.initializeAsset(symbol, [timeframe]);
    }
    const candles = this.data[symbol][timeframe];
    newCandles.forEach(newCandle => {
      const existingIndex = candles.findIndex(c => c.timestamp === newCandle.timestamp);
      if (existingIndex !== -1) {
        candles[existingIndex] = newCandle; // Update existing candle
      } else {
        candles.push(newCandle); // Add new candle
      }
    });
    candles.sort((a, b) => a.timestamp - b.timestamp); // Ensure sorted by timestamp
  }

  getCandles(symbol, timeframe, limit) {
    const candles = this.data[symbol] && this.data[symbol][timeframe] ? this.data[symbol][timeframe] : [];
    if (limit) {
      return candles.slice(-limit); // Return the latest 'limit' candles
    } else {
      return candles;
    }
  }

  getLatestCandle(symbol, timeframe) {
    const candles = this.getCandles(symbol, timeframe);
    return candles.length > 0 ? candles[candles.length - 1] : null;
  }

  getAllAssets() {
    return Object.keys(this.data);
  }

  getAllTimeframes(symbol) {
    return this.data[symbol] ? Object.keys(this.data[symbol]) : [];
  }
}

module.exports = DataStore;
