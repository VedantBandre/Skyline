import type { ForecastHour } from "./forecast";

export const overlays = ["tmp2m", "precip", "pressure", "wind"] as const;
export type MapType = typeof overlays[number];

// WeatherAPI tiles are published on the UTC hour. For a future local hour
// with a fractional UTC offset, choose the tile within that hour.
export function overlayEpoch(nowMs: number, hour?: ForecastHour) {
  const now = nowMs / 1000;
  return hour && hour.time_epoch > now
    ? Math.ceil(hour.time_epoch / 3600) * 3600
    : Math.floor(now / 3600) * 3600;
}

export function overlayTimestamp(epoch: number) {
  return new Date(epoch * 1000).toISOString().slice(0, 13).replace(/[-T]/g, "");
}
