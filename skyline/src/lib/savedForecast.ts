import { weatherSchema, type WeatherForecast } from "../schemas/weatherSchema.ts";

const key = "skyline.forecast.v1";
const day = 24 * 60 * 60 * 1000;

export function isRecent(forecast: WeatherForecast, now: number) {
  const age = now - forecast.current.last_updated_epoch * 1000;
  return age >= 0 && age < day;
}

// Store one validated forecast, keyed by the exact city or map pin the user
// requested. The provider can return the same town for two different pins.
export function saveForecast(location: string, data: WeatherForecast) {
  try {
    localStorage.setItem(key, JSON.stringify({ location, data }));
  } catch { /* The in-memory forecast still works if storage is blocked or full. */ }
}

export function readForecast(location: string) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return;
    const saved = JSON.parse(raw);
    const forecast = weatherSchema.safeParse(saved?.data);
    if (!forecast.success || !isRecent(forecast.data, Date.now())) {
      localStorage.removeItem(key);
      return;
    }
    if (saved.location === location) return forecast.data;
  } catch { /* Storage might be unavailable or contain incomplete JSON. */ }
}
