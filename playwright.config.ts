import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const isCI = !!process.env.CI

export default defineConfig({
  testDir: './e2e',
  // Parsers are loaded from CDNs; the largest (pyodide, sql-parser-cst) take a while.
  timeout: 90_000,
  expect: { timeout: 60_000 },
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // Mostly waiting on the network, so more workers than CPUs still help.
  workers: isCI ? 4 : undefined,
  reporter: isCI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Test the `nuxt generate` output with the production headers
    // (`e2e/serve.json`, resolved from the served directory). It builds in
    // seconds and loads much faster than the dev server.
    command: `pnpm run generate && pnpm exec serve .output/public -l ${PORT} -c ../../e2e/serve.json --no-clipboard --no-request-logging`,
    url: `http://localhost:${PORT}`,
    // Locally, a running `pnpm dev --port 3100` is reused, e.g. for debugging.
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
})
