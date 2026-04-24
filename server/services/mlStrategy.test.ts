import { describe, it, expect } from "vitest";
import {
  calculateSMA,
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  calculateIndicators,
  generateSignal,
  analyzePortfolio,
  type PriceData,
} from "./mlStrategy";

const mockPriceData: PriceData[] = [
  { timestamp: new Date("2026-04-20"), open: 610, high: 620, low: 605, close: 615, volume: 1000 },
  { timestamp: new Date("2026-04-21"), open: 615, high: 625, low: 610, close: 620, volume: 1200 },
  { timestamp: new Date("2026-04-22"), open: 620, high: 630, low: 615, close: 625, volume: 1500 },
  { timestamp: new Date("2026-04-23"), open: 625, high: 635, low: 620, close: 630, volume: 1800 },
  { timestamp: new Date("2026-04-24"), open: 630, high: 640, low: 625, close: 635, volume: 2000 },
];

describe("ML Strategy Module", () => {
  it("should calculate SMA correctly", () => {
    const prices = [10, 20, 30, 40, 50];
    const sma = calculateSMA(prices, 3);
    expect(sma).toBe(40); // (30 + 40 + 50) / 3
  });

  it("should handle SMA with insufficient data", () => {
    const prices = [10, 20];
    const sma = calculateSMA(prices, 5);
    expect(sma).toBe(0);
  });

  it("should calculate RSI correctly", () => {
    const prices = [44, 44.34, 44.09, 43.61, 44.33, 44.83, 45.1, 45.42, 45.84, 46.08, 45.89, 46.03, 45.61, 46.28, 46.00, 46.00];
    const rsi = calculateRSI(prices, 14);
    expect(rsi).toBeGreaterThan(0);
    expect(rsi).toBeLessThan(100);
  });

  it("should calculate MACD", () => {
    const prices = mockPriceData.map((p) => p.close);
    const macd = calculateMACD(prices);
    expect(typeof macd).toBe("number");
  });

  it("should calculate Bollinger Bands", () => {
    const prices = mockPriceData.map((p) => p.close);
    const bb = calculateBollingerBands(prices);
    expect(bb.upper).toBeGreaterThan(bb.middle);
    expect(bb.middle).toBeGreaterThan(bb.lower);
  });

  it("should calculate all indicators", () => {
    const indicators = calculateIndicators(mockPriceData);
    // SMA20 and SMA50 will be 0 if we have less than 20/50 data points
    expect(indicators.sma20).toBeGreaterThanOrEqual(0);
    expect(indicators.sma50).toBeGreaterThanOrEqual(0);
    expect(indicators.rsi).toBeGreaterThanOrEqual(0);
    expect(indicators.rsi).toBeLessThanOrEqual(100);
    expect(indicators.bollingerBands.upper).toBeGreaterThan(indicators.bollingerBands.lower);
  });

  it("should generate trading signal", () => {
    const indicators = calculateIndicators(mockPriceData);
    const signal = generateSignal("2330", mockPriceData, indicators);

    expect(signal.symbol).toBe("2330");
    expect(["BUY", "SELL", "HOLD"]).toContain(signal.action);
    expect(signal.confidence).toBeGreaterThanOrEqual(0);
    expect(signal.confidence).toBeLessThanOrEqual(1);
    expect(signal.reason).toBeDefined();
  });

  it("should handle empty price data", () => {
    const indicators = calculateIndicators([]);
    const signal = generateSignal("2330", [], indicators);

    expect(signal.action).toBe("HOLD");
    expect(signal.confidence).toBe(0);
    expect(signal.reason).toBe("Insufficient data");
  });

  it("should analyze portfolio", () => {
    const portfolio = [
      { symbol: "2330", priceData: mockPriceData },
      { symbol: "2454", priceData: mockPriceData },
    ];

    const signals = analyzePortfolio(portfolio);

    expect(signals).toHaveLength(2);
    signals.forEach((signal) => {
      expect(["BUY", "SELL", "HOLD"]).toContain(signal.action);
      expect(signal.confidence).toBeGreaterThanOrEqual(0);
      expect(signal.confidence).toBeLessThanOrEqual(1);
    });
  });

  it("should detect overbought condition (RSI > 70)", () => {
    // Create a strongly uptrending price series
    const uptrend = Array.from({ length: 30 }, (_, i) => 100 + i * 2);
    const indicators = calculateIndicators(
      uptrend.map((close, i) => ({
        timestamp: new Date(),
        open: close - 1,
        high: close + 1,
        low: close - 2,
        close,
        volume: 1000,
      }))
    );

    expect(indicators.rsi).toBeGreaterThan(70);
  });

  it("should detect oversold condition (RSI < 30)", () => {
    // Create a strongly downtrending price series
    const downtrend = Array.from({ length: 30 }, (_, i) => 100 - i * 2);
    const indicators = calculateIndicators(
      downtrend.map((close, i) => ({
        timestamp: new Date(),
        open: close + 1,
        high: close + 2,
        low: close - 1,
        close,
        volume: 1000,
      }))
    );

    expect(indicators.rsi).toBeLessThan(30);
  });
});
