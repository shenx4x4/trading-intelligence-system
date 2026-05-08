const DataFetcher = require('./data/dataFetcher');
const DataStore = require('./data/dataStore');
const IndicatorManager = require('./indicators/indicatorManager');
const SignalGenerator = require('./signals/signalGenerator');
const RealtimeEngine = require('./engine/realtimeEngine');
const LifecycleManager = require('./engine/lifecycleManager');
const TerminalUI = require('./engine/terminalUI');
const { assets } = require('./data/assetConfig');
const logger = require('./utils/logger');

async function main() {
  try {
    logger.info('Initializing Trading Intelligence System...');

    // Initialize components
    const dataFetcher = new DataFetcher();
    const dataStore = new DataStore();
    const indicatorManager = new IndicatorManager();
    const signalGenerator = new SignalGenerator();
    const lifecycleManager = new LifecycleManager();
    const terminalUI = new TerminalUI(dataStore, indicatorManager, signalGenerator, lifecycleManager);
    const realtimeEngine = new RealtimeEngine(dataFetcher, dataStore, indicatorManager, signalGenerator, lifecycleManager);

    // Start UI
    terminalUI.start();

    // Start Real-time Engine
    await realtimeEngine.start(assets);

    // Handle graceful shutdown
    process.on('SIGINT', () => {
      logger.info('Shutting down...');
      realtimeEngine.stop();
      process.exit(0);
    });

  } catch (error) {
    logger.error(`System initialization failed: ${error.message}`);
    process.exit(1);
  }
}

main();
