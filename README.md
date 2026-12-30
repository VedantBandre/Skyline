# Skyline

An interactive weather dashboard built with **React**, **TypeScript**, **TanStack Query** and **Zod**. [Open the live demo](https://skyline-murex-omega.vercel.app/)

![Skyline in English dark mode showing the temperature map over Europe, current conditions in Saarbrücken, hourly and daily forecasts, and detailed readings](docs/skyline-dashboard.png)

Pick a city or drop a pin to see current conditions, an hourly forecast for the next 24 hours and a three-day outlook. Select a future hour to see how the wind, visibility and chance of rain change. The map and **More Details** follow your selection while the current conditions card keeps showing the latest observation.

## From a map pin to a forecast

Skyline runs in the browser and calls WeatherAPI and MapTiler directly. Vercel serves the [Vite build](skyline/vite.config.ts). The interface uses Tailwind CSS and [Base UI](skyline/src/components/ui/select.tsx).

1. **Check the cache.** [TanStack Query](skyline/src/lib/useWeather.ts) uses the city or coordinates in the query key `["forecast", location]`. Return to a city within five minutes and its cached forecast is still fresh.
2. **Fetch one forecast.** The [API client](skyline/src/api.ts) gets current, hourly and daily readings in one WeatherAPI request. It cancels superseded requests, sets a 12-second timeout and retries transient failures once. On HTTP 429, Skyline displays a rate limit message and a **Retry** button.
3. **Validate the response.** A [Zod schema](skyline/src/schemas/weatherSchema.ts) checks coordinates, time zones, dates and readings before the result enters the cache. A missing wind gust reading leaves the rest of the forecast usable. TypeScript infers the `WeatherForecast` type from that same schema.
4. **Render the forecast.** [All four cards](skyline/src/App.tsx) share the result. Selecting an hour or switching between English and German uses the same data. TanStack Query refreshes the active forecast every five minutes while the page is visible.

## Maps and local time

[React Leaflet](skyline/src/components/Map.tsx) combines the MapTiler base map with temperature, precipitation, air pressure or wind tiles. The [map panel](skyline/src/components/MapPanel.tsx) loads its code only when it’s in view and the first forecast request has finished. Switching layers fetches new tiles without refetching the forecast.

The [hourly timeline](skyline/src/lib/forecast.ts) orders readings by timestamp and displays them in the selected location’s time zone. This keeps repeated hours distinct when daylight saving time ends. WeatherAPI timestamps [map tiles](skyline/src/lib/weatherMap.ts) on the hour in UTC. In Mumbai, selecting 15:00 brings up the 15:30 local map, the tile that falls within that forecast hour.

## Run locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/VedantBandre/Skyline.git
cd Skyline/skyline
npm ci
```

Create `.env.local` in the app directory with keys from [WeatherAPI](https://www.weatherapi.com/) and [MapTiler](https://www.maptiler.com/).

```dotenv
VITE_API_KEY=your_weatherapi_key
VITE_MAPTILER_API_KEY=your_maptiler_key
```

Vite includes these values in the browser bundle. Use keys intended for browser use, apply provider restrictions where available and keep `.env.local` out of Git.

```sh
npm run dev
```

## Tests and builds

Run these commands from `skyline/`. The [tests](skyline/tests) use local fixtures and require no API keys. Install Chromium once with `npx playwright install chromium` before running the browser tests.

| Command | Purpose |
| --- | --- |
| `npm test` | Run Node.js tests for schema validation, retries, time zones and forecast calculations. |
| `npm run test:ui` | Run Playwright tests for map interactions, keyboard navigation, responsive layouts and both languages. |
| `npm run lint` | Check the code with ESLint. |
| `npm run build` | Type-check the project and create a production build with Vite. |
| `npm run preview` | Serve the production build locally. |

## License

[GNU General Public License v3.0](LICENSE)
