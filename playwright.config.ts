import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Runs the production build against an embedded database and a local stand-in for Google's API.
const system = "/opt/pw-browsers/chromium";
const launchOptions = { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"], ...(!process.env.CI && existsSync(system) && { executablePath: system }) };
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  retries: 0,
  use: { baseURL: "http://localhost:3100", launchOptions, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"], launchOptions }, testMatch: /layout\.spec/ },
  ],
  webServer: [
    { command: "node tests/e2e/fake-gemini.mjs", port: 3101 },
    {
      command: "next start -p 3100", port: 3100,
      env: {
        PORT: "3100", LOCAL_DATABASE: "memory://", BETTER_AUTH_SECRET: "test-secret-3f9c1e7ab25d48c0964e", BETTER_AUTH_URL: "http://localhost:3100",
        GOOGLE_GENERATIVE_AI_API_KEY: "test", GEMINI_BASE_URL: "http://localhost:3101/v1beta", DISABLE_AUTH_RATE_LIMIT: "1", AI_REQUESTS_PER_USER_PER_DAY: "12",
      },
    },
  ],
});
