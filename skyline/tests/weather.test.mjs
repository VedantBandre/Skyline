import { test } from "node:test";
import assert from "node:assert/strict";
import { ForecastError, getForecast, shouldRetry } from "../src/api.ts";
import { pinFromLocation, validLocation } from "../src/lib/locations.ts";

test("only saved city names and valid map coordinates can become queries", () => {
  assert.ok(validLocation("Saarbrücken"));
  assert.deepEqual(pinFromLocation("49.23,-7.12"), { lat: 49.23, lon: -7.12 });
  for (const invalid of ["custom", "unlisted", "91,0", "0,-181", "0,0,0", "NaN,NaN", ""]) {
    assert.equal(validLocation(invalid), false);
  }
});

test("one forecast by name, without a locale or separate geocoding call", async t => {
  const request = t.mock.method(globalThis, "fetch", async () =>
    new Response("Rate limited", { status: 429 }));
  await assert.rejects(getForecast("Saarbrücken", "", new AbortController().signal), { status: 429 });
  assert.equal(request.mock.callCount(), 1);
  const url = new URL(request.mock.calls[0].arguments[0]);
  assert.equal(url.pathname, "/v1/forecast.json");
  assert.equal(url.searchParams.get("q"), "Saarbrücken");
  assert.equal(url.searchParams.get("days"), "3");
  assert.equal(url.searchParams.has("lang"), false);
});

test("only retry a transient request failure once", () => {
  for (const error of [new ForecastError(503), new TypeError("Network error"), new DOMException("Timeout", "TimeoutError")]) {
    assert.ok(shouldRetry(0, error));
    assert.equal(shouldRetry(1, error), false);
  }
  for (const error of [new ForecastError(401), new ForecastError(429), new SyntaxError(), new DOMException("Abort", "AbortError")]) {
    assert.equal(shouldRetry(0, error), false);
  }
});

test("malformed weather responses cannot populate the forecast", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ location: { name: "Berlin" } }));
  await assert.rejects(getForecast("Berlin", "", new AbortController().signal), { name: "ZodError" });
});
