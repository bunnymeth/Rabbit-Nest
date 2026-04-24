import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { invokeLLM } from "./_core/llm";
import { mlStrategyRouter } from "./routers/mlStrategy";
import { papersRouter } from "./routers/papers";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Stock Market Data
  stocks: router({
    getList: publicProcedure
      .input(z.object({
        search: z.string().optional(),
        limit: z.number().default(10),
      }))
      .query(async ({ input }) => {
        // Mock data - in production, integrate with real Taiwan stock API
        const mockStocks = [
          { id: 1, symbol: "2330", name: "台積電", price: 625.0, change: 2.5, volume: "45.2M", pe: 18.5 },
          { id: 2, symbol: "2454", name: "聯發科", price: 1285.0, change: -1.2, volume: "12.8M", pe: 22.3 },
          { id: 3, symbol: "2412", name: "中華電", price: 35.5, change: 0.8, volume: "8.5M", pe: 15.2 },
          { id: 4, symbol: "1303", name: "南亞", price: 98.5, change: 3.1, volume: "5.2M", pe: 12.1 },
          { id: 5, symbol: "3008", name: "聯發科", price: 1285.0, change: -1.2, volume: "12.8M", pe: 22.3 },
        ];

        if (input.search) {
          return mockStocks.filter(s =>
            s.symbol.includes(input.search!) || s.name.includes(input.search!)
          ).slice(0, input.limit);
        }

        return mockStocks.slice(0, input.limit);
      }),

    getDetail: publicProcedure
      .input(z.object({ symbol: z.string() }))
      .query(async ({ input }) => {
        // Mock chart data
        return {
          symbol: input.symbol,
          chartData: [
            { time: "09:00", price: 620, volume: 1200 },
            { time: "10:00", price: 615, volume: 1500 },
            { time: "11:00", price: 625, volume: 1800 },
            { time: "12:00", price: 628, volume: 1400 },
            { time: "13:00", price: 632, volume: 2000 },
            { time: "14:00", price: 625, volume: 1600 },
            { time: "15:00", price: 630, volume: 1900 },
          ],
        };
      }),
  }),

  // AI Decision Making
  aiDecision: router({
    getRecommendations: protectedProcedure
      .input(z.object({
        strategy: z.enum(["DAY_TRADE", "LONG_TERM"]).default("DAY_TRADE"),
      }))
      .query(async ({ input, ctx }) => {
        // Mock recommendations - in production, use ML model
        const recommendations = [
          {
            symbol: "2330",
            name: "台積電",
            action: "BUY" as const,
            confidence: 0.92,
            reason: "突破上升趨勢線，成交量放大，技術面強勢",
            target: 650,
            current: 625,
            type: "DAY_TRADE" as const,
          },
          {
            symbol: "2454",
            name: "聯發科",
            action: "SELL" as const,
            confidence: 0.85,
            reason: "高位震盪，成交量萎縮，空頭信號明顯",
            target: 1200,
            current: 1285,
            type: "LONG_TERM" as const,
          },
        ];

        return recommendations.filter(r => r.type === input.strategy);
      }),

    getAnalysis: protectedProcedure
      .input(z.object({ symbol: z.string() }))
      .query(async ({ input, ctx }) => {
        // Use LLM to generate analysis
        try {
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: "You are a professional stock market analyst. Provide concise, actionable analysis.",
              },
              {
                role: "user",
                content: `Analyze stock ${input.symbol} for trading recommendation. Consider technical indicators, volume, and market sentiment. Provide a brief analysis in Traditional Chinese.`,
              },
            ],
          });

          return {
            symbol: input.symbol,
            analysis: response.choices[0]?.message.content || "Analysis unavailable",
            timestamp: new Date(),
          };
        } catch (error) {
          return {
            symbol: input.symbol,
            analysis: "Unable to generate analysis at this time",
            timestamp: new Date(),
          };
        }
      }),
  }),

  // Trading Records
  trades: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) {
        return [];
      }

      try {
        // In production, query from database
        // const trades = await db.select().from(tradesTable).where(eq(tradesTable.userId, ctx.user.id));
        // return trades;

        // Mock data for now
        return [
          {
            id: "1",
            symbol: "2330",
            name: "台積電",
            entryDate: new Date("2026-04-20"),
            entryPrice: 620,
            exitDate: new Date("2026-04-21"),
            exitPrice: 625,
            quantity: 10,
            profit: 50,
            profitRate: 0.81,
            status: "CLOSED" as const,
            type: "LONG" as const,
          },
        ];
      } catch (error) {
        console.error("Failed to fetch trades:", error);
        return [];
      }
    }),

    create: protectedProcedure
      .input(z.object({
        symbol: z.string(),
        entryPrice: z.number(),
        quantity: z.number(),
        type: z.enum(["LONG", "SHORT"]),
      }))
      .mutation(async ({ input, ctx }) => {
        // In production, save to database
        return {
          id: Math.random().toString(36).substr(2, 9),
          ...input,
          entryDate: new Date(),
          status: "OPEN" as const,
        };
      }),

    close: protectedProcedure
      .input(z.object({
        tradeId: z.string(),
        exitPrice: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        // In production, update database
        return {
          success: true,
          message: "Trade closed successfully",
        };
      }),
  }),

  // ArXiv Papers (legacy - use arxiv router instead)
  papers: router({
    search: publicProcedure
      .input(z.object({
        query: z.string().optional(),
        category: z.string().optional(),
        limit: z.number().default(10),
      }))
      .query(async ({ input }) => {
        // Mock papers - in production, integrate with ArXiv API
        const mockPapers = [
          {
            id: "1",
            title: "Deep Learning for Stock Market Prediction: A Systematic Review",
            authors: "Zhang et al., 2024",
            date: "2024-03-15",
            category: "Machine Learning",
            summary: "本論文綜合評估深度學習在股票市場預測中的應用",
            url: "https://arxiv.org/abs/2403.12345",
            relevance: 0.95,
          },
          {
            id: "2",
            title: "Reinforcement Learning for Algorithmic Trading",
            authors: "Chen & Liu, 2024",
            date: "2024-02-20",
            category: "Reinforcement Learning",
            summary: "探討強化學習在自動交易策略中的應用",
            url: "https://arxiv.org/abs/2402.54321",
            relevance: 0.88,
          },
        ];

        return mockPapers.slice(0, input.limit);
      }),
  }),

  // Daily Review & Performance
  performance: router({
    getDailySummary: protectedProcedure.query(async ({ ctx }) => {
      return {
        date: new Date(),
        totalTrades: 4,
        winRate: 75,
        totalProfit: 150,
        averageProfit: 37.5,
        bestTrade: 100,
        worstTrade: -25,
      };
    }),

    generateDailyReport: protectedProcedure.mutation(async ({ ctx }) => {
      try {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "You are a professional trading coach. Generate a concise daily performance review.",
            },
            {
              role: "user",
              content: "Generate a daily trading performance review for today. Include analysis of wins/losses, key insights, and recommendations for tomorrow. Write in Traditional Chinese.",
            },
          ],
        });

        return {
          success: true,
          report: response.choices[0]?.message.content || "Report generation failed",
          timestamp: new Date(),
        };
      } catch (error) {
        return {
          success: false,
          report: "Unable to generate report",
          timestamp: new Date(),
        };
      }
    }),
  }),

  // User Preferences & Settings
  preferences: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return {
        userId: ctx.user.id,
        lineNotificationEnabled: true,
        googleSheetsSync: false,
        dailyReviewTime: "15:30",
        maxPositions: 5,
        stopLossPercent: 2,
        profitTargetPercent: 5,
      };
    }),

    update: protectedProcedure
      .input(z.object({
        lineNotificationEnabled: z.boolean().optional(),
        googleSheetsSync: z.boolean().optional(),
        dailyReviewTime: z.string().optional(),
        maxPositions: z.number().optional(),
        stopLossPercent: z.number().optional(),
        profitTargetPercent: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // In production, save to database
        return {
          success: true,
          message: "Preferences updated",
        };
      }),
  }),

  // Machine Learning Strategy
  mlStrategy: mlStrategyRouter,

  // ArXiv Papers
  arxiv: papersRouter,

  // Notifications
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return [
        {
          id: "1",
          type: "SIGNAL",
          title: "新交易信號",
          message: "台積電出現強勢買入信號",
          timestamp: new Date(),
          read: false,
        },
      ];
    }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.string() }))
      .mutation(async ({ input, ctx }) => {
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
