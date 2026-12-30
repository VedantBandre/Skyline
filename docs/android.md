# Skyline on Android

**Goal** — Tap the Sunset icon on a Galaxy S24 Ultra or Galaxy Tab S9 FE and see the dashboard without Brave’s address bar or tab controls. Keep Android’s status and navigation controls available. A normal visit in Brave should still behave like a website.

**Status** — Planning only. The current [manifest](../skyline/public/site.webmanifest) requests `browser`. The shortcut artwork has been tested on Android. Standalone launches on both target devices are still unverified.

## 1. Test the smallest launch change

1. Bring the latest `main` into `Android` before implementation. Keep Android work on this branch and review each release against `main` in a draft PR. Retain `Android` after each merge.
2. In [site.webmanifest](../skyline/public/site.webmanifest), set `display` to `standalone` and explicitly set `id` and `scope` to `/`. Keep `start_url` at `/`, the 192px and 512px icons, the maskable entry and all seven dynamic tab icons. Keep rotation unlocked.
3. Extend the existing [manifest test](../skyline/tests/dashboard.spec.ts) to check the display mode, identity, scope, start URL and icon availability. Confirm that a regular browser tab still shows the forecast, with language and theme changes working.
4. Try the HTTPS preview first. Keep weather fetching and map tiles unchanged. Defer offline caching and install prompts until there is a specific need. [Chrome’s menu installation criteria](https://developer.chrome.com/blog/update-install-criteria) support testing this approach without adding a service worker.

**Early evidence** — A local desktop Brave comparison used temporary profiles at 384 × 832 and 800 × 1280 CSS pixels. The shipped manifest produced `manifest-display-not-supported`. An in-memory copy with the three proposed fields produced no installation errors. This verifies manifest recognition only. The browser controls the [applied display mode and fallback](https://www.w3.org/TR/appmanifest/#display-modes).

## 2. Check both device layouts

Use these as starting points for emulation. Record `innerWidth` and `innerHeight` in CSS pixels on each device, including the effects of screen zoom, system bars and split screen. Keep the existing responsive grid and change it only where a test shows a problem.

| Device | Starting portrait and landscape viewports | What to check |
| --- | --- | --- |
| [Galaxy S24 Ultra](https://www.samsung.com/ae/support/mobile-devices/what-are-the-sizes-and-the-resolution-of-the-new-s24-series/) | 360 × 780, 384 × 832 and both rotations | Keep the three header controls together. Check the camera cutout, bottom gestures, menu height and forecast scrolling in short landscape windows. |
| [Galaxy Tab S9 FE](https://www.samsung.com/uk/business/tablets/galaxy-tab-s/galaxy-tab-s9-fe-wifi-silver-128gb-sm-x510nzsaeub/) | 800 × 1280, 1280 × 800 and a 600px split window | Resize across the 768px and 1280px grid changes. Check column alignment and map redraws after rotation, split-screen resizing and resume. |

Repeat with English and German, both themes, and enlarged text. Keep 320px coverage. Watch for clipped dropdowns, overlapping controls and page-wide scrolling. Verify that only the hourly strip scrolls horizontally. Check that the legend and map clock stay clear of zoom controls.

## 3. Verify a fresh home-screen launch

- On each device, record Android, One UI and Brave versions. Open the preview in a normal Brave tab and sign in to the preview if prompted. Wait for the dashboard to load.
- Use **Add to Home screen** and choose **Install** if offered. Launch from the fresh icon. [Brave’s Android flow varies by version](https://github.com/brave/brave-browser/issues/59791), and [existing shortcuts can keep old metadata](https://web.dev/learn/pwa/installation#shortcuts).
- Check a cold launch and a return from recent apps. Record visible browser controls and the result of `matchMedia("(display-mode: standalone)").matches` if remote inspection is available. Look for an uninterrupted weather view inside Skyline. External links such as GitHub may show browser controls. Returning should restore the dashboard.
- Change location, language and theme. Close and reopen the app, check those choices, then check the update time on resume. Disconnect, reconnect and check that retry restores the forecast.
- If the address bar remains, record the exact installation choice, final origin and a screenshot. Check for preview sign-in redirects outside the app scope. Compare a fresh install in Chrome on the same device to isolate Brave-specific behavior.

## Release check

Record the build, viewport, cold launch, resume and rotation results for each device in the implementation PR. Keep it in draft while a device still opens Skyline in an ordinary tab. After release, repeat the fresh launch from the production URL on both devices. A preview shortcut continues to point to its preview origin.
