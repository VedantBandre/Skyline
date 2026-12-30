export type ConditionIcon =
    | "sun"
    | "moon"
    | "cloudSun"
    | "cloudMoon"
    | "cloud"
    | "cloudy"
    | "fog"
    | "wind"
    | "cloudSunRain"
    | "cloudMoonRain"
    | "drizzle"
    | "rain"
    | "freezing"
    | "snow"
    | "ice"
    | "thunder"
    | "unknown";

type Language = "de" | "en";
type Labels = readonly [short: string, full: string];
type Condition = readonly [icon: ConditionIcon, german: Labels, english: Labels, nightIcon?: ConditionIcon];

// Code identifiers: https://www.weatherapi.com/docs/conditions.json
const conditions: Readonly<Partial<Record<number, Condition>>> = {
    1000: ["sun", ["Sonnig", "Sonniger Himmel"], ["Sunny", "Clear skies and sunshine"]],
    1003: ["cloudSun", ["Teils bewölkt", "Zeitweise Wolken"], ["Partly cloudy", "Partly cloudy skies"], "cloudMoon"],
    1006: ["cloud", ["Wolkig", "Überwiegend bewölkt"], ["Cloudy", "Mostly cloudy skies"]],
    1009: ["cloudy", ["Bedeckt", "Geschlossene Wolkendecke"], ["Overcast", "Continuous cloud cover"]],

    1012: ["fog", ["Dunst", "Dunst mit eingeschränkter Sicht"], ["Haze", "Hazy air with reduced visibility"]],
    1015: ["fog", ["Staubdunst", "Dunst durch Staub in der Luft"], ["Dust haze", "Hazy air from suspended dust"]],
    1018: ["wind", ["Staubverwehung", "Wind wirbelt Staub auf"], ["Blowing dust", "Dust stirred up by the wind"]],
    1021: ["wind", ["Staubsturm", "Sturm mit aufgewirbeltem Staub"], ["Dust storm", "Storm carrying airborne dust"]],
    1024: ["wind", ["Sandsturm", "Sturm mit aufgewirbeltem Sand"], ["Sandstorm", "Storm carrying airborne sand"]],
    1027: ["wind", ["Starker Sandsturm", "Heftiger Sandsturm mit stark eingeschränkter Sicht"], ["Severe sandstorm", "Intense sandstorm with very poor visibility"]],
    1030: ["fog", ["Leichter Nebel", "Leichter Nebel mit eingeschränkter Sicht"], ["Mist", "Misty air with reduced visibility"]],
    1033: ["fog", ["Rauch", "Rauch in der Luft"], ["Smoke", "Airborne smoke"]],
    1036: ["fog", ["Rauchdunst", "Dunst mit Rauch in der Luft"], ["Smoky haze", "Haze caused by smoke"]],
    1039: ["fog", ["Smog", "Luftbelastung durch Smog"], ["Smog", "Air pollution from smog"]],
    1042: ["fog", ["Starker Smog", "Dichter Smog mit hoher Luftbelastung"], ["Severe smog", "Severe air pollution from smog"]],
    1045: ["fog", ["Saharastaub", "Saharastaub in der Luft"], ["Saharan dust", "Airborne dust from the Sahara"]],
    1048: ["fog", ["Staub", "Staub in der Luft"], ["Dust", "Airborne dust"]],

    1063: ["cloudSunRain", ["Schauer möglich", "Vereinzelte Schauer in der Nähe"], ["Rain nearby", "Scattered rain in the area"], "cloudMoonRain"],
    1066: ["snow", ["Schnee in der Nähe", "Örtlich Schneefall in der Umgebung"], ["Snow nearby", "Scattered snow in the area"]],
    1069: ["ice", ["Schneeregen in der Nähe", "Örtlich Schneeregen in der Umgebung"], ["Sleet nearby", "Scattered sleet in the area"]],
    1072: ["freezing", ["Gefrierender Nieselregen möglich", "Gefrierender Nieselregen in der Nähe"], ["Freezing drizzle nearby", "Patches of freezing drizzle nearby"]],
    1087: ["thunder", ["Gewitter in der Nähe", "Vereinzelte Gewitter in der Umgebung"], ["Thunder nearby", "Scattered thunderstorms in the area"]],

    1114: ["snow", ["Treibschnee", "Wind wirbelt Schnee auf"], ["Blowing snow", "Wind lifting and carrying snow"]],
    1117: ["snow", ["Schneesturm", "Schneesturm mit starkem Wind und schlechter Sicht"], ["Blizzard", "Strong winds and poor visibility in snow"]],
    1135: ["fog", ["Nebel", "Nebel mit eingeschränkter Sicht"], ["Fog", "Fog reducing visibility"]],
    1147: ["fog", ["Gefrierender Nebel", "Gefrierender Nebel mit möglicher Eisbildung"], ["Freezing fog", "Fog that may leave an icy coating"]],

    1150: ["drizzle", ["Örtlich Nieselregen", "Vereinzelt leichter Nieselregen"], ["Patchy drizzle", "Light drizzle in places"]],
    1153: ["drizzle", ["Nieselregen", "Leichter Nieselregen"], ["Drizzle", "A light drizzle"]],
    1168: ["freezing", ["Gefrierender Nieselregen", "Gefrierender Nieselregen mit möglicher Glätte"], ["Freezing drizzle", "Drizzle that may freeze on surfaces"]],
    1171: ["freezing", ["Starker gefrierender Nieselregen", "Kräftiger gefrierender Nieselregen mit möglicher Glätte"], ["Heavy freezing drizzle", "Heavy drizzle that may freeze on surfaces"]],
    1180: ["rain", ["Örtlich leichter Regen", "Vereinzelt leichter Regen"], ["Patchy light rain", "Light rain in places"]],
    1183: ["rain", ["Leichter Regen", "Regen mit geringer Intensität"], ["Light rain", "Rain falling lightly"]],
    1186: ["rain", ["Zeitweise Regen", "Zwischendurch mäßiger Regen"], ["Occasional rain", "Periods of moderate rain"]],
    1189: ["rain", ["Mäßiger Regen", "Regen mit mittlerer Intensität"], ["Moderate rain", "Rain of moderate intensity"]],
    1192: ["rain", ["Zeitweise Starkregen", "Zwischendurch kräftiger Regen"], ["Heavy rain at times", "Periods of heavy rainfall"]],
    1195: ["rain", ["Starkregen", "Starker Regen"], ["Heavy rain", "Heavy rainfall"]],
    1198: ["freezing", ["Leichter Eisregen", "Leichter gefrierender Regen mit möglicher Glätte"], ["Light freezing rain", "Light rain that may freeze on surfaces"]],
    1201: ["freezing", ["Eisregen", "Mäßiger bis starker gefrierender Regen mit möglicher Glätte"], ["Freezing rain", "Moderate to heavy rain that may freeze on surfaces"]],
    1204: ["ice", ["Leichter Schneeregen", "Leichter Niederschlag aus Regen und Schnee"], ["Light sleet", "A light mix of rain and snow"]],
    1207: ["ice", ["Schneeregen", "Mäßiger bis starker Niederschlag aus Regen und Schnee"], ["Sleet", "A moderate to heavy mix of rain and snow"]],

    1210: ["snow", ["Örtlich leichter Schnee", "Vereinzelt leichter Schneefall"], ["Patchy light snow", "Light snow in places"]],
    1213: ["snow", ["Leichter Schnee", "Leichter Schneefall"], ["Light snow", "Snow falling lightly"]],
    1216: ["snow", ["Örtlich Schnee", "Vereinzelt mäßiger Schneefall"], ["Patchy snow", "Moderate snowfall in places"]],
    1219: ["snow", ["Mäßiger Schnee", "Mäßig starker Schneefall"], ["Moderate snow", "Snow of moderate intensity"]],
    1222: ["snow", ["Örtlich starker Schnee", "Vereinzelt starker Schneefall"], ["Patchy heavy snow", "Heavy snowfall in places"]],
    1225: ["snow", ["Starker Schnee", "Kräftiger Schneefall"], ["Heavy snow", "Heavy snowfall"]],
    1237: ["ice", ["Eiskörner", "Niederschlag in Form kleiner Eiskörner"], ["Ice pellets", "Precipitation falling as small pellets of ice"]],

    1240: ["cloudSunRain", ["Leichte Schauer", "Leichte Regenschauer"], ["Light showers", "Light showers of rain"], "cloudMoonRain"],
    1243: ["rain", ["Kräftige Schauer", "Mäßige bis starke Regenschauer"], ["Rain showers", "Moderate to heavy showers of rain"]],
    1246: ["rain", ["Wolkenbruch", "Extrem kräftige Regenschauer"], ["Intense showers", "Exceptionally heavy showers of rain"]],
    1249: ["ice", ["Schneeregen", "Leichte Schauer aus Regen und Schnee"], ["Sleet showers", "Light showers of mixed rain and snow"]],
    1252: ["ice", ["Starker Schneeregen", "Mäßige bis starke Schauer aus Regen und Schnee"], ["Heavy sleet showers", "Moderate to heavy showers of mixed rain and snow"]],
    1255: ["snow", ["Leichte Schneeschauer", "Leichte Schauer mit Schnee"], ["Light snow showers", "Light showers of snow"]],
    1258: ["snow", ["Starke Schneeschauer", "Mäßige bis starke Schauer mit Schnee"], ["Heavy snow showers", "Moderate to heavy showers of snow"]],
    1261: ["ice", ["Eiskörnerschauer", "Leichte Schauer mit Eiskörnern"], ["Ice pellet showers", "Light showers of small ice pellets"]],
    1264: ["ice", ["Schauer mit Eiskörnern", "Mäßige bis starke Schauer mit Eiskörnern"], ["Heavy ice pellet showers", "Moderate to heavy showers of ice pellets"]],

    1273: ["thunder", ["Gewitter & Regen", "Vereinzelt leichter Regen mit Gewittern"], ["Thunder and rain", "Scattered storms with light rain"]],
    1276: ["thunder", ["Gewitter & Regen", "Gewitter mit mäßigem bis starkem Regen"], ["Storms and rain", "Thunderstorms with moderate to heavy rain"]],
    1279: ["thunder", ["Schneegewitter", "Vereinzelt leichter Schneefall mit Gewittern"], ["Thunder and snow", "Scattered storms with light snowfall"]],
    1282: ["thunder", ["Schneegewitter", "Gewitter mit mäßigem bis starkem Schneefall"], ["Thundersnow", "Thunderstorms with moderate to heavy snow"]],
};

const clearNight: Condition = ["moon", ["Klar", "Klarer Nachthimmel"], ["Clear", "Clear night skies"]];
const unknown: Condition = ["unknown", ["Unbekannt", "Wetterzustand unbekannt"], ["Unknown", "Weather condition unknown"]];

function conditionFor(code: number, isDay: boolean): Condition {
    if (code === 1000 && !isDay) return clearNight;
    return conditions[code] ?? unknown;
}

function iconFor(condition: Condition, isDay: boolean): ConditionIcon {
    return isDay ? condition[0] : condition[3] ?? condition[0];
}

export function getConditionIcon(code: number, isDay: boolean): ConditionIcon {
    return iconFor(conditionFor(code, isDay), isDay);
}

export function getCondition(code: number, isDay: boolean, language: Language) {
    const condition = conditionFor(code, isDay);
    const [short, full] = language === "de" ? condition[1] : condition[2];
    return { short, full, icon: iconFor(condition, isDay) };
}
