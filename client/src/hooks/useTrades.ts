import { trpc } from "@/lib/trpc";

export function useTrades() {
  return trpc.trades.list.useQuery();
}

export function useCreateTrade() {
  const utils = trpc.useUtils();
  
  return trpc.trades.create.useMutation({
    onSuccess: () => {
      utils.trades.list.invalidate();
    },
  });
}

export function useCloseTrade() {
  const utils = trpc.useUtils();
  
  return trpc.trades.close.useMutation({
    onSuccess: () => {
      utils.trades.list.invalidate();
    },
  });
}
