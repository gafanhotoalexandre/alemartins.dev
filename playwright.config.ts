import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4183";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 2,
  reporter: "list",
  use: { baseURL, reducedMotion: "reduce", trace: "retain-on-failure" },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
      },
    },
    {
      name: "firefox",
      testIgnore: "**/accessibility.spec.ts",
      use: { browserName: "firefox" },
    },
    {
      name: "webkit",
      testIgnore: "**/accessibility.spec.ts",
      use: { browserName: "webkit" },
    },
  ],
  webServer: {
    command: "npm run preview",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
