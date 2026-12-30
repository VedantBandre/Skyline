import type { WeatherForecast } from "../schemas/weatherSchema";

export type ForecastHour = WeatherForecast["forecast"]["forecastday"][number]["hour"][number];
export type ForecastTimeline = {
    hours: ForecastHour[];
    index: number;
    onSelect: (index: number) => void;
};

type SunEvent = { event: "sunrise" | "sunset"; time: string };

const secondsPerHour = 60 * 60;
const millisecondsPerDay = 24 * secondsPerHour * 1000;
const cityFormatters = new Map<string, Intl.DateTimeFormat>();
const timeFormatters = new Map<string, Intl.DateTimeFormat>();

function cityParts(epochMs: number, timeZone: string) {
    let formatter = cityFormatters.get(timeZone);
    if (!formatter) {
        formatter = new Intl.DateTimeFormat("en-GB", {
            timeZone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23",
        });
        cityFormatters.set(timeZone, formatter);
    }

    const parts = Object.fromEntries(formatter.formatToParts(epochMs).map(({ type, value }) => [type, value]));
    return {
        date: `${parts.year.padStart(4, "0")}-${parts.month}-${parts.day}`,
        time: `${parts.hour}:${parts.minute}`,
        minute: Number(parts.minute),
        second: parts.second,
    };
}

export function upcomingHours(forecast: WeatherForecast, nowMs: number): ForecastHour[] {
    const { minute, second } = cityParts(nowMs, forecast.location.tz_id);
    const start = Math.floor(nowMs / 1000) - minute * 60 - Number(second);
    const end = start + 24 * secondsPerHour;
    const hoursByEpoch = new Map<number, ForecastHour>();

    for (const day of forecast.forecast.forecastday) {
        for (const hour of day.hour) {
            if (hour.time_epoch >= start && hour.time_epoch < end && !hoursByEpoch.has(hour.time_epoch)) {
                hoursByEpoch.set(hour.time_epoch, hour);
            }
        }
    }

    return [...hoursByEpoch.values()].sort((first, second) => first.time_epoch - second.time_epoch).slice(0, 24);
}

export function formatTime(epochSeconds: number, timeZone: string, locale: string): string {
    const key = `${locale}:${timeZone}`;
    let formatter = timeFormatters.get(key);
    if (!formatter) {
        formatter = new Intl.DateTimeFormat(locale, {
            timeZone,
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            numberingSystem: "latn",
        });
        timeFormatters.set(key, formatter);
    }

    const parts = Object.fromEntries(formatter.formatToParts(epochSeconds * 1000).map(({ type, value }) => [type, value]));
    return `${parts.hour}:${parts.minute}`;
}

export function localDate(epochSeconds: number, timeZone: string): string {
    return cityParts(epochSeconds * 1000, timeZone).date;
}

function parseSunTime(value: string): string | null {
    const match = /^(\d{1,2}):([0-5]\d)(?:\s*([ap]m))?$/i.exec(value.trim());
    if (!match) return null;

    const [, hours, minutes, period] = match;
    const hour = Number(hours);
    if (period ? hour < 1 || hour > 12 : hour > 23) return null;

    const clockHour = period ? hour % 12 + (period.toLowerCase() === "pm" ? 12 : 0) : hour;
    return `${String(clockHour).padStart(2, "0")}:${minutes}`;
}

function sunEpoch(date: string, time: string, timeZone: string): number | null {
    const wallTime = `${date}T${time}`;
    const asUtc = Date.parse(`${wallTime}:00Z`);
    if (!Number.isFinite(asUtc) || new Date(asUtc).toISOString().slice(0, 16) !== wallTime) return null;

    const candidates: number[] = [];
    // Probes on either side of the date account for offset changes around daylight-saving transitions.
    for (const probe of [asUtc - millisecondsPerDay, asUtc, asUtc + millisecondsPerDay]) {
        const local = cityParts(probe, timeZone);
        const offset = Date.parse(`${local.date}T${local.time}:${local.second}Z`) - probe;
        const candidate = asUtc - offset;
        const actual = cityParts(candidate, timeZone);
        if (actual.date === date && actual.time === time && actual.second === "00") {
            candidates.push(candidate);
        }
    }

    // The provider gives no offset for a repeated civil time. Use its first occurrence.
    return candidates.length ? Math.min(...candidates) : null;
}

export function localSunTimes(forecast: WeatherForecast, nowMs: number) {
    const { tz_id: timeZone } = forecast.location;
    const { date, time } = cityParts(nowMs, timeZone);
    const astro = forecast.forecast.forecastday.find(day => day.date === date)?.astro;
    const rise = astro && parseSunTime(astro.sunrise);
    const set = astro && parseSunTime(astro.sunset);
    return {
        month: Number(date.slice(5, 7)),
        time,
        sunrise: rise ? sunEpoch(date, rise, timeZone) : null,
        sunset: set ? sunEpoch(date, set, timeZone) : null,
    };
}

export function nextSunEvent(forecast: WeatherForecast, nowMs: number): SunEvent | null {
    const { tz_id: timeZone } = forecast.location;
    const today = cityParts(nowMs, timeZone).date;
    let next: (SunEvent & { epochMs: number }) | null = null;

    for (const { date, astro } of forecast.forecast.forecastday) {
        if (date < today) continue;

        for (const event of ["sunrise", "sunset"] as const) {
            const time = parseSunTime(astro[event]);
            if (time === null) continue;

            const epochMs = sunEpoch(date, time, timeZone);
            if (epochMs !== null && epochMs >= nowMs && (next === null || epochMs < next.epochMs)) {
                next = { event, time, epochMs };
            }
        }
    }

    return next === null ? null : { event: next.event, time: next.time };
}
