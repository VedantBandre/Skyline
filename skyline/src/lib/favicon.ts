import type { WeatherForecast } from "../schemas/weatherSchema";
import { precipitationType } from "./conditions.ts";
import { localSunTimes } from "./forecast.ts";

type Scene = "rain" | "snow" | "sunrise" | "sunset" | "night" | "spring" | "autumn";
const hour = 60 * 60 * 1000;

export function faviconScene(weather: WeatherForecast, nowMs: number): Scene {
  const { current, location } = weather;
  const precipitation = precipitationType(current.condition.code);
  if (precipitation) return precipitation === "snow" ? "snow" : "rain";

  const { month, time, sunrise, sunset } = localSunTimes(weather, nowMs);
  let morning = time < "12:00";
  if (sunrise !== null && sunset !== null && sunrise < sunset) {
    if (nowMs < sunrise || nowMs >= sunset) return "night";
    const sinceRise = nowMs - sunrise;
    const untilSet = sunset - nowMs;
    morning = sinceRise < untilSet;
    // Keep the first and last hour of daylight even during spring and autumn.
    if (morning && sinceRise < hour) return "sunrise";
    if (!morning && untilSet <= hour) return "sunset";
  } else if (!current.is_day) {
    // Polar days and nights may not have a pair of sunrise/sunset times.
    return "night";
  }

  const south = location.lat < 0;
  if (month >= 3 && month <= 5) return south ? "autumn" : "spring";
  if (month >= 9 && month <= 11) return south ? "spring" : "autumn";
  return morning ? "sunrise" : "sunset";
}
