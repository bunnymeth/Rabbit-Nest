import { trpc } from "@/lib/trpc";

export function useAIRecommendations(strategy: "DAY_TRADE" | "LONG_TERM" = "DAY_TRADE") {
  return trpc.aiDecision.getRecommendations.useQuery({
    strategy,
  });
}

export function useStockAnalysis(symbol: string) {
  return trpc.aiDecision.getAnalysis.useQuery({
    symbol,
  });
}
