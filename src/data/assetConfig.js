module.exports = {
  assets: [
    {
      symbol: 'BTC/USDT',
      type: 'crypto',
      exchange: 'binance',
      timeframes: ['1m', '5m', '15m'],
      preloadCandles: 200,
    },
    {
      symbol: 'ETH/USDT',
      type: 'crypto',
      exchange: 'binance',
      timeframes: ['1m', '5m', '15m'],
      preloadCandles: 200,
    },
    {
      symbol: 'AAPL',
      type: 'stock',
      timeframes: ['1m', '5m', '15m'],
      preloadCandles: 200,
    },
    {
      symbol: 'EUR/USD',
      type: 'forex',
      timeframes: ['1m', '5m', '15m'],
      preloadCandles: 200,
    },
  ],
  // Add any other global data layer configurations here
};
