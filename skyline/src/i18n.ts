import { createContext, useContext } from "react";

export type Language = "de" | "en";

export const LanguageContext = createContext<Language>("de");

export const mapTypes = ["tmp2m", "precip", "pressure", "wind"] as const;
export type MapType = (typeof mapTypes)[number];

const translations = {
    de: {
        appearance: "Darstellung",
        language: "Sprache",
        dark: "Dunkel",
        light: "Hell",
        zoomIn: "Vergrößern",
        zoomOut: "Verkleinern",
        locationMarker: "Ausgewählter Ort",
        location: "Ort",
        customLocation: "Benutzerdefiniert",
        mapType: "Kartentyp",
        mapTypes: {
            tmp2m: "Temperatur",
            precip: "Niederschlag",
            pressure: "Luftdruck",
            wind: "Windgeschwindigkeit",
        },
        currentWeather: "Aktuelles Wetter",
        feelsLike: "Gefühlt wie",
        wind: "Wind",
        humidity: "Feuchtigkeit",
        hourlyForecast: "24-Stunden-Vorhersage",
        hourlyForecastRegion: "Stündliche Vorhersage",
        dailyForecast: "Tägliche Vorhersage",
        additionalInfo: "Zusatzinfo",
        cloudCover: "Bewölkung",
        uvIndex: "UV-Index",
        windDirection: "Windrichtung",
        pressure: "Luftdruck",
    },
    en: {
        appearance: "Appearance",
        language: "Language",
        dark: "Dark",
        light: "Light",
        zoomIn: "Zoom in",
        zoomOut: "Zoom out",
        locationMarker: "Selected location",
        location: "Location",
        customLocation: "Custom location",
        mapType: "Map type",
        mapTypes: {
            tmp2m: "Temperature",
            precip: "Precipitation",
            pressure: "Air pressure",
            wind: "Wind speed",
        },
        currentWeather: "Current weather",
        feelsLike: "Feels like",
        wind: "Wind",
        humidity: "Humidity",
        hourlyForecast: "24-hour forecast",
        hourlyForecastRegion: "Hourly forecast",
        dailyForecast: "Daily forecast",
        additionalInfo: "Additional information",
        cloudCover: "Cloud cover",
        uvIndex: "UV index",
        windDirection: "Wind direction",
        pressure: "Air pressure",
    },
} as const;

const locales = { de: "de-DE", en: "en-GB" } as const;

export function useLanguage() {
    const language = useContext(LanguageContext);
    return { language, locale: locales[language], text: translations[language] };
}
