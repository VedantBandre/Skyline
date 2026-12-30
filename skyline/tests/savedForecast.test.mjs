import { test } from "node:test";
import assert from "node:assert/strict";
import { readForecast, saveForecast } from "../src/lib/savedForecast.ts";
import { fixture, observation } from "./forecastFixture.ts";

const city = fixture.location.name;
const day = 24 * 60 * 60 * 1000;

function storage(t) {
  const values = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: key => values.get(key),
      setItem: (key, value) => values.set(key, value),
      removeItem: key => values.delete(key),
    },
  });
  t.after(() => { delete globalThis.localStorage; });
  t.mock.method(Date, "now", () => observation);
  return values;
}

test("only the latest forecast is available for the exact saved city or pin", t => {
  const values = storage(t);
  saveForecast(city, fixture);
  assert.deepEqual(readForecast(city), fixture);
  assert.equal(readForecast("Berlin"), undefined);
  const pin = "49.2300,7.0000";
  saveForecast(pin, fixture);
  assert.equal(values.size, 1);
  assert.equal(readForecast(city), undefined);
  assert.equal(readForecast("49.2300,7.0001"), undefined);
  assert.deepEqual(readForecast(pin), fixture);
});

test("saved forecasts expire 24 hours after observation and reject future readings", t => {
  const values = storage(t);
  saveForecast(city, fixture);
  Date.now.mock.mockImplementation(() => observation + day - 1);
  assert.deepEqual(readForecast(city), fixture);
  Date.now.mock.mockImplementation(() => observation + day);
  assert.equal(readForecast(city), undefined);
  assert.equal(values.size, 0);
  saveForecast(city, fixture);
  Date.now.mock.mockImplementation(() => observation - 1);
  assert.equal(readForecast(city), undefined);
});

test("malformed or inaccessible storage cannot break the dashboard", t => {
  const values = storage(t);
  saveForecast(city, fixture);
  const [key] = values.keys();
  for (const raw of ["{", "null", JSON.stringify({ location: city, data: { current: fixture.current } })]) {
    values.set(key, raw);
    assert.equal(readForecast(city), undefined);
  }
  Object.defineProperty(globalThis, "localStorage", {
    get() { throw new DOMException("Access denied", "SecurityError"); },
  });
  assert.doesNotThrow(() => saveForecast(city, fixture));
  assert.equal(readForecast(city), undefined);
});
