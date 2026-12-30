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
    1000: ["sun", ["Sonnig", "Sonniger Himmel"], ["Sunny", "Clear Skies And Sunshine"]],
    1003: ["cloudSun", ["Teils bewölkt", "Zeitweise Wolken"], ["Partly Cloudy", "Partly Cloudy Skies"], "cloudMoon"],
    1006: ["cloud", ["Wolkig", "Überwiegend bewölkt"], ["Cloudy", "Mostly Cloudy Skies"]],
    1009: ["cloudy", ["Bedeckt", "Geschlossene Wolkendecke"], ["Overcast", "Continuous Cloud Cover"]],

    1012: ["fog", ["Dunst", "Dunst mit eingeschränkter Sicht"], ["Haze", "Hazy Air With Reduced Visibility"]],
    1015: ["fog", ["Staubdunst", "Dunst durch Staub in der Luft"], ["Dust Haze", "Hazy Air From Suspended Dust"]],
    1018: ["wind", ["Staubverwehung", "Wind wirbelt Staub auf"], ["Blowing Dust", "Dust Stirred Up By The Wind"]],
    1021: ["wind", ["Staubsturm", "Sturm mit aufgewirbeltem Staub"], ["Dust Storm", "Storm Carrying Airborne Dust"]],
    1024: ["wind", ["Sandsturm", "Sturm mit aufgewirbeltem Sand"], ["Sandstorm", "Storm Carrying Airborne Sand"]],
    1027: ["wind", ["Starker Sandsturm", "Heftiger Sandsturm mit stark eingeschränkter Sicht"], ["Severe Sandstorm", "Intense Sandstorm With Very Poor Visibility"]],
    1030: ["fog", ["Leichter Nebel", "Leichter Nebel mit eingeschränkter Sicht"], ["Mist", "Misty Air With Reduced Visibility"]],
    1033: ["fog", ["Rauch", "Rauch in der Luft"], ["Smoke", "Airborne Smoke"]],
    1036: ["fog", ["Rauchdunst", "Dunst mit Rauch in der Luft"], ["Smoky Haze", "Haze Caused By Smoke"]],
    1039: ["fog", ["Smog", "Luftbelastung durch Smog"], ["Smog", "Air Pollution From Smog"]],
    1042: ["fog", ["Starker Smog", "Dichter Smog mit hoher Luftbelastung"], ["Severe Smog", "Severe Air Pollution From Smog"]],
    1045: ["fog", ["Saharastaub", "Saharastaub in der Luft"], ["Saharan Dust", "Airborne Dust From The Sahara"]],
    1048: ["fog", ["Staub", "Staub in der Luft"], ["Dust", "Airborne Dust"]],

    1063: ["cloudSunRain", ["Schauer möglich", "Vereinzelte Schauer in der Nähe"], ["Rain Nearby", "Scattered Rain In The Area"], "cloudMoonRain"],
    1066: ["snow", ["Schnee in der Nähe", "Örtlich Schneefall in der Umgebung"], ["Snow Nearby", "Scattered Snow In The Area"]],
    1069: ["ice", ["Schneeregen in der Nähe", "Örtlich Schneeregen in der Umgebung"], ["Sleet Nearby", "Scattered Sleet In The Area"]],
    1072: ["freezing", ["Gefrierender Nieselregen möglich", "Gefrierender Nieselregen in der Nähe"], ["Freezing Drizzle Nearby", "Patches Of Freezing Drizzle Nearby"]],
    1087: ["thunder", ["Gewitter in der Nähe", "Vereinzelte Gewitter in der Umgebung"], ["Thunder Nearby", "Scattered Thunderstorms In The Area"]],

    1114: ["snow", ["Treibschnee", "Wind wirbelt Schnee auf"], ["Blowing Snow", "Wind Lifting And Carrying Snow"]],
    1117: ["snow", ["Schneesturm", "Schneesturm mit starkem Wind und schlechter Sicht"], ["Blizzard", "Strong Winds And Poor Visibility In Snow"]],
    1135: ["fog", ["Nebel", "Nebel mit eingeschränkter Sicht"], ["Fog", "Fog Reducing Visibility"]],
    1147: ["fog", ["Gefrierender Nebel", "Gefrierender Nebel mit möglicher Eisbildung"], ["Freezing Fog", "Fog That May Leave An Icy Coating"]],

    1150: ["drizzle", ["Örtlich Nieselregen", "Vereinzelt leichter Nieselregen"], ["Patchy Drizzle", "Light Drizzle In Places"]],
    1153: ["drizzle", ["Nieselregen", "Leichter Nieselregen"], ["Drizzle", "A Light Drizzle"]],
    1168: ["freezing", ["Gefrierender Nieselregen", "Gefrierender Nieselregen mit möglicher Glätte"], ["Freezing Drizzle", "Drizzle That May Freeze On Surfaces"]],
    1171: ["freezing", ["Starker gefrierender Nieselregen", "Kräftiger gefrierender Nieselregen mit möglicher Glätte"], ["Heavy Freezing Drizzle", "Heavy Drizzle That May Freeze On Surfaces"]],
    1180: ["rain", ["Örtlich leichter Regen", "Vereinzelt leichter Regen"], ["Patchy Light Rain", "Light Rain In Places"]],
    1183: ["rain", ["Leichter Regen", "Regen mit geringer Intensität"], ["Light Rain", "Rain Falling Lightly"]],
    1186: ["rain", ["Zeitweise Regen", "Zwischendurch mäßiger Regen"], ["Occasional Rain", "Periods Of Moderate Rain"]],
    1189: ["rain", ["Mäßiger Regen", "Regen mit mittlerer Intensität"], ["Moderate Rain", "Rain Of Moderate Intensity"]],
    1192: ["rain", ["Zeitweise Starkregen", "Zwischendurch kräftiger Regen"], ["Heavy Rain At Times", "Periods Of Heavy Rainfall"]],
    1195: ["rain", ["Starkregen", "Starker Regen"], ["Heavy Rain", "Heavy Rainfall"]],
    1198: ["freezing", ["Leichter Eisregen", "Leichter gefrierender Regen mit möglicher Glätte"], ["Light Freezing Rain", "Light Rain That May Freeze On Surfaces"]],
    1201: ["freezing", ["Eisregen", "Mäßiger bis starker gefrierender Regen mit möglicher Glätte"], ["Freezing Rain", "Moderate To Heavy Rain That May Freeze On Surfaces"]],
    1204: ["ice", ["Leichter Schneeregen", "Leichter Niederschlag aus Regen und Schnee"], ["Light Sleet", "A Light Mix Of Rain And Snow"]],
    1207: ["ice", ["Schneeregen", "Mäßiger bis starker Niederschlag aus Regen und Schnee"], ["Sleet", "A Moderate To Heavy Mix Of Rain And Snow"]],

    1210: ["snow", ["Örtlich leichter Schnee", "Vereinzelt leichter Schneefall"], ["Patchy Light Snow", "Light Snow In Places"]],
    1213: ["snow", ["Leichter Schnee", "Leichter Schneefall"], ["Light Snow", "Snow Falling Lightly"]],
    1216: ["snow", ["Örtlich Schnee", "Vereinzelt mäßiger Schneefall"], ["Patchy Snow", "Moderate Snowfall In Places"]],
    1219: ["snow", ["Mäßiger Schnee", "Mäßig starker Schneefall"], ["Moderate Snow", "Snow Of Moderate Intensity"]],
    1222: ["snow", ["Örtlich starker Schnee", "Vereinzelt starker Schneefall"], ["Patchy Heavy Snow", "Heavy Snowfall In Places"]],
    1225: ["snow", ["Starker Schnee", "Kräftiger Schneefall"], ["Heavy Snow", "Heavy Snowfall"]],
    1237: ["ice", ["Eiskörner", "Niederschlag in Form kleiner Eiskörner"], ["Ice Pellets", "Precipitation Falling As Small Pellets Of Ice"]],

    1240: ["cloudSunRain", ["Leichte Schauer", "Leichte Regenschauer"], ["Light Showers", "Light Showers Of Rain"], "cloudMoonRain"],
    1243: ["rain", ["Kräftige Schauer", "Mäßige bis starke Regenschauer"], ["Rain Showers", "Moderate To Heavy Showers Of Rain"]],
    1246: ["rain", ["Wolkenbruch", "Extrem kräftige Regenschauer"], ["Intense Showers", "Exceptionally Heavy Showers Of Rain"]],
    1249: ["ice", ["Schneeregen", "Leichte Schauer aus Regen und Schnee"], ["Sleet Showers", "Light Showers Of Mixed Rain And Snow"]],
    1252: ["ice", ["Starker Schneeregen", "Mäßige bis starke Schauer aus Regen und Schnee"], ["Heavy Sleet Showers", "Moderate To Heavy Showers Of Mixed Rain And Snow"]],
    1255: ["snow", ["Leichte Schneeschauer", "Leichte Schauer mit Schnee"], ["Light Snow Showers", "Light Showers Of Snow"]],
    1258: ["snow", ["Starke Schneeschauer", "Mäßige bis starke Schauer mit Schnee"], ["Heavy Snow Showers", "Moderate To Heavy Showers Of Snow"]],
    1261: ["ice", ["Eiskörnerschauer", "Leichte Schauer mit Eiskörnern"], ["Ice Pellet Showers", "Light Showers Of Small Ice Pellets"]],
    1264: ["ice", ["Schauer mit Eiskörnern", "Mäßige bis starke Schauer mit Eiskörnern"], ["Heavy Ice Pellet Showers", "Moderate To Heavy Showers Of Ice Pellets"]],

    1273: ["thunder", ["Gewitter & Regen", "Vereinzelt leichter Regen mit Gewittern"], ["Thunder And Rain", "Scattered Storms With Light Rain"]],
    1276: ["thunder", ["Gewitter & Regen", "Gewitter mit mäßigem bis starkem Regen"], ["Storms And Rain", "Thunderstorms With Moderate To Heavy Rain"]],
    1279: ["thunder", ["Schneegewitter", "Vereinzelt leichter Schneefall mit Gewittern"], ["Thunder And Snow", "Scattered Storms With Light Snowfall"]],
    1282: ["thunder", ["Schneegewitter", "Gewitter mit mäßigem bis starkem Schneefall"], ["Thundersnow", "Thunderstorms With Moderate To Heavy Snow"]],
};

const clearNight: Condition = ["moon", ["Klar", "Klarer Nachthimmel"], ["Clear", "Clear Night Skies"]];
const unknown: Condition = ["unknown", ["Unbekannt", "Wetterzustand unbekannt"], ["Unknown", "Weather Condition Unknown"]];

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

// Thunderstorms share an icon, but may bring rain, snow or neither.
export function precipitationType(code: number) {
    const icon = getConditionIcon(code, true);
    if (icon === "snow" || icon === "ice" || code === 1279 || code === 1282) return "snow";
    if (icon === "freezing") return "freezing";
    if (icon === "rain" || icon === "drizzle" || icon === "cloudSunRain" || code === 1273 || code === 1276) {
        return "rain";
    }
    return null;
}
