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
        chance_of_rain: 70, chance_of_snow: 0, gust_kph: 116, humidity: i + 10,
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
      await expect(page.locator(".daily h2")).toHaveText(lang === "en" ? "Daily Forecast" : "Tagesvorhersage");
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

test("map overlays and pin humidity follow the selected hour across local midnight", async ({ page }) => {
  const tileOrigin = "https://weathermaps.weatherapi.com";
  const tile = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1" />';
  const tilePaths: string[] = [];
  let forecastRequests = 0;
  await page.route("https://api.weatherapi.com/**", route => {
    forecastRequests++;
    return route.fulfill({ json: fixture });
  });
  await page.route(tileOrigin + "/**", route => {
    tilePaths.push(new URL(route.request().url()).pathname);
    return route.fulfill({ contentType: "image/svg+xml", body: tile });
  });

  const expectFrameAtNativeZoom = async (timestamp: string) => {
    const path = "/tmp2m/tiles/" + timestamp + "/6/";
    await expect.poll(() => tilePaths.some(tile => tile.startsWith(path))).toBe(true);
    const tiles = page.locator('img[src^="' + tileOrigin + path + '"]');
    await expect(tiles.first()).toHaveClass(/leaflet-tile-loaded/);
    await expect.poll(() => tiles.evaluateAll(images =>
      images.length > 0 && images.every(image => (image as HTMLImageElement).naturalWidth === 1),
    )).toBe(true);
    return page.locator(".leaflet-tile-container").filter({ has: tiles });
  };

  await page.goto("/");
  const hours = page.locator(".hourly-forecast-item");
  await expect(hours).toHaveCount(24);
  await page.locator(".map-panel").scrollIntoViewIfNeeded();
  await expectFrameAtNativeZoom("2026012022");

  await hours.nth(1).click();
  await expect(hours.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".hour-details")).toContainText("Morgen 00:00");
  const midnightLayer = await expectFrameAtNativeZoom("2026012023");

  await page.getByRole("button", { name: "Vergrößern", exact: true }).click();
  await expect.poll(() => midnightLayer.evaluate(layer =>
    new DOMMatrixReadOnly(getComputedStyle(layer).transform).m11,
  )).toBe(2);

  await hours.nth(2).click();
  await expect(hours.nth(2)).toHaveAttribute("aria-pressed", "true");
  await expectFrameAtNativeZoom("2026012100");
  expect(tilePaths.every(path => path.split("/")[4] === "6")).toBe(true);

  const regionalTileCount = tilePaths.length;
  await page.getByRole("combobox", { name: "Kartentyp" }).click();
  await page.getByRole("option", { name: "Luftfeuchte", exact: true }).click();
  const pin = page.locator(".map-pin-forecast");
  const mapTime = page.locator(".map-time");
  await expect(pin).toContainText(/11\s*%/);
  await expect(mapTime).toContainText("01:00");
  await expect(page.locator(".map-legend")).toHaveCount(0);
  await expect(page.locator('img[src^="' + tileOrigin + '/"]')).toHaveCount(0);

  await page.locator("label").filter({ has: page.locator('input[value="en"]') }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(hours.nth(2)).toHaveAttribute("aria-pressed", "true");
  await expect(mapTime).toContainText("01:00");
  await expect(pin).toContainText(/11\s*%/);

  await mapTime.getByRole("button", { name: "Now", exact: true }).click();
  await expect(hours.first()).toHaveAttribute("aria-pressed", "true");
  await expect(pin).toContainText(/33\s*%/);
  expect(tilePaths).toHaveLength(regionalTileCount);
  expect(forecastRequests).toBe(1);
});

test("missing tiles and pin readings leave other map modes usable at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.route("https://api.weatherapi.com/**", route => route.fulfill({ json: fixture }));
  await page.goto("/");
  const map = page.locator(".map-panel");
  await map.scrollIntoViewIfNeeded();
  await expect(map.getByRole("status")).toHaveText("Kartenebene nicht verfügbar");

  const modes = page.getByRole("combobox", { name: "Kartentyp" });
  await modes.click();
  await page.getByRole("option", { name: "Bewölkung" }).click();
  const pin = map.locator(".map-pin-forecast");
  await expect(pin).toContainText("Keine Angabe");
  await expect(pin.locator("svg")).toHaveCount(0);

  await modes.click();
  await page.getByRole("option", { name: "Schneechance" }).click();
  await expect(pin.locator("strong")).toHaveText("0 %");
  await map.getByRole("button", { name: "Nächste Stunde" }).click();
  await expect(map.locator("time")).toHaveText("Morgen 00:00");
  await expect(page.locator(".hourly-forecast-item").nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(map.getByRole("status")).toHaveCount(0);
  await expect(page.locator(".daily h2")).toHaveText("Tagesvorhersage");
  const zoom = await map.locator(".leaflet-control-zoom").boundingBox();
  const clock = await map.locator(".map-time").boundingBox();
  expect(zoom!.x + zoom!.width).toBeLessThan(clock!.x);
});

