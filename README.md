# Skyline

[Open Skyline](https://skyline-murex-omega.vercel.app/)

Skyline shows current conditions, the next 24 hours and a three-day forecast for a city or a point on the map. Times follow the selected location, even when your device is in another time zone.

## Using the forecast

- Pick a city or click the map. The current conditions card shows the location, update time, feels-like temperature, precipitation in millimeters and humidity.
- The tab icon follows current conditions at the selected location, even when you browse a future hour. Rain and snow take priority. Sleet and ice pellets use the snow scene, while freezing rain and drizzle use the rain scene.
- Swipe through the hourly forecast or select an hour to see the full description, chances of rain and snow, and precipitation amount. With the strip focused, use the left and right arrow keys, Home and End.
- The compact percentage shows the higher of the rain and snow probabilities. A snowflake indicates that snow is more likely. Daily bars show the low and high on a shared three-day scale. Snow and ice use pale blue, cool rain uses blue, mild temperatures use green, and warmer temperatures shift from yellow to orange and red.
- Choose temperature, precipitation, air pressure or wind from **Map Type**. Step through the forecast using the map arrows or the hourly strip. **Now** returns to current conditions.
- **More Details** shows wind speed, gusts, direction, air pressure, cloud cover, visibility, dew point and UV index. Its time label follows the selected hour. The main card always shows current conditions.
- Switch between English and German or light and dark mode. The browser remembers the last location, language and theme when local storage is available.

## Launching Skyline on Android

Open Skyline in a regular Brave tab and wait for the forecast to load. Choose **Add to Home screen**, then **Install** if offered. Launch from the new Sunset icon. Skyline requests a standalone window without the browser address bar. Android’s status and navigation controls can remain visible.

If an older shortcut still opens a tab or shows a generic icon, create a fresh one. A shortcut created from a preview opens that preview. See the [Android checks](docs/android.md) for device testing.

Open Skyline online once and let the forecast load. After the browser saves the dashboard, you can reopen it offline. Skyline stores one forecast on the device and shows it only for the matching city or map pin while the observation is less than 24 hours old. The notice shows the observation date and time in that location. Reconnecting requests fresh weather after an offline launch and enables the map. Clearing site data removes offline access until the next online visit.

## Local setup

Use Node.js 24 and npm. The app lives in the `skyline` subdirectory.

```sh
git clone https://github.com/VedantBandre/Skyline.git
cd Skyline/skyline
npm ci
```

Create `skyline/.env.local` in the repository with your [WeatherAPI](https://www.weatherapi.com/) and [MapTiler](https://www.maptiler.com/) keys.

```dotenv
VITE_API_KEY=your_weatherapi_key
VITE_MAPTILER_API_KEY=your_maptiler_key
```

These client-side values are visible in the browser. Use keys intended for browser use and apply provider restrictions where available. Keep local credentials out of Git.

```sh
npm run dev
```

## Verification

Run the following from the app directory. The automated tests use local fixtures and require no keys.

```sh
npm test
npm run lint
npm run build
npm run preview
```

For the browser checks, install Chromium once with `npx playwright install chromium` and run `npm run test:ui`. These tests intercept network requests and use a fixed clock.

## How it works

The React and TypeScript dashboard uses a single [three-day forecast](https://www.weatherapi.com/docs/forecast-api/) for the selected city or coordinates. Zod checks the fields before rendering. TanStack Query caches forecasts by location, refreshes them every five minutes while visible and keeps the last successful data for that location if a refresh fails.

Condition codes drive local German and English descriptions and SVG icons. Switching languages leaves the weather request unchanged. The hourly forecast uses timestamps for ordering across midnight and daylight-saving transitions.

The tab icon uses the same forecast and clock. On dry days it shows night outside daylight hours, sunrise for the first hour of daylight and sunset for the last. Between those hours, March through May and September through November show spring and autumn, reversed south of the equator. Other months use the sunrise or sunset scene closest in time. When sun times are unavailable, the app uses the provider’s day flag and local noon.

The map downloads separately when it enters view and the first forecast has loaded or returned an error. Leaflet combines the MapTiler basemap with [WeatherAPI forecast tiles](https://www.weatherapi.com/docs/weather-maps/). Above zoom level 6 it scales the available weather tiles. The map clock shows the tile's local time. Tiles are issued on whole UTC hours, so a forecast hour in Mumbai can show a map time of 15:30 for a 15:00 selection.

More Details uses the existing forecast for the selected location. Changing layers or stepping through hours makes no extra forecast requests. On small screens the current conditions and hourly strip come first.

## License

[GNU General Public License v3.0](LICENSE)
