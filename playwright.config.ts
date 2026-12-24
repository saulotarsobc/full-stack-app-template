import { defineConfig } from "@playwright/test";

const api = "http://127.0.0.1:43120";
const web = "http://127.0.0.1:43121";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: web, channel: process.env.PW_CHANNEL, trace: "retain-on-failure" },
  webServer: [
    {
      command: "node apps/api/dist/main.js",
      url: api + "/health",
      env: { PORT: "43120", NODE_ENV: "production", CORS_ORIGINS: web },
    },
    {
      command: "node scripts/start-web-test.mjs",
      url: web,
      env: { PORT: "43121", HOSTNAME: "127.0.0.1", API_URL: api },
    },
  ],
});
