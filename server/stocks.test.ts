import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

function createPublicContext() {
  const ctx: any = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    },
    res: {
      clearCookie: () => {},
    },
  };

  return { ctx };
}

describe("Stocks Router", () => {
  it("should list stocks", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const stocks = await caller.stocks.getList({});

    expect(Array.isArray(stocks)).toBe(true);
    expect(stocks.length).toBeGreaterThan(0);
    
    stocks.forEach((stock) => {
      expect(stock).toHaveProperty("symbol");
      expect(stock).toHaveProperty("name");
      expect(stock).toHaveProperty("price");
      expect(stock).toHaveProperty("change");
    });
  });

  it("should search stocks by symbol", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const stocks = await caller.stocks.getList({
      search: "2330",
    });

    expect(Array.isArray(stocks)).toBe(true);
    if (stocks.length > 0) {
      expect(stocks[0].symbol).toContain("2330");
    }
  });

  it("should search stocks by name", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const stocks = await caller.stocks.getList({
      search: "台積電",
    });

    expect(Array.isArray(stocks)).toBe(true);
    if (stocks.length > 0) {
      expect(stocks[0].name).toContain("台積電");
    }
  });

  it("should get stock detail with chart data", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const detail = await caller.stocks.getDetail({
      symbol: "2330",
    });

    expect(detail).toHaveProperty("symbol");
    expect(detail.symbol).toBe("2330");
    expect(Array.isArray(detail.chartData)).toBe(true);
    expect(detail.chartData.length).toBeGreaterThan(0);
    
    detail.chartData.forEach((point) => {
      expect(point).toHaveProperty("time");
      expect(point).toHaveProperty("price");
      expect(point).toHaveProperty("volume");
    });
  });

  it("should respect limit parameter", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const stocks = await caller.stocks.getList({
      limit: 2,
    });

    expect(stocks.length).toBeLessThanOrEqual(2);
  });

  it("should have valid technical indicators and signals", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const stocks = await caller.stocks.getList({});

    expect(stocks.length).toBeGreaterThan(0);
    
    stocks.forEach((stock: any) => {
      // 驗證基本數據
      expect(stock).toHaveProperty("symbol");
      expect(stock).toHaveProperty("price");
      expect(stock).toHaveProperty("previousClose");
      expect(stock).toHaveProperty("change");
      expect(stock).toHaveProperty("changePercent");
      
      // 驗證信號數據
      expect(stock).toHaveProperty("signal");
      expect(["buy", "sell", "hold"]).toContain(stock.signal);
      
      // 驗證置信度
      expect(stock).toHaveProperty("confidence");
      expect(stock.confidence).toBeGreaterThanOrEqual(0);
      expect(stock.confidence).toBeLessThanOrEqual(1);
      
      // 驗證理由
      expect(stock).toHaveProperty("reason");
      expect(typeof stock.reason).toBe("string");
    });
  });

  it("should calculate correct changePercent", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const stocks = await caller.stocks.getList({});

    expect(stocks.length).toBeGreaterThan(0);
    
    stocks.forEach((stock: any) => {
      // 驗證 changePercent 計算公式：(change / previousClose) * 100
      const calculatedPercent = (stock.change / stock.previousClose) * 100;
      expect(Math.abs(stock.changePercent - calculatedPercent)).toBeLessThan(0.01);
      
      // 驗證正負號一致
      if (stock.change > 0) {
        expect(stock.changePercent).toBeGreaterThan(0);
      } else if (stock.change < 0) {
        expect(stock.changePercent).toBeLessThan(0);
      } else {
        expect(stock.changePercent).toBe(0);
      }
    });
  });

  it("should have consistent signal with technical indicators", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const stocks = await caller.stocks.getList({});

    expect(stocks.length).toBeGreaterThan(0);
    
    stocks.forEach((stock: any) => {
      // 驗證信號不為空
      expect(stock.signal).toBeDefined();
      expect(stock.signal).not.toBeNull();
      
      // 驗證置信度與信號的關係
      if (stock.signal === "hold") {
        // HOLD 信號的置信度通常較低
        expect(stock.confidence).toBeLessThanOrEqual(0.7);
      } else {
        // BUY/SELL 信號的置信度通常較高
        expect(stock.confidence).toBeGreaterThanOrEqual(0.15);
      }
    });
  });
});