test("map modes fit on desktop and scroll to the last option with End in landscape", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route("https://api.weatherapi.com/**", route => route.fulfill({ json: fixture }));
  await page.goto("/");

  const modes = page.getByRole("combobox", { name: "Kartentyp" });
  const popup = page.locator('[data-slot="select-content"]');
  const options = popup.getByRole("option");
  const last = options.last();
  await modes.click();
  await expect(options).toHaveCount(13);
  await expect(last).toHaveText("Taupunkt");
  await expect(popup).toBeInViewport({ ratio: 1 });
  await expect.poll(() => popup.evaluate(menu => menu.scrollHeight - menu.clientHeight)).toBeLessThanOrEqual(1);
  await expect(last).toBeInViewport({ ratio: 1 });

  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();
  await page.setViewportSize({ width: 844, height: 390 });
  await modes.press("Enter");
  await expect(options).toHaveCount(13);
  await expect.poll(() => popup.evaluate(menu => menu.scrollHeight - menu.clientHeight)).toBeGreaterThan(1);
  await expect(last).not.toBeInViewport();

  await page.keyboard.press("End");
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport({ ratio: 1 });
  await expect.poll(() => popup.evaluate(menu => menu.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Enter");
  await expect(popup).toBeHidden();
  await expect(modes.locator('[data-slot="select-value"]')).toHaveText("Taupunkt");
});

test("the favicon follows current weather and the selected city's local time", async ({ page }) => {
  const cities = new Map([
    ["Saarbrücken", { location: fixture.location, code: 1000, isDay: 0, hoursAhead: 0 }],
    ["Tokyo", { location: { name: "Tokyo", tz_id: "Asia/Tokyo", lat: 35.68, lon: 139.69 }, code: 1000, isDay: 1, hoursAhead: 8 }],
    ["Seoul", { location: { name: "Seoul", tz_id: "Asia/Seoul", lat: 37.57, lon: 126.98 }, code: 1183, isDay: 1, hoursAhead: 8 }],
  ]);
  const requests: string[] = [];
  await page.route("https://api.weatherapi.com/**", route => {
    const query = new URL(route.request().url()).searchParams.get("q") ?? "";
    requests.push(query);
    const city = cities.get(query);
    if (!city) return route.fulfill({ status: 400 });
    return route.fulfill({ json: {
      location: city.location,
      current: { ...fixture.current, condition: { code: city.code }, is_day: city.isDay },
      forecast: {
        forecastday: fixture.forecast.forecastday.map(day => ({
          ...day,
          astro: { sunrise: "07:00 AM", sunset: "05:00 PM" },
          hour: day.hour.map(hour => ({ ...hour, time_epoch: hour.time_epoch - city.hoursAhead * 3600 })),
        })),
      },
    } });
  });

  const favicon = page.locator('link[rel="icon"]');
  const expectFavicon = async (name: string) => {
    await expect(favicon).toHaveCount(1);
    await expect.poll(() => favicon.evaluate(link =>
      new URL((link as HTMLLinkElement).href).pathname,
    )).toBe("/favicons/" + name + ".png");
  };
  await page.goto("/");
  await expectFavicon("night");
  for (const [city, icon] of [["Tokyo", "sunrise"], ["Seoul", "rain"]]) {
    await page.getByRole("combobox", { name: "Ort", exact: true }).click();
    await page.getByRole("option", { name: city, exact: true }).click();
    await expectFavicon(icon);
  }

  const nextHour = page.locator(".hourly-forecast-item").nth(1);
  await nextHour.click();
  await expect(nextHour).toHaveAttribute("aria-pressed", "true");
  await expectFavicon("rain");
  await page.locator("label").filter({ has: page.locator('input[value="en"]') }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expectFavicon("rain");

  const width = await favicon.evaluate(async link => {
    const image = new Image();
    image.src = (link as HTMLLinkElement).href;
    await image.decode();
    return image.naturalWidth;
  });
  expect(width).toBeGreaterThan(0);
  expect(requests).toEqual(["Saarbrücken", "Tokyo", "Seoul"]);
});
