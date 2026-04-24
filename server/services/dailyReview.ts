import { invokeLLM } from "../_core/llm";
import { sendDailyReport } from "./automation";

interface TradeData {
  symbol: string;
  entryPrice: number;
  exitPrice: number;
  profit: number;
  profitRate: number;
  entryTime: Date;
  exitTime?: Date;
}

interface DailyReviewData {
  date: string;
  trades: TradeData[];
  totalProfit: number;
  winRate: number;
  bestTrade: TradeData | null;
  worstTrade: TradeData | null;
}

/**
 * Generate AI-powered daily review report
 */
export async function generateDailyReview(data: DailyReviewData): Promise<string> {
  try {
    const prompt = `
Based on the following trading performance data for ${data.date}, provide a comprehensive daily review and insights:

Trading Statistics:
- Total Trades: ${data.trades.length}
- Win Rate: ${(data.winRate * 100).toFixed(1)}%
- Total Profit/Loss: $${data.totalProfit.toFixed(2)}
- Best Trade: ${data.bestTrade ? `${data.bestTrade.symbol} (+$${data.bestTrade.profit.toFixed(2)})` : "N/A"}
- Worst Trade: ${data.worstTrade ? `${data.worstTrade.symbol} (-$${Math.abs(data.worstTrade.profit).toFixed(2)})` : "N/A"}

Trades Details:
${data.trades
  .map(
    (t) =>
      `- ${t.symbol}: Entry $${t.entryPrice.toFixed(2)} → Exit $${t.exitPrice.toFixed(2)} | Profit $${t.profit.toFixed(2)} (${t.profitRate.toFixed(2)}%)`
  )
  .join("\n")}

Please provide:
1. Summary of today's trading performance
2. Key patterns and observations
3. What went well today
4. Areas for improvement
5. Recommendations for tomorrow
6. Risk management insights

Format the response in Traditional Chinese with clear sections.
    `.trim();

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an expert trading analyst. Provide insightful, actionable daily trading reviews based on performance data.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    const reviewText = typeof content === "string" ? content : "Unable to generate review";
    return reviewText;
  } catch (error) {
    console.error("[DailyReview] Error generating review:", error);
    throw error;
  }
}

/**
 * Analyze trading patterns and generate insights
 */
export async function analyzeTradingPatterns(
  trades: TradeData[]
): Promise<{
  bestTimeOfDay: string;
  averageHoldTime: number;
  profitableSymbols: string[];
  riskSymbols: string[];
}> {
  try {
    // Calculate best time of day
    const timeDistribution = trades.reduce(
      (acc, trade) => {
        const hour = new Date(trade.entryTime).getHours();
        acc[hour] = (acc[hour] || 0) + 1;
        return acc;
      },
      {} as Record<number, number>
    );

    const bestHour = Object.entries(timeDistribution).sort(
      ([, a], [, b]) => b - a
    )[0]?.[0];

    // Calculate average hold time
    const holdTimes = trades
      .filter((t) => t.exitTime)
      .map(
        (t) =>
          (new Date(t.exitTime!).getTime() - new Date(t.entryTime).getTime()) /
          (1000 * 60)
      ); // in minutes
    const averageHoldTime =
      holdTimes.length > 0
        ? holdTimes.reduce((a, b) => a + b, 0) / holdTimes.length
        : 0;

    // Identify profitable and risky symbols
    const symbolStats = trades.reduce(
      (acc, trade) => {
        if (!acc[trade.symbol]) {
          acc[trade.symbol] = { profits: [], losses: [] };
        }
        if (trade.profit > 0) {
          acc[trade.symbol].profits.push(trade.profit);
        } else {
          acc[trade.symbol].losses.push(Math.abs(trade.profit));
        }
        return acc;
      },
      {} as Record<string, { profits: number[]; losses: number[] }>
    );

    const profitableSymbols = Object.entries(symbolStats)
      .filter(([, stats]) => stats.profits.length > stats.losses.length)
      .map(([symbol]) => symbol);

    const riskSymbols = Object.entries(symbolStats)
      .filter(([, stats]) => stats.losses.length > stats.profits.length)
      .map(([symbol]) => symbol);

    return {
      bestTimeOfDay: bestHour ? `${bestHour}:00` : "N/A",
      averageHoldTime: Math.round(averageHoldTime),
      profitableSymbols,
      riskSymbols,
    };
  } catch (error) {
    console.error("[DailyReview] Error analyzing patterns:", error);
    throw error;
  }
}

/**
 * Execute daily review and send notifications
 */
export async function executeDailyReview(data: DailyReviewData): Promise<{
  success: boolean;
  review?: string;
  patterns?: Awaited<ReturnType<typeof analyzeTradingPatterns>>;
}> {
  try {
    // Generate AI review
    const review = await generateDailyReview(data);

    // Analyze patterns
    const patterns = await analyzeTradingPatterns(data.trades);

    // Send notifications
    await sendDailyReport(data.date, {
      totalTrades: data.trades.length,
      winRate: data.winRate,
      totalProfit: data.totalProfit,
      bestTrade: data.bestTrade
        ? { symbol: data.bestTrade.symbol, profit: data.bestTrade.profit }
        : { symbol: "N/A", profit: 0 },
      worstTrade: data.worstTrade
        ? { symbol: data.worstTrade.symbol, profit: data.worstTrade.profit }
        : { symbol: "N/A", profit: 0 },
    });

    return {
      success: true,
      review,
      patterns,
    };
  } catch (error) {
    console.error("[DailyReview] Error executing daily review:", error);
    return {
      success: false,
    };
  }
}
