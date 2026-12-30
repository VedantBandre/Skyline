# Skyline on Android

**Goal** — Tap the Sunset icon on a Galaxy S24 Ultra or Galaxy Tab S9 FE and see the dashboard without Brave’s address bar or tab controls. Keep Android’s status and navigation controls available. A normal visit in Brave should still behave like a website.

**Status** — Phase 1 requests standalone launch. The shortcut artwork has been tested on Android. Fresh home-screen launches on the Galaxy S24 Ultra and Galaxy Tab S9 FE still need device verification.

## 1. Standalone launch

The [manifest](../skyline/public/site.webmanifest) requests `standalone` and uses `/` for the app ID, launch URL and scope. This keeps the app on the origin where it was installed. Rotation remains unlocked. The Sunset home-screen icons and seven changing tab icons are unchanged.

The [browser tests](../skyline/tests/dashboard.spec.ts) check the manifest and icon files before the dashboard loads, then exercise a regular tab separately. In temporary desktop Brave profiles, the production build passed installation checks at 360 × 780, 384 × 832, 800 × 1280 and 1280 × 800 CSS pixels. These checks cover manifest recognition. The browser controls the [applied display mode and fallback](https://www.w3.org/TR/appmanifest/#display-modes).

Weather and map requests still need connectivity. This phase leaves offline caching and install prompts for later. [Chrome’s menu installation criteria](https://developer.chrome.com/blog/update-install-criteria) support testing the menu flow without adding a service worker.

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

Keep the `Android` branch up to date with `main` and retain it after each merge. Open a draft PR for each release and record the build, viewport, cold launch, resume and rotation results for each device. Keep it in draft while a device still opens Skyline in an ordinary tab. After release, repeat the fresh launch from the production URL on both devices. A preview shortcut continues to point to its preview origin.
