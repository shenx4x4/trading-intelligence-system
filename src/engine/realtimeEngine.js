const logger = require('../utils/logger');

class RealtimeEngine {
  constructor(dataFetcher, dataStore, indicatorManager, signalGenerator, lifecycleManager) {
    this.dataFetcher = dataFetcher;
    this.dataStore = dataStore;
    this.indicatorManager = indicatorManager;
    this.signalGenerator = signalGenerator;
    this.lifecycleManager = lifecycleManager;
    this.intervals = [];
  }

  async start(assets) {
    logger.info('Starting Real-time Engine...');
    
    // Initial preload
    await this.preloadAll(assets);
    
    // Start polling/websockets
    assets.forEach(asset => {
      asset.timeframes.forEach(tf => {
        const intervalMs = this.dataFetcher.timeframeToMs(tf);
        
        // Polling for all assets for simplicity in this version
        // In a production system, use WebSockets for crypto
        const interval = setInterval(async () => {
          await this.updateAsset(asset, tf);
        }, Math.max(intervalMs / 2, 5000)); // Poll at half the timeframe or every 5s
        
        this.intervals.push(interval);
      });
    });
  }

  async preloadAll(assets) {
    logger.info('Preloading historical data...');
    for (const asset of assets) {
      for (const tf of asset.timeframes) {
        let candles = [];
        if (asset.type === 'crypto') {
          candles = await this.dataFetcher.fetchCryptoCandles('binance', asset.symbol, tf, undefined, asset.preloadCandles);
        } else if (asset.type === 'stock') {
          candles = await this.dataFetcher.fetchStockCandles(asset.symbol, tf, { period1: '2024-01-01' });
        } else if (asset.type === 'forex') {
          candles = await this.dataFetcher.fetchForexCandles(asset.symbol, tf);
        }
        
        this.dataStore.addCandles(asset.symbol, tf, candles);
        this.indicatorManager.updateIndicators(asset.symbol, tf, this.dataStore.getCandles(asset.symbol, tf));
      }
    }
    
    if (this.lifecycleManager.isWarmupComplete(this.dataStore, assets)) {
      this.lifecycleManager.setStatus('ACTIVE');
    } else {
      this.lifecycleManager.setStatus('WARMUP');
    }
  }

  async updateAsset(asset, tf) {
    let newCandles = [];
    try {
      if (asset.type === 'crypto') {
        newCandles = await this.dataFetcher.fetchCryptoCandles('binance', asset.symbol, tf, undefined, 5);
      } else if (asset.type === 'stock') {
        newCandles = await this.dataFetcher.fetchStockCandles(asset.symbol, tf, { period1: new Date(Date.now() - 3600000).toISOString().split('T')[0] });
      } else if (asset.type === 'forex') {
        newCandles = await this.dataFetcher.fetchForexCandles(asset.symbol, tf);
      }

      if (newCandles.length > 0) {
        this.dataStore.addCandles(asset.symbol, tf, newCandles);
        const allCandles = this.dataStore.getCandles(asset.symbol, tf);
        this.indicatorManager.updateIndicators(asset.symbol, tf, allCandles);
        
        if (this.lifecycleManager.getStatus() === 'ACTIVE') {
          const indicators = this.indicatorManager.getIndicators(asset.symbol, tf);
          this.signalGenerator.generateSignal(asset.symbol, tf, indicators);
        }
      }
    } catch (error) {
      logger.error(`Failed to update ${asset.symbol} ${tf}: ${error.message}`);
    }
  }

  stop() {
    this.intervals.forEach(clearInterval);
    this.intervals = [];
    logger.info('Real-time Engine stopped.');
  }
}

module.exports = RealtimeEngine;
