import { defineConfig, devices } from "@playwright/test"

/**
 * The Playwright setup both apps share: a production build of the app on
 * `defaultPort` (E2E_PORT overrides it) against the real local backend.
 */
export function e2eConfig(defaultPort: number) {
  const port = Number(process.env.E2E_PORT ?? defaultPort)
  const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${port}`

  return defineConfig({
    testDir: "e2e",
    // One worker: the backend allows ~5 requests per second per IP, and the
    // flows share its throttles (one code email per address per minute)
    workers: 1,
    fullyParallel: false,
    retries: process.env.CI ? 1 : 0,
    timeout: 60_000,
    expect: { timeout: 10_000 },
    reporter: process.env.CI ? "github" : "list",
    use: {
      baseURL,
      locale: "en-US",
      colorScheme: "light",
      trace: "retain-on-failure",
      screenshot: "only-on-failure",
    },
    projects: [
      {
        name: "chromium",
        use: {
          ...devices["Desktop Chrome"],
          // PLAYWRIGHT_CHANNEL=msedge (or chrome) reuses an installed browser
          channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
        },
      },
    ],
    webServer: {
      command: `pnpm build && pnpm exec next start --port ${port}`,
      url: `${baseURL}/en/login`,
      reuseExistingServer: !process.env.CI,
      timeout: 300_000,
    },
  })
}
