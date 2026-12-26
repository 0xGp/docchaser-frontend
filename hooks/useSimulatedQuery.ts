"use client";

import { keepPreviousData, useQuery, type QueryKey } from "@tanstack/react-query";
import { simulatedFetchDelay, sleep } from "@/lib/delay";

export function useSimulatedQuery<T>(queryKey: QueryKey, loader: () => T, enabled = true) {
  return useQuery({
    queryKey,
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      await sleep(simulatedFetchDelay());
      return loader();
    },
  });
}
