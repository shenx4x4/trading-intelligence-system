/**
 * Volume Analysis
 * Analyzes volume spikes and trends.
 */
function analyzeVolume(candles, period = 20) {
  if (candles.length < period) return null;

  const volumes = candles.slice(-period).map(c => c.volume);
  const avgVolume = volumes.reduce((sum, v) => sum + v, 0) / period;
  const currentVolume = candles[candles.length - 1].volume;

  const volumeRatio = currentVolume / avgVolume;
  const isSpike = volumeRatio > 2.0; // Volume is more than 2x the average

  return {
    currentVolume,
    avgVolume,
    volumeRatio,
    isSpike,
  };
}

module.exports = analyzeVolume;
