import { expect, test, type Page } from "@playwright/test";
import { fixture, observation, preparePage } from "./forecastFixture";

test.use({ isMobile: true, hasTouch: true, viewport: { width: 384, height: 832 } });

const forecastUrl = "https://api.weatherapi.com/**";
const tileUrl = "https://weathermaps.weatherapi.com/**";
const tile = { contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1" />' };

async function expectTheme(page: Page, theme: "dark" | "light") {
  const dark = theme === "dark";
  await expect(page.locator("html")).toHaveCSS("color-scheme", theme);
  await expect(page.locator("html")).toHaveCSS("background-color", dark ? "rgb(11, 11, 12)" : "rgb(244, 244, 245)");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", dark ? "#0b0b0c" : "#f4f4f5");
}

for (const saved of ["default", "dark", "light", "invalid", "blocked"]) {
  test(`launch colors before the dashboard loads with ${saved} preferences`, async ({ page }) => {
    // The initial HTML must work before either the stylesheet or the app arrives.
    const errors: Error[] = [];
    page.on("pageerror", error => errors.push(error));
    await page.route(/\.(css|js)$/, route => route.abort());
    await page.emulateMedia({ colorScheme: saved === "light" ? "dark" : "light" });
    await page.addInitScript(value => {
      if (value === "blocked") {
        Object.defineProperty(window, "localStorage", {
          get() { throw new DOMException("Storage blocked", "SecurityError"); },
        });
      } else if (value !== "default") {
        localStorage.setItem("skyline.theme", value);
      }
    }, saved);
    await page.goto("/");
    await expect(page.locator(".launch-placeholder")).toBeAttached();
    await expect(page.getByRole("combobox")).toHaveCount(0);
    await expectTheme(page, saved === "light" ? "light" : "dark");
    expect(errors).toEqual([]);
  });
}

test("the launch layout fits phones and tablets before scripts arrive", async ({ page }) => {
  await page.route("**/*.js", route => route.abort());
  await page.goto("/");
  const launch = page.locator(".launch-placeholder");
  await expect(launch).toHaveAttribute("aria-hidden", "true");
  await expect(launch.locator("h1")).toHaveText("Skyline");
  for (const [width, height] of [[320, 640], [384, 832], [800, 1280], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    const current = launch.locator(".current");
    await expect(current).toBeInViewport();
    const mapFirst = (await launch.locator(".map-panel").boundingBox())!.y < (await current.boundingBox())!.y;
    expect(mapFirst).toBe(width >= 768);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test("a visible map waits for the forecast and a failed map download leaves it usable", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 1280 });
  await preparePage(page);
  let releaseForecast!: () => void;
  const pending = new Promise<void>(resolve => { releaseForecast = resolve; });
  let requests = 0;
  await page.route(forecastUrl, async route => {
    requests++;
    await pending;
    await route.fulfill({ json: fixture });
  });
  let mapRequested = false;
  await page.route("**/assets/Map-*.js", route => {
    mapRequested = true;
    return route.abort();
  });
  await page.goto("/");
  await expect(page.locator(".launch-placeholder")).toHaveCount(0);
  await expect(page.locator(".map-panel")).toBeInViewport();
  await expect(page.locator(".current [data-slot=skeleton]").first()).toBeVisible();
  await page.locator("label").filter({ has: page.locator('input[value="en"]') }).tap();
  await expect(page.getByRole("status")).toContainText("Loading");
  expect(mapRequested).toBe(false);
  releaseForecast();
  await expect(page.locator(".temperature")).toContainText("-12");
  await expect(page.locator(".map-panel").getByRole("status")).toContainText("Map Could Not Be Loaded");
  await page.locator(".hourly-forecast-item").nth(1).tap();
  await expect(page.locator(".hourly-forecast-item").nth(1)).toHaveAttribute("aria-pressed", "true");
  expect(requests).toBe(1);
});

async function openWithCities(page: Page, requests: string[]) {
  await preparePage(page);
  await page.route(forecastUrl, route => {
    const name = new URL(route.request().url()).searchParams.get("q")!;
    requests.push(name);
    return route.fulfill({ json: { ...fixture, location: { ...fixture.location, name } } });
  });
  await page.goto("/");
}

test("reopening Skyline restores the saved location, language and theme", async ({ page, context }) => {
  const requests: string[] = [];
  await openWithCities(page, requests);
  await expect(page.locator(".current h2")).toHaveText("Saarbrücken");
  await expectTheme(page, "dark");
  await page.getByRole("combobox", { name: "Ort", exact: true }).tap();
  await page.getByRole("option", { name: "Berlin", exact: true }).tap();
  await expect(page.locator(".current h2")).toHaveText("Berlin");
  for (const value of ["en", "light"]) {
    await page.locator("label").filter({ has: page.locator('input[value="' + value + '"]') }).tap();
  }
  await expectTheme(page, "light");
  await page.close();

  const reopened = await context.newPage();
  await openWithCities(reopened, requests);
  await expect(reopened.locator(".current h2")).toHaveText("Berlin");
  await expect(reopened.locator("html")).toHaveAttribute("lang", "en");
  await expect(reopened.getByRole("radio", { name: "Light" })).toBeChecked();
  await expectTheme(reopened, "light");
  await expect(reopened.locator("body")).toHaveCSS("background-color", "rgb(244, 244, 245)");
  await reopened.locator("label").filter({ has: reopened.getByRole("radio", { name: "Dark" }) }).tap();
  await expectTheme(reopened, "dark");
  await expect(reopened.locator("body")).toHaveCSS("background-color", "rgb(11, 11, 12)");
  expect(requests).toEqual(["Saarbrücken", "Berlin", "Berlin"]);
});

test("resuming refreshes stale data once and advances the selected hour across midnight", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 1280 });
  await preparePage(page);
  const resumed = observation + 3600_000;
  let requests = 0;
  await page.route(forecastUrl, route => {
    const updated = ++requests > 1 ? resumed : observation;
    return route.fulfill({ json: {
      ...fixture, current: { ...fixture.current, last_updated_epoch: updated / 1000 },
    } });
  });
  await page.route(tileUrl, route => route.fulfill(tile));
  await page.goto("/");
  await expect(page.locator(".current .card-heading time")).toHaveText("Stand 23:15");
  await page.locator(".hourly-forecast-item").nth(1).tap();
  await expect(page.locator(".map-time time")).toHaveText("Morgen 00:00");

  // Headless tabs stay visible. Drive the same visibility events as an app switch.
  const visibility = (hidden: boolean) => page.evaluate(hidden => {
    Object.defineProperties(document, {
      hidden: { configurable: true, value: hidden },
      visibilityState: { configurable: true, value: hidden ? "hidden" : "visible" },
    });
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
  }, hidden);
  await visibility(true);
  await page.clock.setFixedTime(resumed);
  await visibility(false);
  await expect(page.locator(".current .card-heading time")).toHaveText("Stand 00:15");
  await expect(page.locator(".map-time time")).toHaveText("Heute 00:00");
  await expect(page.locator(".hourly-forecast-item").first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".daily time").first()).toHaveText("Heute");
  expect(requests).toBe(2);
});

