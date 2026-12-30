import assert from "node:assert/strict";
import test from "node:test";
import { getCondition, getConditionIcon } from "../src/lib/conditions.ts";

// Published identifiers only. The test and the app run without a network request.
const weatherApiCodes = [
    1000, 1003, 1006, 1009, 1012, 1015, 1018, 1021, 1024, 1027,
    1030, 1033, 1036, 1039, 1042, 1045, 1048, 1063, 1066, 1069,
    1072, 1087, 1114, 1117, 1135, 1147, 1150, 1153, 1168, 1171,
    1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1204, 1207,
    1210, 1213, 1216, 1219, 1222, 1225, 1237, 1240, 1243, 1246,
    1249, 1252, 1255, 1258, 1261, 1264, 1273, 1276, 1279, 1282,
];

test("each provider code has both labels and a weather icon in either language and light state", () => {
    for (const code of weatherApiCodes) {
        for (const isDay of [true, false]) {
            for (const language of ["de", "en"]) {
                const { short, full, icon } = getCondition(code, isDay, language);
                assert.notEqual(icon, "unknown", String(code));
                assert.ok(short.trim(), String(code));
                assert.ok(full.trim(), String(code));
                if (language === "en") {
                    assert.doesNotMatch(short, /\b[a-z]/, String(code));
                    assert.doesNotMatch(full, /\b[a-z]/, String(code));
                }
                assert.equal(icon, getConditionIcon(code, isDay), String(code));
            }
        }
    }
});

test("clear skies and day-dependent cloud and rain symbols switch at night", () => {
    assert.equal(getCondition(1000, true, "de").short, "Sonnig");
    assert.equal(getCondition(1000, false, "de").short, "Klar");
    assert.equal(getCondition(1000, false, "en").short, "Clear");
    assert.equal(getConditionIcon(1000, true), "sun");
    assert.equal(getConditionIcon(1000, false), "moon");
    assert.equal(getConditionIcon(1003, true), "cloudSun");
    assert.equal(getConditionIcon(1003, false), "cloudMoon");
    assert.equal(getConditionIcon(1063, true), "cloudSunRain");
    assert.equal(getConditionIcon(1063, false), "cloudMoonRain");
});

test("hazard wording retains the type and meaning of the event", () => {
    assert.match(getCondition(1027, true, "en").short, /severe sandstorm/i);
    assert.match(getCondition(1042, false, "de").full, /Luftbelastung/);
    assert.match(getCondition(1072, true, "en").full, /Freezing Drizzle Nearby/);
    assert.match(getCondition(1201, false, "de").full, /gefrierender Regen/);
    assert.match(getCondition(1264, true, "de").full, /Eiskörnern/);
    assert.match(getCondition(1282, false, "en").full, /thunderstorms.*snow/i);
    assert.equal(getConditionIcon(1282, false), "thunder");
});

test("unknown weather codes degrade to a localized label and neutral icon", () => {
    assert.deepEqual(getCondition(9999, true, "en"), {
        short: "Unknown",
        full: "Weather Condition Unknown",
        icon: "unknown",
    });
    assert.deepEqual(getCondition(9999, false, "de"), {
        short: "Unbekannt",
        full: "Wetterzustand unbekannt",
        icon: "unknown",
    });
});
