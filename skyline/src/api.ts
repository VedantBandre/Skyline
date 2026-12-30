import { weatherSchema } from "./schemas/weatherSchema.ts";

export class ForecastError extends Error {
  readonly status: number;

  constructor(status: number) {
    super("Forecast unavailable");
    this.status = status;
  }
}

export function shouldRetry(failures: number, error: Error) {
  if (failures > 0) return false;
  return error instanceof ForecastError
    ? error.status >= 500
    : error instanceof TypeError || error.name === "TimeoutError";
}

export async function getForecast(location: string, key: string, signal: AbortSignal) {
  const params = new URLSearchParams({ key, q: location, days: "3" });
  const response = await fetch("https://api.weatherapi.com/v1/forecast.json?" + params, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  });
  if (!response.ok) throw new ForecastError(response.status);
  return weatherSchema.parse(await response.json());
}
