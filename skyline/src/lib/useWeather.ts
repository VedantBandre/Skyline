import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getForecast, shouldRetry } from "../api";
import { isRecent, readForecast, saveForecast } from "./savedForecast";
import { useClock } from "./useClock";
import { useOnline } from "./useOnline";

const refreshInterval = 5 * 60 * 1000;

export function useWeather(location: string) {
  const query = useQuery({
    queryKey: ["forecast", location],
    queryFn: ({ signal }) => getForecast(location, import.meta.env.VITE_API_KEY ?? "", signal),
    staleTime: refreshInterval,
    refetchInterval: refreshInterval,
    gcTime: refreshInterval * 2,
    retry: shouldRetry,
  });

  const { data } = query;
  useEffect(() => {
    if (data) saveForecast(location, data);
  }, [location, data]);

  // Keep the dated notice through reconnects and retries, without flashing it
  // on normal online launches or during the five-minute background refresh.
  const online = useOnline();
  const [interrupted, setInterrupted] = useState(false);
  const stale = !online || query.isError || (interrupted && query.isStale);
  if (interrupted !== stale) setInterrupted(stale);

  const restore = stale && !data;
  const saved = useMemo(() => restore ? readForecast(location) : undefined, [restore, location]);
  const forecast = data ?? saved;
  const now = useClock(forecast);
  const visible = forecast && (!stale || isRecent(forecast, now)) ? forecast : undefined;
  return { query, online, stale, now, data: visible };
}