test("a connection loss is visible immediately and a failed refresh can be retried", async ({ page, context }) => {
  await preparePage(page);
  let requests = 0;
  await page.route(forecastUrl, route => {
    if (++requests === 2) return route.fulfill({ status: 429 });
    const temp_c = requests === 1 ? -12 : -7;
    return route.fulfill({ json: { ...fixture, current: { ...fixture.current, temp_c } } });
  });
  await page.goto("/");
  const notice = page.locator(".forecast-notice");
  const temperature = page.locator(".temperature");
  await expect(temperature).toContainText("-12");
  await context.setOffline(true);
  await expect(notice).toContainText("Keine Internetverbindung");
  await expect(notice).toContainText("Die letzten verfügbaren Daten");
  await expect(temperature).toContainText("-12");
  await page.clock.setFixedTime(observation + 6 * 60_000);
  await context.setOffline(false);
  await expect(notice).toContainText("Zu viele Anfragen");
  await expect(temperature).toContainText("-12");
  await notice.getByRole("button", { name: "Erneut versuchen" }).tap();
  await expect(temperature).toContainText("-7");
  await expect(notice).toBeHidden();
  expect(requests).toBe(3);
});

test("reconnecting retries a failed overlay without replacing the base map", async ({ page, context }) => {
  await preparePage(page);
  await page.route(forecastUrl, route => route.fulfill({ json: fixture }));
  let connected = false;
  await page.route(tileUrl, route => connected ? route.fulfill(tile) : route.abort("internetdisconnected"));
  await page.goto("/");
  const map = page.locator(".map-panel");
  await map.scrollIntoViewIfNeeded();
  await expect(map.getByRole("status")).toContainText("Kartenebene nicht verfügbar");
  const canvas = await map.locator("canvas").first().elementHandle();
  await context.setOffline(true);
  await expect(page.locator(".forecast-notice")).toBeVisible();
  connected = true;
  await context.setOffline(false);
  await expect(map.locator(".leaflet-tile-loaded").first()).toBeAttached();
  await expect(map.locator(".map-legend")).toBeVisible();
  expect(await canvas.evaluate(element => element.isConnected)).toBe(true);
});

