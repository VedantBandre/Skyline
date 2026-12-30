# Skyline on Android

**Goal** — Tap the Sunset icon on a Galaxy S24 Ultra or Galaxy Tab S9 FE and see the dashboard without Brave’s address bar or tab controls. Keep Android’s status and navigation controls available. A normal visit in Brave should still behave like a website.

**Status** — Standalone launch, responsive layouts, connection recovery, dark launch colors and Phase 4B startup passed on the Galaxy S24 Ultra and Galaxy Tab S9 FE. Phase 4C needs an offline launch check on both devices.

## 1. Standalone launch

The [manifest](../skyline/public/site.webmanifest) requests `standalone` and uses `/` for the app ID, launch URL and scope. This keeps the app on the origin where it was installed. Rotation remains unlocked. The Sunset home-screen icons and seven changing tab icons are unchanged.

The [browser tests](../skyline/tests/dashboard.spec.ts) check the manifest and icon files before the dashboard loads, then exercise a regular tab separately. In temporary desktop Brave profiles, the production build passed installation checks at 360 × 780, 384 × 832, 800 × 1280 and 1280 × 800 CSS pixels. These checks cover manifest recognition. The browser controls the [applied display mode and fallback](https://www.w3.org/TR/appmanifest/#display-modes).

New weather and map requests need connectivity. See Phase 4C for reopening the saved dashboard offline.

## 2. Check both device layouts

Select a later hour near the right edge of the strip, then rotate or resize the window. The same hour should stay highlighted and fully visible, with matching details and map time. Try swiping the strip without selecting a new hour. The page should stay in place horizontally.

Run `npm run test:ui -- --grep "Android layouts"` from `skyline/` for the touch-emulated checks. They use local weather and map fixtures, simulated cutout and gesture insets, and text enlarged to 150%. For physical checks, record the actual `innerWidth` and `innerHeight` in CSS pixels where available. Screen zoom, system bars and split screen can change them.

| Device | Starting portrait and landscape viewports | What to check |
| --- | --- | --- |
| [Galaxy S24 Ultra](https://www.samsung.com/ae/support/mobile-devices/what-are-the-sizes-and-the-resolution-of-the-new-s24-series/) | 360 × 780, 384 × 832 and both rotations | Keep the three header controls together. Check the camera cutout, bottom gestures, menu height and forecast scrolling in short landscape windows. |
| [Galaxy Tab S9 FE](https://www.samsung.com/uk/business/tablets/galaxy-tab-s/galaxy-tab-s9-fe-wifi-silver-128gb-sm-x510nzsaeub/) | 800 × 1280, 1280 × 800 and a 600px split window | Resize across the 768px and 1280px grid changes. Check column alignment and map redraws after rotation, split-screen resizing and resume. |

Repeat with English and German, both themes, and enlarged text. Include a 320px window. The two selectors can stack when their labels need more room. Scroll to the last city in landscape and check that it clears the gesture area. At midnight, check the day label above the hour, the gap between the map clock and zoom buttons, and the credits below the legend.

## 3. Verify a fresh home-screen launch

Run `npm run test:ui -- tests/android.spec.ts` from `skyline/` for the browser checks. They use local fixtures, reopen a page with saved preferences, simulate a return across the selected city’s midnight and disconnect the browser. The home-screen icon and Android app switching still need a check on both devices.

- On each device, record Android, One UI and Brave versions. Open the preview in a normal Brave tab and sign in to the preview if prompted. Wait for the dashboard to load.
- Use **Add to Home screen** and choose **Install** if offered. Launch from the fresh icon. [Brave’s Android flow varies by version](https://github.com/brave/brave-browser/issues/59791), and [existing shortcuts can keep old metadata](https://web.dev/learn/pwa/installation#shortcuts).
- Check a cold launch and a return from recent apps. Record visible browser controls and the result of `matchMedia("(display-mode: standalone)").matches` if remote inspection is available. Look for an uninterrupted weather view inside Skyline. External links such as GitHub may show browser controls. Returning should restore the dashboard.
- Change location, language and theme. Close the app and reopen it from the icon. Check that the three choices are restored. Leave Skyline in the background for at least five minutes, then return. The forecast should refresh, though the provider’s observation time may stay the same.
- With a forecast loaded, disconnect the device. Look for an offline message and the last readings for that location. Change the map hour. Reconnect and check that the weather layer loads for that hour without a page reload. If a forecast request fails while online, use the retry button.
- If the address bar remains, record the exact installation choice, final origin and a screenshot. Check for preview sign-in redirects outside the app scope. Compare a fresh install in Chrome on the same device to isolate Brave-specific behavior.

## 4A. Check the launch colors

The manifest requests Skyline’s dark background (`#0b0b0c`) for the icon and name screen. The browser draws that screen before the page can read your settings. The page then uses the saved theme immediately, defaulting to dark if storage is unavailable. The browser theme color follows the dashboard toggle where supported.

On each device, add a **fresh preview icon** in Brave. An earlier shortcut may still have the old colors. Select dark mode, close Skyline and launch it from the new icon. Look for a dark background all the way to the dashboard. Repeat in light mode and expect a single transition to the light page. If a white flash remains, note whether the icon and name are still visible during it.

Run `npm run test:ui -- --grep "launch colors|home screen manifest|reopening Skyline"` from `skyline/` to check the manifest, the initial page without external styles or scripts, and theme changes after startup. These tests cannot render the Android system launch screen.

## 4B. Check startup on a slow connection

The initial HTML reserves space for the controls, forecast and map while the dashboard downloads. The browser can connect to the weather provider early. A visible map starts loading only after the first forecast succeeds or fails. Once loaded, the map stays mounted during retries and location changes.

1. Open a fresh preview on a slow connection. Check that the first layout matches the saved theme. Expect weather cards above the map on a phone in portrait and a map area above the cards on a tablet.
2. Switch languages while the readings load. Check that the controls remain usable and the forecast appears independently of the map.
3. Close and reopen Skyline. If inspecting network requests, keep the browser cache enabled. Unchanged scripts, styles and fonts under `/assets/` can be reused for a year because their filenames change with their content. The page and manifest can still update, and a fresh launch still requests weather.

Run `npm run test:ui -- --grep "launch layout|visible map waits|rate-limited"` from `skyline/` for the layout, delayed forecast, failed map and retry checks. The local preview server does not apply the hosting cache headers.

## 4C. Reopen Skyline offline

The production build includes a service worker for the dashboard. Online launches still request the page and weather. If the network fails when opening `/`, the worker uses the matching HTML, scripts, styles, fonts and icons from the last successful installation. It leaves weather requests, map code and tiles out of the offline cache.

Skyline stores one validated forecast in local storage. It must match the selected city or pin exactly. The dashboard hides saved readings once the observation reaches 24 hours old, even if Skyline stays open. The timestamp uses the forecast location’s time zone. Storage limits, clearing site data or a blocked worker can prevent offline access.

1. In Brave, open the preview online and let it finish loading. Pick a city, wait for the forecast and install the preview on the home screen. Launch it once online. Close the preview tab and swipe Skyline away from recent apps.
2. Enable airplane mode with Wi-Fi off. Launch from the preview icon. Check the city, language, theme, dated offline notice and hourly strip. The map should show a short message. Try a different city and confirm the old readings disappear.
3. Switch back to the saved city and choose a later hour. Reconnect. Check that the notice clears after a successful refresh and that the map loads for the selected hour. If a refresh fails, check the dated readings and retry button.

Run `npm run test:ui -- tests/offline.spec.ts tests/android.spec.ts` from `skyline/` to test the built worker, a cold launch across midnight, expiry and reconnection. The development server skips service worker registration.

## Release check

Keep the `Android` branch up to date with `main` and retain it after each merge. Open a draft PR for each release and record the build, viewport, cold launch, resume and rotation results for each device. Keep it in draft while a device still opens Skyline in an ordinary tab. After release, repeat the fresh launch from the production URL on both devices. A preview shortcut continues to point to its preview origin.
