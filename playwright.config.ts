import { defineConfig } from '@playwright/test';

const port = 8790;
/** A throwaway database, so tests never touch the cards you made while developing. */
const data = '.wrangler/e2e';

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'e2e/results',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  webServer: {
    cwd: 'apps/server',
    command: `node -e "fs.rmSync('${data}',{recursive:true,force:true})" && npx wrangler d1 migrations apply DB --local --persist-to ${data} && npx wrangler dev --port ${port} --persist-to ${data} --var MAKER_KEY:e2e-key`,
    url: `http://localhost:${port}`,
    timeout: 60_000,
    env: { WRANGLER_HIDE_BANNER: 'true', WRANGLER_SEND_METRICS: 'false' },
  },
});