test("reconnecting loads the hour selected offline without refreshing fresh data", async ({ page, context }) => {
  await preparePage(page);
  let forecasts = 0;
  await page.route(forecastUrl, route => {
    forecasts++;
    return route.fulfill({ json: fixture });
  });
  await page.route(tileUrl, route => route.fulfill(tile));
  await page.goto("/");
  const map = page.locator(".map-panel");
  await map.scrollIntoViewIfNeeded();
  await expect(map.locator(".leaflet-tile-loaded").first()).toBeAttached();
  await context.setOffline(true);
  await map.getByRole("button", { name: "Nächste Stunde" }).tap();
  await expect(map.locator("time")).toHaveText("Morgen 00:00");
  await expect(map.getByRole("status")).toContainText("Kartenebene nicht verfügbar");
  await context.setOffline(false);
  await expect(map.locator(".map-legend")).toBeVisible();
  await expect(map.locator('img.leaflet-tile-loaded[src*="/2026012023/"]').first()).toBeAttached();
  await expect(map.locator("time")).toHaveText("Morgen 00:00");
  expect(forecasts).toBe(1);
});

test("an offline first visit to the map waits for connectivity before loading it", async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 350 });
  await preparePage(page);
  await page.route(forecastUrl, route => route.fulfill({ json: fixture }));
  await page.route(tileUrl, route => route.fulfill(tile));
  await page.goto("/");
  await expect(page.locator(".current")).toBeVisible();
  const map = page.locator(".map-panel");
  await expect(map).not.toBeInViewport();
  await context.setOffline(true);
  await expect(page.locator(".forecast-notice")).toBeVisible();
  await map.scrollIntoViewIfNeeded();
  await expect(map.getByRole("status")).toContainText("sobald du wieder online bist");
  await context.setOffline(false);
  await expect(map.locator(".leaflet-tile-loaded").first()).toBeAttached();
  await expect(map.locator(".map-legend")).toBeVisible();
});

test("choosing a new city offline never shows another city's forecast", async ({ page, context }) => {
  const requests: string[] = [];
  await openWithCities(page, requests);
  await expect(page.locator(".current h2")).toHaveText("Saarbrücken");
  await context.setOffline(true);
  await page.locator("label").filter({ has: page.locator('input[value="en"]') }).tap();
  const notice = page.locator(".forecast-notice");
  await expect(notice).toContainText("Showing The Last Available Data");
  await page.getByRole("combobox", { name: "Location" }).tap();
  await page.getByRole("option", { name: "Berlin", exact: true }).tap();
  await expect(notice).toHaveText("No Internet Connection.");
  await expect(page.locator(".current")).toBeHidden();
  expect(requests).toEqual(["Saarbrücken"]);
  await context.setOffline(false);
  await expect(page.locator(".current h2")).toHaveText("Berlin");
  await expect(notice).toBeHidden();
  expect(requests).toEqual(["Saarbrücken", "Berlin"]);
});

test("a forecast that expires while offline stays hidden during reconnect", async ({ page, context }) => {
  await preparePage(page);
  const nextDay = observation + 24 * 3600_000;
  let requests = 0;
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route(forecastUrl, async route => {
    if (++requests === 1) return route.fulfill({ json: fixture });
    await pending;
    await route.fulfill({ json: {
      ...fixture, current: { ...fixture.current, temp_c: 1, last_updated_epoch: nextDay / 1000 },
    } });
  });
  await page.goto("/");
  await expect(page.locator(".temperature")).toContainText("-12");
  await context.setOffline(true);
  await expect(page.locator(".forecast-notice")).toContainText("23:15");
  await page.clock.setFixedTime(nextDay);
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.locator(".current")).toBeHidden();
  await context.setOffline(false);
  await expect.poll(() => requests).toBe(2);
  await expect(page.locator(".temperature")).toBeHidden();
  release();
  await expect(page.locator(".temperature")).toHaveText("1 °C");
  await expect(page.locator(".forecast-notice")).toBeHidden();
});
