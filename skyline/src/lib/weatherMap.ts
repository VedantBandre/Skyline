import type { ForecastHour } from "./forecast";

export const overlays = ["tmp2m", "precip", "pressure", "wind"] as const;
export type Overlay = typeof overlays[number];

export const pinMetrics = [
  { label: "feelsLike", field: "feelslike_c", unit: " °C" },
  { label: "rainChance", field: "chance_of_rain", unit: " %" },
  { label: "snowChance", field: "chance_of_snow", unit: " %" },
  { label: "humidity", field: "humidity", unit: " %" },
  { label: "cloudCover", field: "cloud", unit: " %" },
  { label: "gusts", field: "gust_kph", unit: " km/h" },
  { label: "uvIndex", field: "uv", unit: "" },
  { label: "visibility", field: "vis_km", unit: " km" },
  { label: "dewPoint", field: "dewpoint_c", unit: " °C" },
] as const satisfies readonly { label: string; field: keyof ForecastHour; unit: string }[];

export type PinMetric = typeof pinMetrics[number];
export type MapType = Overlay | PinMetric["label"];

export function isOverlay(mode: MapType): mode is Overlay {
  return overlays.some(layer => layer === mode);
}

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
