import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4175";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL, timezoneId: "America/New_York", reducedMotion: "reduce" },
  webServer: {
    command: "npx vite build --outDir node_modules/.tmp/ui && npx vite preview --outDir node_modules/.tmp/ui --host 127.0.0.1 --port 4175 --strictPort",
    url: baseURL,
    env: { VITE_API_KEY: "fixture", VITE_MAPTILER_API_KEY: "fixture" },
  },
});
