import { expect, test } from "@playwright/test";

const midnight = Date.parse("2026-01-19T23:00:00Z");
const observation = Date.parse("2026-01-20T22:15:00Z");
const condition = { code: 1072 };

const fixture = {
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
  expect(await page.evaluate(() => matchMedia("(display-mode: browser)").matches)).toBe(true);
  await expect(hours.first()).toContainText("Jetzt");
  const stats = page.locator(".current-stats");
  await expect(stats.locator("dt")).toHaveText(["Gefühlt", "Niederschlag", "Luftfeuchte"]);
  await expect(stats.locator("dd").nth(1)).toHaveText("0,25 mm");
  const details = page.locator(".weather-details");
  await expect(details.locator("dd")).toHaveText([
    "108 km/h", "127 km/h", "NO 45°", "1014 hPa", "100 %", "3 km", "-13,1 °C", "0",
  ]);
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
      await expect(page.getByRole("banner").getByRole("link")).toHaveAccessibleName(
        lang === "en" ? "Skyline On GitHub (Opens In A New Tab)" : "Skyline auf GitHub (öffnet in neuem Tab)",
      );
      await expect(hours.nth(1)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".daily h2")).toHaveText(lang === "en" ? "Daily Forecast" : "Tagesvorhersage");
      await expect(page.locator(".details h2")).toHaveText(lang === "en" ? "More Details" : "Weitere Details");
      if (lang === "en") {
        await expect(page.locator(".hourly h2")).toHaveText("Next 24 Hours");
        await expect(page.locator(".hour-details")).toContainText("Patches Of Freezing Drizzle Nearby");
        await expect(page.locator(".current-stats")).toContainText("Feels Like");
        await expect(stats).toContainText("Precipitation");
        await expect(stats).toContainText("0.25 mm");
        await expect(details.locator("dt")).toHaveText([
          "Wind Speed", "Wind Gusts", "Wind Direction", "Air Pressure",
          "Cloud Cover", "Visibility", "Dew Point", "UV Index",
        ]);
        await expect(page.locator(".details time")).toHaveText("Tomorrow 00:00");
        await expect(details.locator("dd")).toHaveText([
          "80 km/h", "116 km/h", "W 270°", "1002 hPa", "50 %", "5 km", "-16 °C", "0",
        ]);
      }
      await page.evaluate(() => document.fonts.ready);
      const columns = await details.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length);
      expect([2, 4]).toContain(columns);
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
        const elements = document.querySelectorAll("header, .weather-card, .daily-forecast-row, .hour-details, .current-stats, .weather-details > div");
        return [document.documentElement, ...elements]
          .filter(el => el.scrollWidth > el.clientWidth + 1)
          .map(el => el.className || el.nodeName);
      });
      expect(overflow, String(width) + "px " + lang).toEqual([]);
    }
  }
  expect(requests).toBe(1);
});

