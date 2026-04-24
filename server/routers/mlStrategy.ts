import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  calculateIndicators,
  generateSignal,
  analyzePortfolio,
  type PriceData,
} from "../services/mlStrategy";

export const mlStrategyRouter = router({
  /**
   * Calculate technical indicators for a stock
   */
  calculateIndicators: publicProcedure
    .input(
      z.object({
        priceData: z.array(
          z.object({
            timestamp: z.date(),
            open: z.number(),
            high: z.number(),
            low: z.number(),
            close: z.number(),
            volume: z.number(),
          })
        ),
      })
    )
    .query(({ input }) => {
      return calculateIndicators(input.priceData as PriceData[]);
    }),

  /**
   * Generate trading signal for a stock
   */
  generateSignal: publicProcedure
    .input(
      z.object({
        symbol: z.string(),
        priceData: z.array(
          z.object({
            timestamp: z.date(),
            open: z.number(),
            high: z.number(),
            low: z.number(),
            close: z.number(),
            volume: z.number(),
          })
        ),
      })
    )
    .query(({ input }) => {
      const indicators = calculateIndicators(input.priceData as PriceData[]);
      return generateSignal(input.symbol, input.priceData as PriceData[], indicators);
    }),

  /**
   * Analyze portfolio and generate signals for multiple stocks
   */
  analyzePortfolio: publicProcedure
    .input(
      z.object({
        portfolio: z.array(
          z.object({
            symbol: z.string(),
            priceData: z.array(
              z.object({
                timestamp: z.date(),
                open: z.number(),
                high: z.number(),
                low: z.number(),
                close: z.number(),
                volume: z.number(),
              })
            ),
          })
        ),
      })
    )
    .query(({ input }) => {
      return analyzePortfolio(
        input.portfolio.map((item) => ({
          symbol: item.symbol,
          priceData: item.priceData as PriceData[],
        }))
      );
    }),
});
