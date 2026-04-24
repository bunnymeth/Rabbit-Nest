/**
 * Machine Learning Strategy Module
 * Analyzes price action, volume, and technical indicators for trading signals
 */

export interface PriceData {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicators {
  sma20: number;
  sma50: number;
  rsi: number;
  macd: number;
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
  };
}

export interface TradeSignal {
  symbol: string;
  action: "BUY" | "SELL" | "HOLD";
  confidence: number;
  reason: string;
  indicators: TechnicalIndicators;
  timestamp: Date;
}

/**
 * Calculate Simple Moving Average
 */
export function calculateSMA(prices: number[], period: number): number {
  if (prices.length < period) return 0;
  const sum = prices.slice(-period).reduce((a, b) => a + b, 0);
  return sum / period;
}

/**
 * Calculate Relative Strength Index (RSI)
 */
export function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50;

  const changes = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }

  const gains = changes.filter((c) => c > 0).slice(-period);
  const losses = changes.filter((c) => c < 0).slice(-period);

  const avgGain = gains.length > 0 ? gains.reduce((a, b) => a + b, 0) / period : 0;
  const avgLoss =
    losses.length > 0
      ? Math.abs(losses.reduce((a, b) => a + b, 0)) / period
      : 0;

  if (avgLoss === 0) return avgGain > 0 ? 100 : 0;

  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 */
export function calculateMACD(prices: number[]): number {
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  return ema12 - ema26;
}

/**
 * Calculate Exponential Moving Average
 */
function calculateEMA(prices: number[], period: number): number {
  if (prices.length === 0) return 0;

  const k = 2 / (period + 1);
  let ema = prices[0];

  for (let i = 1; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
  }

  return ema;
}

/**
 * Calculate Bollinger Bands
 */
export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDev: number = 2
): { upper: number; middle: number; lower: number } {
  const sma = calculateSMA(prices, period);

  const recentPrices = prices.slice(-period);
  const variance =
    recentPrices.reduce((sum, price) => sum + Math.pow(price - sma, 2), 0) /
    period;
  const std = Math.sqrt(variance);

  return {
    upper: sma + std * stdDev,
    middle: sma,
    lower: sma - std * stdDev,
  };
}

/**
 * Calculate technical indicators for a given price series
 */
export function calculateIndicators(priceData: PriceData[]): TechnicalIndicators {
  const closes = priceData.map((p) => p.close);

  return {
    sma20: calculateSMA(closes, 20),
    sma50: calculateSMA(closes, 50),
    rsi: calculateRSI(closes),
    macd: calculateMACD(closes),
    bollingerBands: calculateBollingerBands(closes),
  };
}

/**
 * Generate trading signal based on technical analysis
 */
export function generateSignal(
  symbol: string,
  priceData: PriceData[],
  indicators: TechnicalIndicators
): TradeSignal {
  if (priceData.length === 0) {
    return {
      symbol,
      action: "HOLD",
      confidence: 0,
      reason: "Insufficient data",
      indicators,
      timestamp: new Date(),
    };
  }

  const currentPrice = priceData[priceData.length - 1].close;
  const previousPrice = priceData[priceData.length - 2]?.close || currentPrice;

  let action: "BUY" | "SELL" | "HOLD" = "HOLD";
  let confidence = 0;
  let reason = "";

  // RSI-based signals
  if (indicators.rsi < 30) {
    action = "BUY";
    confidence += 0.3;
    reason += "RSI oversold (< 30). ";
  } else if (indicators.rsi > 70) {
    action = "SELL";
    confidence += 0.3;
    reason += "RSI overbought (> 70). ";
  }

  // Price vs Bollinger Bands
  if (currentPrice < indicators.bollingerBands.lower) {
    action = "BUY";
    confidence += 0.25;
    reason += "Price below lower Bollinger Band. ";
  } else if (currentPrice > indicators.bollingerBands.upper) {
    action = "SELL";
    confidence += 0.25;
    reason += "Price above upper Bollinger Band. ";
  }

  // SMA crossover
  if (indicators.sma20 > indicators.sma50 && previousPrice < currentPrice) {
    if (action !== "SELL") {
      action = "BUY";
      confidence += 0.2;
      reason += "SMA20 > SMA50 with uptrend. ";
    }
  } else if (indicators.sma20 < indicators.sma50 && previousPrice > currentPrice) {
    if (action !== "BUY") {
      action = "SELL";
      confidence += 0.2;
      reason += "SMA20 < SMA50 with downtrend. ";
    }
  }

  // MACD signal
  if (indicators.macd > 0 && previousPrice < currentPrice) {
    if (action !== "SELL") {
      action = "BUY";
      confidence += 0.15;
      reason += "MACD positive with uptrend. ";
    }
  } else if (indicators.macd < 0 && previousPrice > currentPrice) {
    if (action !== "BUY") {
      action = "SELL";
      confidence += 0.15;
      reason += "MACD negative with downtrend. ";
    }
  }

  // Normalize confidence to 0-1 range
  confidence = Math.min(confidence, 1);

  if (action === "HOLD") {
    reason = "No clear signal detected";
    confidence = 0.5;
  }

  return {
    symbol,
    action,
    confidence,
    reason: reason.trim(),
    indicators,
    timestamp: new Date(),
  };
}

/**
 * Analyze multiple symbols and generate signals
 */
export function analyzePortfolio(
  portfolio: Array<{ symbol: string; priceData: PriceData[] }>
): TradeSignal[] {
  return portfolio.map(({ symbol, priceData }) => {
    const indicators = calculateIndicators(priceData);
    return generateSignal(symbol, priceData, indicators);
  });
}
