import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/live",
  workers: 1,
  reporter: "list",
  use: {
    baseURL: process.env.MOKU_LIVE_URL ?? "http://127.0.0.1:3214",
    ...devices["Desktop Chrome"],
    trace: "off",
    screenshot: "off",
    video: "off",
  },
});
