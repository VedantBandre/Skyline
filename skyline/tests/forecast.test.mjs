import assert from "node:assert/strict";
import { test } from "node:test";
import { formatTime, localDate, nextSunEvent, upcomingHours } from "../src/lib/forecast.ts";

const epoch = (date) => Date.parse(date) / 1000;

function makeHours(start, count) {
    return Array.from({ length: count }, (_, index) => ({
        time_epoch: epoch(start) + index * 3600,
    }));
}

function makeForecast(timeZone, ...days) {
    return { location: { tz_id: timeZone }, forecast: { forecastday: days } };
}

function noSunDay(date) {
    return { date, astro: { sunrise: "No sunrise", sunset: "No sunset" } };
}

test("returns the original current and next 23 hourly objects across midnight", () => {
    const hours = makeHours("2026-04-04T20:00:00Z", 28);
    const forecast = makeForecast("Europe/Berlin",
        { hour: hours.slice(2) },
        { hour: hours.slice(0, 2).reverse() },
    );
    const upcoming = upcomingHours(forecast, Date.parse("2026-04-04T21:40:00Z"));

    assert.deepEqual(upcoming, hours.slice(1, 25));
    assert.equal(upcoming[0], hours[1]);
    assert.equal(formatTime(upcoming[0].time_epoch, "Europe/Berlin", "de-DE"), "23:00");
    assert.equal(formatTime(upcoming[1].time_epoch, "Europe/Berlin", "de-DE"), "00:00");
});

test("keeps distinct fall-back hours and does not fabricate the spring-forward hour", () => {
    const zone = "America/New_York";
    const fallHours = makeHours("2026-11-01T04:00:00Z", 26);
    const fall = makeForecast(zone, { hour: fallHours });
    const both = upcomingHours(fall, Date.parse("2026-11-01T04:20:00Z"));
    assert.deepEqual(both.slice(0, 4).map(({ time_epoch }) => formatTime(time_epoch, zone, "en-US")), ["00:00", "01:00", "01:00", "02:00"]);
    assert.equal(upcomingHours(fall, Date.parse("2026-11-01T06:30:00Z"))[0], fallHours[2]);

    const springHours = makeHours("2026-03-08T06:00:00Z", 25);
    const spring = makeForecast(zone, { hour: springHours });
    assert.deepEqual(upcomingHours(spring, Date.parse("2026-03-08T06:30:00Z")).slice(0, 3).map(({ time_epoch }) => formatTime(time_epoch, zone, "en-US")), ["01:00", "03:00", "04:00"]);
});

test("starts on the selected city's hour even when the offset is fractional", () => {
    const zone = "Asia/Kathmandu";
    const hours = makeHours("2026-03-01T17:15:00Z", 26);
    const forecast = makeForecast(zone, { hour: hours });

    assert.deepEqual(upcomingHours(forecast, Date.parse("2026-03-01T18:35:10.123Z")), hours.slice(1, 25));
    assert.equal(formatTime(hours[1].time_epoch, zone, "en-US"), "00:00");
    assert.equal(localDate(hours[1].time_epoch, zone), "2026-03-02");
    assert.equal(localDate(hours[0].time_epoch, zone), "2026-03-01");
});

test("skips missing hours and duplicates without extending the 24-hour window", () => {
    const hours = makeHours("2026-01-02T10:00:00Z", 26);
    const duplicate = { ...hours[1] };
    const forecast = makeForecast("UTC",
        { hour: [hours[3], hours[1], hours[24], hours[23]] },
        { hour: [duplicate, hours[25]] },
    );
    const upcoming = upcomingHours(forecast, Date.parse("2026-01-02T10:45:00Z"));

    assert.deepEqual(upcoming, [hours[1], hours[3], hours[23]]);
    assert.equal(upcoming[0], hours[1]);
    assert.deepEqual(upcomingHours(makeForecast("UTC"), Date.parse("2026-01-02T10:45:00Z")), []);
});

test("formats a fixed 24-hour clock and the city-local Gregorian date", () => {
    const instant = epoch("2026-12-31T23:10:00Z");

    assert.equal(formatTime(instant, "Europe/Berlin", "en-US"), "00:10");
    assert.equal(formatTime(instant, "Europe/Berlin", "de-DE"), "00:10");
    assert.equal(formatTime(instant, "Asia/Kolkata", "en-GB"), "04:40");
    assert.equal(localDate(instant, "Europe/Berlin"), "2027-01-01");
    assert.equal(localDate(instant, "America/New_York"), "2026-12-31");
});

test("uses city-local sun times and rolls over from today's sunset to tomorrow's sunrise", () => {
    const forecast = makeForecast("Asia/Kathmandu",
        { date: "2026-01-03", astro: { sunrise: "7:04 am", sunset: "06:13 PM" } },
        { date: "2026-01-02", astro: { sunrise: "06:58 AM", sunset: "06:12 PM" } },
    );

    assert.deepEqual(nextSunEvent(forecast, Date.parse("2026-01-02T06:00:00Z")), { event: "sunset", time: "18:12" });
    assert.deepEqual(nextSunEvent(forecast, Date.parse("2026-01-02T13:15:00Z")), { event: "sunrise", time: "07:04" });
});

test("handles polar entries, invalid times, midnight and noon", () => {
    const forecast = makeForecast("UTC",
        noSunDay("2026-01-02"),
        { date: "2026-01-03", astro: { sunrise: "12:05 AM", sunset: "12:00 PM" } },
        { date: "2026-01-04", astro: { sunrise: "25:00", sunset: "0:32 AM" } },
    );

    assert.deepEqual(nextSunEvent(forecast, Date.parse("2026-01-02T23:00:00Z")), { event: "sunrise", time: "00:05" });
    assert.deepEqual(nextSunEvent(forecast, Date.parse("2026-01-03T00:05:00Z")), { event: "sunrise", time: "00:05" });
    assert.deepEqual(nextSunEvent(forecast, Date.parse("2026-01-03T00:05:01Z")), { event: "sunset", time: "12:00" });
    assert.equal(nextSunEvent(forecast, Date.parse("2026-01-03T12:00:01Z")), null);
    assert.equal(nextSunEvent(makeForecast("UTC", noSunDay("2026-01-03")), Date.parse("2026-01-03T00:00:00Z")), null);
});

test("uses the offset at each event and ignores wall times skipped by DST", () => {
    const zone = "America/New_York";
    const forecast = makeForecast(zone,
        { date: "2026-03-08", astro: { sunrise: "02:30 AM", sunset: "06:45 PM" } },
        { date: "2026-03-09", astro: { sunrise: "06:20 AM", sunset: "06:46 PM" } },
    );

    assert.deepEqual(nextSunEvent(forecast, Date.parse("2026-03-08T06:30:00Z")), { event: "sunset", time: "18:45" });
    assert.deepEqual(nextSunEvent(forecast, Date.parse("2026-03-08T22:46:00Z")), { event: "sunrise", time: "06:20" });
});
