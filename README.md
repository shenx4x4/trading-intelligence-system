# Trading Intelligence System

A real-time multi-asset trading intelligence system built from scratch in Node.js, designed for Termux.

## Features

- **Multi-Asset Support:** Crypto (BTC/USDT, ETH/USDT), Stocks (AAPL), and Forex (EUR/USD).
- **Modular Architecture:** Clean separation of data, indicators, signals, and engine layers.
- **Custom Indicators:** RSI, EMA, MACD, and Volume analysis implemented from scratch.
- **Scoring-based Signals:** Intelligent BUY/SELL/HOLD decision system with confidence scores.
- **Real-time Engine:** Efficient data polling and update mechanism.
- **Terminal UI:** Clean CLI dashboard for real-time monitoring.
- **Lifecycle Management:** Clear states (INIT, WARMUP, ACTIVE) for robust operation.

## Installation

1. Clone the repository or copy the files.
2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

Start the system:
```bash
npm start
```

## Project Structure

- `/src/data`: Data fetching, normalization, and storage.
- `/src/indicators`: Custom technical indicator implementations.
- `/src/signals`: Signal generation and scoring logic.
- `/src/engine`: Core system logic, lifecycle, real-time engine, and UI.
- `/src/utils`: Logging, constants, and helper functions.

## Architecture

For a detailed explanation of the system architecture, see [trading_system_architecture.md](./trading_system_architecture.md).

## License

MIT
