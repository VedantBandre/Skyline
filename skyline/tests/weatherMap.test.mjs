import { test } from "node:test";
import assert from "node:assert/strict";
import { overlayEpoch, overlayTimestamp, isOverlay, overlays, pinMetrics } from "../src/lib/weatherMap.ts";
import { formatTime } from "../src/lib/forecast.ts";

test("only regional layers can form weather tile paths", () => {
  assert.deepEqual(overlays, ["tmp2m", "precip", "pressure", "wind"]);
  for (const layer of overlays) assert.ok(isOverlay(layer));
  for (const metric of pinMetrics) assert.equal(isOverlay(metric.label), false);
});

test("tile hours follow UTC across a year boundary and the current frame never looks ahead", () => {
  const now = Date.parse("2026-12-31T23:59:23Z");
  const hour = { time_epoch: Date.parse("2027-01-01T00:00:00Z") / 1000 };
  assert.equal(overlayTimestamp(overlayEpoch(now)), "2026123123");
  assert.equal(overlayTimestamp(overlayEpoch(now, hour)), "2027010100");
});

test("a future tile falls within the chosen local hour for fractional offsets", () => {
  const now = Date.parse("2026-12-31T22:17:00Z");
  for (const [zone, start, expected] of [
    ["Asia/Kolkata", "2026-12-31T23:30:00Z", "05:30"],
    ["Asia/Kathmandu", "2026-12-31T23:15:00Z", "05:45"],
  ]) {
    const hour = { time_epoch: Date.parse(start) / 1000 };
    const tile = overlayEpoch(now, hour);
    assert.equal(overlayTimestamp(tile), "2027010100");
    assert.equal(formatTime(tile, zone, "en-GB"), expected);
    assert.equal(overlayTimestamp(overlayEpoch(hour.time_epoch * 1000, hour)), "2026123123");
  }
});
