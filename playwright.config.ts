import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3122',
    headless: true,
    launchOptions: {
      executablePath: '/usr/bin/google-chrome',
      args: ['--no-sandbox', '--disable-gpu'],
    },
  },
  webServer: {
    command:
      'NODE_ENV=development PORT=3122 DB_PATH=./data/e2e-academy.db APP_URL=http://localhost:3122 CORS_ORIGIN=http://localhost:3122 node dist-server/index.mjs',
    url: 'http://localhost:3122/api/health',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
