import { expect, test } from "@playwright/test";
import { fixture, observation, preparePage } from "./forecastFixture";

test.use({ isMobile: true, hasTouch: true, viewport: { width: 384, height: 832 } });

const forecastUrl = "https://api.weatherapi.com/**";
const hour = 3600_000;

test.beforeEach(async ({ context }) => {
  const initial = await context.newPage();
  await preparePage(initial);
  await initial.route(forecastUrl, route => route.fulfill({ json: fixture }));
  await initial.goto("/");
  await expect(initial.locator(".temperature")).toContainText("-12");
  await initial.evaluate(async () => { await navigator.serviceWorker.ready; });
  await initial.close();
  await context.setOffline(true);
});

test("a cold offline launch dates the saved forecast and refreshes once on reconnect", async ({ page, context }) => {
  await preparePage(page);
  const resumed = observation + hour;
  await page.clock.setFixedTime(resumed);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  let requests = 0;
  await page.route(forecastUrl, async route => {
    requests++;
    await pending;
    await route.fulfill({ json: {
      ...fixture, current: { ...fixture.current, temp_c: -7, last_updated_epoch: resumed / 1000 },
    } });
  });
  let mapRequests = 0;
  context.on("request", request => {
    const url = new URL(request.url());
    if (url.hostname.endsWith(".maptiler.com") || url.hostname === "weathermaps.weatherapi.com"
      || url.pathname.startsWith("/assets/Map-")) mapRequests++;
  });

  const response = await page.goto("/");
  expect(response?.fromServiceWorker()).toBe(true);
  const notice = page.locator(".forecast-notice");
  const temperature = page.locator(".temperature");
  await expect(notice).toContainText("Keine Internetverbindung");
  await expect(notice).toContainText(/20\.\s*Jan/);
  await expect(notice).toContainText("23:15");
  await expect(page.locator(".current h2")).toHaveText("Saarbrücken");
  await expect(page.locator(".details .card-heading")).toContainText("Gespeichert");
  await expect(temperature).toContainText("-12");
  await expect(page.locator(".daily time").first()).toHaveText("Heute");
  const map = page.locator(".map-panel");
  await map.scrollIntoViewIfNeeded();
  await expect(map.getByRole("status")).toContainText("sobald du wieder online bist");
  expect(mapRequests).toBe(0);
  expect(requests).toBe(0);

  const cached = await page.evaluate(async () => {
    const urls: string[] = [];
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) urls.push(request.url);
    }
    return urls;
  });
  expect(cached.some(url => url.endsWith(".js"))).toBe(true);
  expect(cached.some(url => url.endsWith("sunset-192.png"))).toBe(true);
  expect(cached.some(url => url.endsWith("sunset-512.png"))).toBe(false);
  expect(await page.evaluate(async () => (await fetch("/site.webmanifest")).ok)).toBe(true);
  for (const url of cached.map(value => new URL(value))) {
    expect(url.origin).toBe(new URL(page.url()).origin);
    expect(url.search).toBe("");
    expect(url.pathname).not.toMatch(/\/(?:api\/|assets\/Map-|tiles?\/|forecast\.json)/i);
  }

  await context.setOffline(false);
  await expect.poll(() => requests).toBe(1);
  await expect(notice).toContainText("23:15");
  await expect(temperature).toContainText("-12");
  release();
  await expect(temperature).toContainText("-7");
  await expect(page.locator(".current .card-heading time")).toHaveText("Stand 00:15");
  await expect(notice).toBeHidden();
  expect(requests).toBe(1);
});

test("the offline shell never presents a forecast older than one day", async ({ page }) => {
  await preparePage(page);
  await page.clock.setFixedTime(observation + 25 * hour);
  await page.goto("/");
  await page.locator("label").filter({ has: page.locator('input[value="en"]') }).tap();
  await expect(page.locator(".forecast-notice")).toHaveText("No Internet Connection.");
  await expect(page.locator(".current")).toBeHidden();
});

test("a failed request on reopening preserves saved data until a successful retry", async ({ page, context }) => {
  await context.setOffline(false);
  await preparePage(page);
  let requests = 0;
  await page.route(forecastUrl, route => ++requests === 1
    ? route.fulfill({ status: 429 })
    : route.fulfill({ json: { ...fixture, current: { ...fixture.current, temp_c: 3 } } }));
  await page.goto("/");
  const notice = page.locator(".forecast-notice");
  await expect(notice).toContainText("Zu viele Anfragen");
  await expect(notice).toContainText("23:15");
  await expect(page.locator(".temperature")).toContainText("-12");
  await notice.getByRole("button").tap();
  await expect(page.locator(".temperature")).toHaveText("3 °C");
  await expect(notice).toBeHidden();
  expect(requests).toBe(2);
});