test.describe("Android layouts", () => {
  test.use({ isMobile: true, hasTouch: true });

  test.beforeEach(async ({ page }) => {
    await page.route("https://api.weatherapi.com/**", route => route.fulfill({ json: fixture }));
    await page.route("https://weathermaps.weatherapi.com/**", route => route.fulfill({
      contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1" />',
    }));
  });

  test("rotation and split screen keep the selected hour visible and the map centered", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const hour = page.locator(".hourly-forecast-item").nth(6);
    await hour.tap();
    await expect(page.locator(".map-time")).toContainText("Morgen 05:00");
    await expect(page.locator(".leaflet-marker-icon")).toBeVisible();

    for (const [width, height] of [[800, 1280], [600, 800], [832, 384], [384, 832], [780, 360], [360, 780], [1280, 800]]) {
      await page.setViewportSize({ width, height });
      await expect(hour).toHaveAttribute("aria-pressed", "true");
      await expect.poll(() => hour.evaluate(el => {
        const item = el.getBoundingClientRect();
        const strip = el.parentElement!.getBoundingClientRect();
        return Math.max(strip.left - item.left, item.right - strip.right);
      }), { message: "Selected hour at " + width }).toBeLessThanOrEqual(1);
      await expect.poll(() => page.locator(".skyline-map").evaluate(map => {
        const panel = map.getBoundingClientRect();
        const pin = map.querySelector(".leaflet-marker-icon")!.getBoundingClientRect();
        return Math.abs(pin.left + 12 - (panel.left + panel.width / 2));
      })).toBeLessThan(2);
    }
  });

  test("enlarged text keeps the forecast, midnight label and map controls separate", async ({ page }) => {
    await page.clock.setFixedTime(observation - 10 * 3600_000);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/");
    await page.addStyleTag({ content: "html { -webkit-text-size-adjust: 150% }" });
    await page.locator(".hourly-forecast-item").nth(11).tap();
    await page.locator(".map-panel").scrollIntoViewIfNeeded();
    await expect(page.locator(".leaflet-tile-loaded").first()).toBeAttached();
    await page.evaluate(() => document.fonts.ready);

    for (const language of ["de", "en"]) {
      await page.locator("label").filter({ has: page.locator('input[value="' + language + '"]') }).tap();
      await expect(page.locator(".map-time")).toContainText(language === "de" ? "Morgen" : "Tomorrow");
      for (const width of [320, 360, 384, 800, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        const collisions = await page.evaluate(() => {
          const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
          const pairs = [
            [".temperature", ".sun-event"], [".day-change", ".hourly-forecast-item:has(.day-change) time"],
            [".map-time", ".leaflet-control-zoom"], [".map-key", ".leaflet-control-attribution"],
          ];
          const overlap = pairs.filter(([a, b]) => {
            const x = box(a), y = box(b);
            return x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top;
          });
          const cards = document.querySelectorAll(
            "header, [data-slot=select-value] span, .weather-card, .daily-forecast-row, .current-stats, .hourly-forecast-item, .weather-details > div",
          );
          const overflow = [document.documentElement, ...cards].filter(el => el.scrollWidth > el.clientWidth + 1);
          return [...overlap, ...overflow.map(el => el.className)];
        });
        expect(collisions, language + " at " + width).toEqual([]);
      }
    }
  });

  test("landscape menus and controls clear the cutout and gesture area", async ({ page }) => {
    await page.setViewportSize({ width: 780, height: 320 });
    const session = await page.context().newCDPSession(page);
    await session.send("Emulation.setSafeAreaInsetsOverride", { insets: { left: 36, bottom: 28 } });
    await page.goto("/");
    await expect(page.locator(".current")).toBeVisible();
    await page.addStyleTag({ content: "html { -webkit-text-size-adjust: 150% }" });
    await page.evaluate(() => document.fonts.ready);
    expect((await page.locator("h1").boundingBox())!.x).toBeGreaterThanOrEqual(36);
    expect(await page.locator("header").evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    for (const name of ["Ort", "Kartentyp"]) {
      await page.getByRole("combobox", { name, exact: true }).tap();
      const last = page.getByRole("option").last();
      await last.scrollIntoViewIfNeeded();
      const item = (await last.boundingBox())!;
      expect(item.y + item.height).toBeLessThanOrEqual(320 - 28);
      await last.tap();
      await expect(page.getByRole("listbox")).toBeHidden();
    }
    await expect(page.locator(".details")).toBeVisible();
    await expect.poll(() => page.locator(".details").evaluate(el => {
      window.scrollTo(0, document.body.scrollHeight);
      return window.innerHeight - el.getBoundingClientRect().bottom;
    })).toBeGreaterThanOrEqual(27);
  });
});

test("the repository link opens separately and fits beside both toggles at 320px", async ({ page }) => {
  const repo = "https://github.com/VedantBandre/Skyline";
  await page.context().route(repo, route => route.fulfill({ contentType: "text/html", body: "Skyline" }));
  await page.route("https://api.weatherapi.com/**", route => route.fulfill({ json: fixture }));
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  const header = page.getByRole("banner");
  const link = header.getByRole("link", { name: /GitHub/ });
  await expect(link).toHaveAttribute("href", repo);
  await expect(link.locator("use")).toBeVisible();
  await header.getByRole("combobox", { name: "Kartentyp" }).focus();
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  const row = await header.locator("h1, a, [role=radiogroup]").evaluateAll(elements =>
    elements.map(el => {
      const { left, right, top, height } = el.getBoundingClientRect();
      return { left, right, center: top + height / 2 };
    }),
  );
  expect(row).toHaveLength(4);
  for (let i = 1; i < row.length; i++) {
    expect(row[i].left).toBeGreaterThan(row[i - 1].right);
    expect(Math.abs(row[i].center - row[0].center)).toBeLessThan(1);
  }
  expect(row[3].right).toBeLessThanOrEqual(320);
  const opened = page.waitForEvent("popup");
  await page.keyboard.press("Enter");
  const popup = await opened;
  await expect(popup).toHaveURL(repo);
  expect(await popup.evaluate(() => window.opener === null)).toBe(true);
  await popup.close();
  await expect(page).toHaveURL("/");
});

test("daily bars share a scale and keep single temperatures inside both ends at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const ranges = [[0, 0, 1213], [14, 20, 1000], [40, 40, 1000]];
  const forecastday = fixture.forecast.forecastday.map((entry, i) => {
    const [mintemp_c, maxtemp_c, code] = ranges[i];
    return { ...entry, day: { ...entry.day, mintemp_c, maxtemp_c, condition: { code } } };
  });
  await page.route("https://api.weatherapi.com/**", route =>
    route.fulfill({ json: { ...fixture, forecast: { forecastday } } }));
  await page.goto("/");
  const bars = page.locator(".temperature-range span");
  await expect(bars).toHaveCount(3);
  const geometry = await bars.evaluateAll(elements => elements.map(element => {
    const bar = element.getBoundingClientRect();
    const track = element.parentElement!.getBoundingClientRect();
    return {
      left: bar.left - track.left, right: track.right - bar.right,
      width: bar.width, track: track.width, fill: getComputedStyle(element).backgroundImage,
    };
  }));
  for (const bar of geometry) {
    expect(bar.width).toBeGreaterThanOrEqual(4);
    expect(bar.fill).toContain("linear-gradient");
  }
  expect(geometry[0].left).toBeCloseTo(0, 1);
  expect(geometry[1].left).toBeCloseTo(geometry[1].track * 14 / 40, 1);
  expect(geometry[1].right).toBeCloseTo(geometry[1].track / 2, 1);
  expect(geometry[2].right).toBeCloseTo(0, 1);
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

test("four regional overlays follow the selected hour across local midnight", async ({ page }) => {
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

  const expectFrameAtNativeZoom = async (timestamp: string, type = "tmp2m") => {
    const path = "/" + type + "/tiles/" + timestamp + "/6/";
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

  const mapTime = page.locator(".map-time");
  const selector = page.getByRole("combobox", { name: "Kartentyp" });
  for (const [label, type] of [["Niederschlag", "precip"], ["Luftdruck", "pressure"], ["Wind", "wind"]]) {
    await selector.click();
    await expect(page.getByRole("option")).toHaveText(["Temperatur", "Niederschlag", "Luftdruck", "Wind"]);
    await page.getByRole("option", { name: label, exact: true }).click();
    await expectFrameAtNativeZoom("2026012100", type);
    await expect(mapTime).toContainText("01:00");
    await expect(page.locator(".map-legend")).toContainText(label);
    await expect(page.locator(".details time")).toHaveText("Morgen 01:00");
  }

  await page.locator("label").filter({ has: page.locator('input[value="en"]') }).click();
  await expect(hours.nth(2)).toHaveAttribute("aria-pressed", "true");
  await expect(mapTime).toContainText("01:00");
  await mapTime.getByRole("button", { name: "Now", exact: true }).click();
  await expect(hours.first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".details .card-heading")).toContainText("Now");
  await expect(page.locator(".weather-details")).toContainText("NE 45°");
  expect(forecastRequests).toBe(1);
});

test("missing tiles and readings stay distinct from zero precipitation at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.route("https://api.weatherapi.com/**", route => route.fulfill({ json: {
    ...fixture,
    current: { ...fixture.current, precip_mm: 0, gust_kph: null },
  } }));
  await page.goto("/");
  const map = page.locator(".map-panel");
  await map.scrollIntoViewIfNeeded();
  await expect(map.getByRole("status")).toHaveText("Kartenebene nicht verfügbar");
  await expect(page.locator(".current-stats")).toContainText("0 mm");
  await expect(page.locator(".weather-details")).toContainText("Keine Angabe");
  await map.getByRole("button", { name: "Nächste Stunde" }).click();
  await expect(map.locator("time")).toHaveText("Morgen 00:00");
  await expect(page.locator(".hourly-forecast-item").nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".weather-details")).toContainText("116 km/h");
  const zoom = await map.locator(".leaflet-control-zoom").boundingBox();
  const clock = await map.locator(".map-time").boundingBox();
  expect(zoom!.x + zoom!.width).toBeLessThan(clock!.x);
});

