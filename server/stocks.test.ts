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
});
