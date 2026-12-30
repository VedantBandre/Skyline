import type { Page } from "@playwright/test";

const midnight = Date.parse("2026-01-19T23:00:00Z");
export const observation = Date.parse("2026-01-20T22:15:00Z");
const condition = { code: 1072 };

export const fixture = {
  location: { name: "Saarbrücken", tz_id: "Europe/Berlin", lat: 49.23, lon: 7 },
  current: {
    last_updated_epoch: observation / 1000, condition, temp_c: -12, is_day: 0,
    precip_mm: 0.25, gust_kph: 127,
    wind_kph: 108, wind_degree: 45, wind_dir: "NE", pressure_mb: 1014, humidity: 99,
    cloud: 100, feelslike_c: -21, dewpoint_c: -13.1, vis_km: 3, uv: 0,
  },
  forecast: {
    forecastday: [0, 1, 2].map(day => ({
      date: "2026-01-" + (20 + day),
      astro: { sunrise: "08:19 AM", sunset: "05:10 PM" },
      day: {
        mintemp_c: -16, maxtemp_c: -10, condition,
        daily_chance_of_rain: 0, daily_chance_of_snow: 100,
      },
      hour: Array.from({ length: 24 }, (_, i) => ({
        time_epoch: midnight / 1000 + (24 * day + i) * 3600,
        is_day: Number(i >= 8 && i < 17), condition, temp_c: -13, precip_mm: 0.4,
        chance_of_rain: 70, chance_of_snow: 0, gust_kph: 116, wind_kph: 80, wind_degree: 270,
        wind_dir: "W", pressure_mb: 1002, cloud: 50, vis_km: 5, uv: 0, dewpoint_c: i - 16,
      })),
    })),
  },
};

export async function preparePage(page: Page) {
  await page.clock.setFixedTime(observation);
  await page.route("https://**/*", route => route.abort());
  await page.route("https://**.maptiler.com/**", route => route.fulfill({
    json: { version: 8, sources: {}, layers: [] },
  }));
}
