import assert from "node:assert/strict";
import { test } from "node:test";
import { faviconScene } from "../src/lib/favicon.ts";

function scene(instant, {
  code = 1000, lat = 49, tz = "UTC", isDay = 1, date = instant.slice(0, 10),
  sunrise = "6:30 AM", sunset = "07:00 PM",
} = {}) {
  const weather = {
    location: { lat, tz_id: tz },
    current: { condition: { code }, is_day: isDay },
    forecast: { forecastday: [{ date, astro: { sunrise, sunset } }] },
  };
  return faviconScene(weather, Date.parse(instant));
}

test("precipitation wins over the season, sun times and night, including storms", () => {
  const rain = [1063, 1072, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246, 1273, 1276];
  const snow = [1066, 1069, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264, 1279, 1282];
  for (const hour of ["00", "07", "12", "18"]) {
    const instant = "2026-04-04T" + hour + ":00Z";
    const isDay = Number(hour !== "00");
    for (const code of rain) assert.equal(scene(instant, { code, isDay }), "rain", String(code));
    for (const code of snow) assert.equal(scene(instant, { code, isDay }), "snow", String(code));
  }
  for (const code of [1009, 1087, 1147, 9999]) {
    assert.equal(scene("2026-04-04T12:00Z", { code }), "spring");
  }
});

test("sunrise and sunset frame each seasonal day even before the next weather refresh", () => {
  for (const [time, expected] of [
    ["06:29", "night"], ["06:30", "sunrise"], ["07:29", "sunrise"], ["07:30", "spring"],
    ["17:59", "spring"], ["18:00", "sunset"], ["18:59", "sunset"], ["19:00", "night"],
  ]) {
    assert.equal(scene("2026-03-01T" + time + "Z"), expected, time);
  }
});

test("seasons follow the selected hemisphere and local calendar date", () => {
  for (const [month, north, south] of [
    ["03", "spring", "autumn"], ["05", "spring", "autumn"],
    ["09", "autumn", "spring"], ["11", "autumn", "spring"],
  ]) {
    const instant = "2026-" + month + "-12T11:00Z";
    assert.equal(scene(instant), north);
    assert.equal(scene(instant, { lat: -34 }), south);
  }
  assert.equal(scene("2026-02-28T22:30Z", {
    tz: "Pacific/Auckland", date: "2026-03-01", lat: -37,
  }), "autumn");
});

test("other dry days switch at the local daylight midpoint, including fractional offsets", () => {
  const zone = { tz: "Asia/Kathmandu" };
  assert.equal(scene("2026-06-20T06:59Z", zone), "sunrise"); // 12:44
  assert.equal(scene("2026-06-20T07:00Z", zone), "sunset");  // 12:45
  assert.equal(scene("2026-12-20T18:00Z", zone), "night");
});

test("polar or missing sun times fall back to the provider day flag and local clock", () => {
  const polar = { sunrise: "No sunrise", sunset: "No sunset", tz: "Europe/Oslo" };
  assert.equal(scene("2026-12-20T11:00Z", { ...polar, isDay: 0 }), "night");
  assert.equal(scene("2026-06-20T04:00Z", polar), "sunrise");
  assert.equal(scene("2026-06-20T11:00Z", polar), "sunset");
  assert.equal(scene("2026-04-20T04:00Z", { date: "2026-04-19", isDay: 0 }), "night");
});
