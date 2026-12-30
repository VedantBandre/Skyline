import { useQuery } from "@tanstack/react-query";
import { getForecast, shouldRetry } from "../api";

const refreshInterval = 5 * 60 * 1000;

export function useWeather(location: string) {
  return useQuery({
    queryKey: ["forecast", location],
    queryFn: ({ signal }) => getForecast(location, import.meta.env.VITE_API_KEY ?? "", signal),
    staleTime: refreshInterval,
    refetchInterval: refreshInterval,
    gcTime: refreshInterval * 2,
    retry: shouldRetry,
  });
}
