import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  sendLineNotification,
  syncToGoogleSheets,
  notifyTradingSignal,
  sendDailyReport,
} from "./automation";

// Mock fetch
global.fetch = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  process.env.N8N_LINE_WEBHOOK_URL = "https://n8n.example.com/line";
  process.env.N8N_SHEETS_WEBHOOK_URL = "https://n8n.example.com/sheets";
});

describe("Automation Service", () => {
  it("should send LINE notification successfully", async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      status: 200,
    });

    const result = await sendLineNotification({
      symbol: "2330",
      action: "BUY",
      price: 625,
      confidence: 0.85,
      message: "Strong buy signal detected",
    });

    expect(result.success).toBe(true);
    expect(result.messageId).toBeDefined();
    expect(global.fetch).toHaveBeenCalledWith(
      "https://n8n.example.com/line",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
    );
  });

  it("should handle LINE notification failure", async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });

    const result = await sendLineNotification({
      symbol: "2330",
      action: "BUY",
      price: 625,
      confidence: 0.85,
      message: "Strong buy signal detected",
    });

    expect(result.success).toBe(false);
  });

  it("should sync to Google Sheets successfully", async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      status: 200,
    });

    const result = await syncToGoogleSheets({
      date: "2026-04-24",
      totalTrades: 5,
      winRate: 0.8,
      totalProfit: 1500,
      trades: [
        {
          symbol: "2330",
          entryPrice: 620,
          exitPrice: 630,
          profit: 100,
        },
      ],
    });

    expect(result.success).toBe(true);
    expect(result.sheetId).toBeDefined();
  });

  it("should send trading signal notification", async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      status: 200,
    });

    const result = await notifyTradingSignal(
      "2330",
      "BUY",
      0.9,
      "Price breakout detected"
    );

    expect(result.success).toBe(true);
  });

  it("should send daily performance report", async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      status: 200,
    });

    const result = await sendDailyReport("2026-04-24", {
      totalTrades: 5,
      winRate: 0.8,
      totalProfit: 1500,
      bestTrade: { symbol: "2330", profit: 500 },
      worstTrade: { symbol: "2454", profit: -100 },
    });

    expect(result.success).toBe(true);
  });

  it("should handle missing webhook URLs gracefully", async () => {
    delete process.env.N8N_LINE_WEBHOOK_URL;

    const result = await sendLineNotification({
      symbol: "2330",
      action: "BUY",
      price: 625,
      confidence: 0.85,
      message: "Strong buy signal detected",
    });

    expect(result.success).toBe(false);
  });
});