test("all four layers are keyboard accessible in landscape and a map click still sets a location", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const requests: string[] = [];
  await page.route("https://api.weatherapi.com/**", route => {
    requests.push(new URL(route.request().url()).searchParams.get("q")!);
    return route.fulfill({ json: fixture });
  });
  await page.goto("/");
  const modes = page.getByRole("combobox", { name: "Kartentyp" });
  await modes.press("Enter");
  const options = page.getByRole("option");
  await expect(options).toHaveCount(4);
  await expect(options.first()).toBeFocused();
  await page.keyboard.press("End");
  await expect(options.last()).toBeFocused();
  await expect(options.last()).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await expect(modes.locator('[data-slot="select-value"]')).toHaveText("Wind");
  await page.locator(".skyline-map").click({ position: { x: 180, y: 100 } });
  await expect(page.getByRole("combobox", { name: "Ort", exact: true })).toContainText("Kartenpunkt");
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]).toMatch(/^-?\d+\.\d+,-?\d+\.\d+$/);
});

test("the home screen manifest requests standalone launch before the dashboard loads", async ({ page }) => {
  await page.route("**/*.js", route => route.abort());
  await page.goto("/");
  const shortcut = page.locator('link[rel="apple-touch-icon"]');
  const manifest = page.locator('link[rel="manifest"]');
  await expect(manifest).toHaveAttribute("href", "/site.webmanifest");
  const response = await page.request.get("/site.webmanifest");
  expect(response.ok()).toBe(true);
  const app = await response.json();
  expect(app).toMatchObject({
    name: "Skyline",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
  });
  expect(app.orientation ?? "any").toBe("any");
  const { icons } = app;
  expect(icons).toContainEqual(expect.objectContaining({
    src: "/favicons/sunset-512.png", sizes: "512x512", type: "image/png", purpose: "maskable",
  }));
  for (const size of [192, 512]) {
    const sizes = size + "x" + size;
    const icon = icons.find((item: { sizes: string; purpose?: string }) =>
      item.sizes === sizes && (item.purpose ?? "any") === "any");
    expect(icon.type).toBe("image/png");
    if (size === 192) await expect(shortcut).toHaveAttribute("href", icon.src);
    const dimensions = await page.evaluate(async src => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }, icon.src);
    expect(dimensions).toEqual([size, size]);
  }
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
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/favicons/sunset-192.png");

  const width = await favicon.evaluate(async link => {
    const image = new Image();
    image.src = (link as HTMLLinkElement).href;
    await image.decode();
    return image.naturalWidth;
  });
  expect(width).toBeGreaterThan(0);
  expect(requests).toEqual(["Saarbrücken", "Tokyo", "Seoul"]);
});
