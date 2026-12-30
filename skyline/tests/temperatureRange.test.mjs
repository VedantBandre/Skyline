import { test } from "node:test";
import assert from "node:assert/strict";
import { temperatureFill } from "../src/lib/temperatureRange.ts";

test("daily colors follow fixed Celsius thresholds within each low-to-high range", () => {
  const warm = temperatureFill(20, 40, 1000);
  assert.match(warm, /var\(--temp-mild\) 0%/);
  assert.match(warm, /var\(--temp-warm\) 25%/);
  assert.match(warm, /var\(--temp-hot\) 60%/);
  assert.match(warm, /var\(--temp-extreme\) 100%/);
  assert.match(temperatureFill(25, 32, 1000), /var\(--temp-hot\) 100%/);
  assert.doesNotMatch(temperatureFill(0, 0, 1000), /NaN|Infinity/);
});

test("rain deepens cool blues while snow, sleet and freezing rain use ice colors", () => {
  assert.match(temperatureFill(0, 14, 1000), /var\(--temp-cool\) 50%/);
  assert.match(temperatureFill(0, 14, 1183), /var\(--temp-rain\) 50%/);
  for (const code of [1069, 1072, 1198, 1213, 1237, 1282]) {
    const fill = temperatureFill(-2, 3, code);
    assert.match(fill, /--temp-ice/);
    assert.match(fill, /--temp-frost/);
    assert.doesNotMatch(fill, /--temp-hot/);
  }
});
