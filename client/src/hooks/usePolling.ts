import { useEffect, useRef } from "react";

/**
 * Hook for polling data at regular intervals
 * @param callback - Function to call on each poll
 * @param interval - Polling interval in milliseconds (default: 5000ms)
 * @param enabled - Whether polling is enabled (default: true)
 */
export function usePolling(
  callback: () => void,
  interval: number = 5000,
  enabled: boolean = true
) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Call immediately on mount
    callback();

    // Then set up polling
    intervalRef.current = setInterval(callback, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [callback, interval, enabled]);
}

/**
 * Hook for auto-refetching data with polling
 * @param queryFn - tRPC query function
 * @param interval - Polling interval in milliseconds (default: 5000ms)
 * @param enabled - Whether polling is enabled (default: true)
 */
export function useAutoRefetch(
  queryFn: () => void,
  interval: number = 5000,
  enabled: boolean = true
) {
  usePolling(queryFn, interval, enabled);
}
