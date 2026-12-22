import { defineConfig } from "@playwright/test"

// axe on the home page and every docs page, in a real browser: `npm run a11y` after `npm run build`.
// It starts the built site on A11Y_PORT (3100 by default), or uses one already there outside CI.
// CHROME_PATH picks the browser; without it, Playwright uses the installed Chrome, as on CI's Ubuntu.
const port = Number(process.env.A11Y_PORT ?? 3100)

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${port}`,
    reducedMotion: "reduce",
    ...(process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : { channel: "chrome" }),
  },
  webServer: {
    command: `npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
