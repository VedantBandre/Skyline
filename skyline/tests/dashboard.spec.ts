import { expect, test } from "@playwright/test";

const midnight = Date.parse("2026-01-19T23:00:00Z");
const observation = Date.parse("2026-01-20T22:15:00Z");
const condition = { code: 1072 };

const fixture = {
  location: { name: "Saarbrücken", tz_id: "Europe/Berlin", lat: 49.23, lon: 7 },
  current: {
    last_updated_epoch: observation / 1000, condition, temp_c: -12, is_day: 0,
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
        chance_of_rain: 70, chance_of_snow: 0, gust_kph: 116,
      })),
    })),
  },
};

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(observation);
  await page.route("https://**/*", route => route.abort());
  await page.route("https://**.maptiler.com/**", route => route.fulfill({
    json: { version: 8, sources: {}, layers: [] },
  }));
});

test("city-local midnight, keyboard selection and bilingual layouts", async ({ page }) => {
  let requests = 0;
  await page.route("https://api.weatherapi.com/**", route => {
    requests++;
    return route.fulfill({ json: fixture });
  });
  await page.goto("/");
  const hours = page.locator(".hourly-forecast-item");
  await expect(hours).toHaveCount(24);
  await expect(hours.first()).toContainText("Jetzt");
  await hours.first().press("ArrowRight");
  await expect(hours.nth(1)).toBeFocused();
  await expect(page.locator(".hour-details")).toContainText("Morgen 00:00");

  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [844, 390], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const [lang, theme] of [["de", "dark"], ["en", "light"]]) {
      for (const value of [lang, theme]) {
        await page.locator("label").filter({ has: page.locator('input[value="' + value + '"]') }).click();
      }
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(hours.nth(1)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".details h2")).toHaveText(lang === "en" ? "More Details" : "Weitere Details");
      if (lang === "en") {
        await expect(page.locator(".hourly h2")).toHaveText("Next 24 Hours");
        await expect(page.locator(".hour-details")).toContainText("Patches Of Freezing Drizzle Nearby");
        await expect(page.locator(".current-stats")).toContainText("Feels Like");
        await expect(page.locator(".hour-details")).toContainText("km/h");
      }
      await page.evaluate(() => document.fonts.ready);
      const splitWords = await page.locator(".condition-label [aria-hidden]").evaluate(el => {
        const words = [...(el.textContent ?? "").matchAll(/\p{Letter}+/gu)];
        return words.filter(word => {
          const range = document.createRange();
          range.setStart(el.firstChild!, word.index);
          range.setEnd(el.firstChild!, word.index + word[0].length);
          return range.getClientRects().length > 1;
        }).map(word => word[0]);
      });
      expect(splitWords).toEqual([]);
      const overflow = await page.evaluate(() => {
        const elements = document.querySelectorAll("header, .weather-card, .daily-forecast-row, .hour-details, .current-stats");
        return [document.documentElement, ...elements]
          .filter(el => el.scrollWidth > el.clientWidth + 1)
          .map(el => el.className || el.nodeName);
      });
      expect(overflow, String(width) + "px " + lang).toEqual([]);
    }
  }
  expect(requests).toBe(1);
});

test("a rate-limited request can be retried without losing controls", async ({ page }) => {
  let requests = 0;
  await page.route("https://api.weatherapi.com/**", route =>
    ++requests === 1 ? route.fulfill({ status: 429 }) : route.fulfill({ json: fixture }));
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText("Zu viele Anfragen");
  await page.getByRole("button", { name: "Erneut versuchen" }).click();
  await expect(page.locator(".daily-forecast-row")).toHaveCount(3);
  expect(requests).toBe(2);
});
