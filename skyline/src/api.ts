import type { Language } from "./i18n";
import { weatherSchema } from "./schemas/weatherSchema";
import type { Coords } from "./types";

const API_KEY = import.meta.env.VITE_API_KEY;

async function getForecast(query: string, language: Language) {
    const params = new URLSearchParams({ key: API_KEY ?? "", q: query, days: "3" });
    if (language === "de") params.set("lang", language);

    const response = await fetch("https://api.weatherapi.com/v1/forecast.json?" + params);
    return weatherSchema.parse(await response.json());
}

export function getWeather({ lat, lon }: Coords, language: Language) {
    return getForecast([lat, lon].join(","), language);
}

export function getGeoCode(location: string) {
    return getForecast(location, "de");
}
