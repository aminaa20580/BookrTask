import { defineConfig } from '@playwright/test';

// Load the login from .env (not committed). Missing file is fine on CI,
// where the variables can be set directly.
try {
  process.loadEnvFile('.env');
} catch {
  // no .env file
}

export default defineConfig({
  testDir: './tests',
  timeout: 90_000,
  expect: { timeout: 15_000 },

  // One test at a time: every test uses the same Bookr account.
  workers: 1,
  // On CI: retry once (live site, network hiccups) and block a stray test.only.
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    browserName: 'chromium',
    // Use the real window size: maximized when headed, 1920x1080 when headless.
    // (The "Sign in" link on bookr.co is hidden on narrow windows.)
    viewport: null,
    launchOptions: { args: ['--start-maximized', '--window-size=1920,1080'] },
    actionTimeout: 15_000,
    navigationTimeout: 45_000,

    // Kept only when the test fails, to see what went wrong.
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
});
