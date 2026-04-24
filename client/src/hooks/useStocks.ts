import { trpc } from "@/lib/trpc";

export function useStocks(search?: string) {
  return trpc.stocks.getList.useQuery({
    search,
    limit: 10,
  });
}

export function useStockDetail(symbol: string) {
  return trpc.stocks.getDetail.useQuery({
    symbol,
  });
}
