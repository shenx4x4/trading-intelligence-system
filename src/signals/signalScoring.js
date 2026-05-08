const { SIGNAL_TYPE } = require('../utils/constants');

function calculateSignalScore(indicators) {
  if (!indicators || !indicators.rsi || !indicators.macd || !indicators.ema9 || !indicators.ema21) {
    return { type: SIGNAL_TYPE.HOLD, score: 0 };
  }

  let bullishScore = 0;
  let bearishScore = 0;
  const maxScore = 100;

  // RSI Scoring (Weight: 30)
  if (indicators.rsi < 30) bullishScore += 30;
  else if (indicators.rsi > 70) bearishScore += 30;
  else if (indicators.rsi < 45) bullishScore += 10;
  else if (indicators.rsi > 55) bearishScore += 10;

  // EMA Crossover (Weight: 30)
  if (indicators.ema9 > indicators.ema21) bullishScore += 30;
  else bearishScore += 30;

  // MACD Scoring (Weight: 30)
  if (indicators.macd.histogram > 0) bullishScore += 20;
  else bearishScore += 20;
  if (indicators.macd.macd > indicators.macd.signal) bullishScore += 10;
  else bearishScore += 10;

  // Volume Scoring (Weight: 10)
  if (indicators.volume && indicators.volume.isSpike) {
    if (indicators.lastPrice > indicators.ema9) bullishScore += 10;
    else bearishScore += 10;
  }

  if (bullishScore > bearishScore && bullishScore >= 60) {
    return { type: SIGNAL_TYPE.BUY, score: bullishScore };
  } else if (bearishScore > bullishScore && bearishScore >= 60) {
    return { type: SIGNAL_TYPE.SELL, score: bearishScore };
  } else {
    return { type: SIGNAL_TYPE.HOLD, score: Math.max(bullishScore, bearishScore) };
  }
}

module.exports = calculateSignalScore;
