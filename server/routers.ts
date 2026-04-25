import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { invokeLLM } from "./_core/llm";
import { mlStrategyRouter } from "./routers/mlStrategy";
import { papersRouter } from "./routers/papers";
import { calculateIndicators, generateSignal, type PriceData } from "./services/mlStrategy";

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
        // 生成歷史價格數據用於技術指標計算
        const generateHistoricalPrices = (currentPrice: number, symbol: string): PriceData[] => {
          const prices: PriceData[] = [];
          let price = currentPrice - 50; // 從低於當前價格開始
          const now = new Date();
          
          for (let i = 0; i < 100; i++) {
            const timestamp = new Date(now.getTime() - (100 - i) * 60 * 1000); // 過去 100 分鐘
            price += Math.random() * 10 - 3; // 隨機波動
            const high = price + Math.random() * 2;
            const low = price - Math.random() * 2;
            
            prices.push({
              timestamp,
              open: price,
              high: Math.max(price, high),
              low: Math.min(price, low),
              close: price,
              volume: Math.floor(Math.random() * 1000000) + 100000,
            });
          }
          return prices;
        };

        // 修正：使用 mlStrategy 生成基於技術指標的真實信號
        // 添加產業分類和市值信息用於熱力圖視覺化
        const mockStocks = [
          { id: 1, symbol: "2330", name: "台積電", industry: "半導體", marketCap: 18500000000, price: 625.0, previousClose: 622.5, change: 2.5, changePercent: 0.40, volume: 45200000, amplitude: 2.5, timestamp: new Date().toISOString() },
          { id: 2, symbol: "2454", name: "聯發科", industry: "半導體", marketCap: 8200000000, price: 1285.0, previousClose: 1300.0, change: -15.0, changePercent: -1.15, volume: 12800000, amplitude: 1.8, timestamp: new Date().toISOString() },
          { id: 3, symbol: "2412", name: "中華電", industry: "電信", marketCap: 1200000000, price: 35.5, previousClose: 35.2, change: 0.3, changePercent: 0.85, volume: 8500000, amplitude: 1.2, timestamp: new Date().toISOString() },
          { id: 4, symbol: "1303", name: "南亞", industry: "塑膠", marketCap: 850000000, price: 98.5, previousClose: 95.5, change: 3.0, changePercent: 3.14, volume: 5200000, amplitude: 3.5, timestamp: new Date().toISOString() },
          { id: 5, symbol: "3008", name: "聯發科", industry: "半導體", marketCap: 8200000000, price: 1285.0, previousClose: 1300.0, change: -15.0, changePercent: -1.15, volume: 12800000, amplitude: 2.1, timestamp: new Date().toISOString() },
          { id: 6, symbol: "2498", name: "宏達電", industry: "電子", marketCap: 450000000, price: 78.5, previousClose: 80.6, change: -2.1, changePercent: -2.60, volume: 5670000, amplitude: 3.1, timestamp: new Date().toISOString() },
          { id: 7, symbol: "2317", name: "鴻海", industry: "電子", marketCap: 2100000000, price: 32.5, previousClose: 31.3, change: 1.2, changePercent: 3.83, volume: 8920000, amplitude: 4.2, timestamp: new Date().toISOString() },
          { id: 8, symbol: "2303", name: "華碩", industry: "電子", marketCap: 1800000000, price: 285.0, previousClose: 290.0, change: -5.0, changePercent: -1.72, volume: 9870000, amplitude: 2.8, timestamp: new Date().toISOString() },
          { id: 9, symbol: "2357", name: "宏碁", industry: "電子", marketCap: 650000000, price: 28.0, previousClose: 27.2, change: 0.8, changePercent: 2.94, volume: 7650000, amplitude: 3.5, timestamp: new Date().toISOString() },
          { id: 10, symbol: "2382", name: "廣達", industry: "電子", marketCap: 1950000000, price: 95.5, previousClose: 98.7, change: -3.2, changePercent: -3.24, volume: 6540000, amplitude: 3.8, timestamp: new Date().toISOString() },
        ];

        // 為每個股票生成基於技術指標的信號
        const stocksWithSignals = mockStocks.map(stock => {
          const priceData = generateHistoricalPrices(stock.price, stock.symbol);
          const indicators = calculateIndicators(priceData);
          const tradeSignal = generateSignal(stock.symbol, priceData, indicators);
          
          const signalValue = tradeSignal.action === "BUY" ? "buy" : tradeSignal.action === "SELL" ? "sell" : "hold";
          return {
            ...stock,
            signal: signalValue,
            confidence: tradeSignal.confidence,
            reason: tradeSignal.reason,
          };
        });
        
        const resultStocks = stocksWithSignals;

        if (input.search) {
          return resultStocks.filter(s =>
            s.symbol.includes(input.search!) || s.name.includes(input.search!)
          ).slice(0, input.limit);
        }

        return resultStocks.slice(0, input.limit);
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
