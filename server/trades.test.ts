import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

type AuthenticatedUser = {
  id: number;
  openId: string;
  email: string | null;
  name: string | null;
  loginMethod: string | null;
  role: "admin" | "user";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
};

function createAuthContext() {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: any = {
    user,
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

describe("Trades Router", () => {
  it("should list trades for authenticated user", async () => {
    // Note: This test requires a database connection. In CI/test environment,
    // ensure DATABASE_URL is set or mock the database.
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const trades = await caller.trades.list();

    expect(Array.isArray(trades)).toBe(true);
    if (trades.length > 0) {
      expect(trades[0]).toHaveProperty("symbol");
      expect(trades[0]).toHaveProperty("entryPrice");
      expect(trades[0]).toHaveProperty("status");
    }
  });

  it("should create a new trade", async () => {
    // Note: In production, this would persist to database
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.trades.create({
      symbol: "2330",
      entryPrice: 625,
      quantity: 10,
      type: "LONG",
    });

    expect(result).toHaveProperty("id");
    expect(result.symbol).toBe("2330");
    expect(result.entryPrice).toBe(625);
    expect(result.status).toBe("OPEN");
  });

  it("should close a trade", async () => {
    // Note: In production, this would update the database
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.trades.close({
      tradeId: "test-id",
      exitPrice: 630,
    });

    expect(result.success).toBe(true);
  });
});
