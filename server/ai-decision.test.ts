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

describe("AI Decision Router", () => {
  it("should get day trade recommendations", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const recommendations = await caller.aiDecision.getRecommendations({
      strategy: "DAY_TRADE",
    });

    expect(Array.isArray(recommendations)).toBe(true);
    recommendations.forEach((rec) => {
      expect(rec).toHaveProperty("symbol");
      expect(rec).toHaveProperty("action");
      expect(rec).toHaveProperty("confidence");
      expect(rec.type).toBe("DAY_TRADE");
    });
  });

  it("should get long term recommendations", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const recommendations = await caller.aiDecision.getRecommendations({
      strategy: "LONG_TERM",
    });

    expect(Array.isArray(recommendations)).toBe(true);
    recommendations.forEach((rec) => {
      expect(rec.type).toBe("LONG_TERM");
    });
  });

  it(
    "should generate stock analysis using LLM",
    async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const analysis = await caller.aiDecision.getAnalysis({
        symbol: "2330",
      });

      expect(analysis).toHaveProperty("symbol");
      expect(analysis.symbol).toBe("2330");
      expect(analysis).toHaveProperty("analysis");
      expect(analysis).toHaveProperty("timestamp");
      expect(typeof analysis.analysis).toBe("string");
    },
    { timeout: 15000 }
  );
});
