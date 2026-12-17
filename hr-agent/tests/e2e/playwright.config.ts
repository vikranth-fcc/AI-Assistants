import { defineConfig } from '@playwright/test';
import * as path from 'node:path';

// The main process picks one results folder per run; workers inherit it.
if (!process.env.HR_E2E_RUN_FOLDER) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
  const root = process.env.HR_E2E_ROOT || path.join(process.env.LOCALAPPDATA || '.', 'HrAgentTests');
  process.env.HR_E2E_RUN_FOLDER = path.join(root, 'results', stamp);
}
const runFolder = process.env.HR_E2E_RUN_FOLDER;

export default defineConfig({
  testDir: './tests',
  outputDir: path.join(runFolder, 'artifacts'),
  timeout: 5 * 60_000,
  expect: { timeout: 30_000 },
  retries: 1,
  workers: 4,
  fullyParallel: true,
  reporter: [
    ['list'],
    ['json', { outputFile: path.join(runFolder, 'playwright.json') }],
    ['html', { outputFolder: path.join(runFolder, 'html'), open: 'never' }],
  ],
  use: {
    // Google Chrome by default; HR_E2E_BROWSER=msedge uses Microsoft Edge.
    channel: process.env.HR_E2E_BROWSER || 'chrome',
    viewport: { width: 1400, height: 900 },
    screenshot: 'only-on-failure',
    acceptDownloads: true,
    locale: 'en-US',
  },
  projects: [
    { name: 'sign-in', testMatch: /sign-in\.setup\.ts/, timeout: 20 * 60_000, retries: 0 },
    { name: 'd365', testMatch: /hr-assistant\.spec\.ts/ },
    { name: 'teams', testMatch: /hr-assistant\.spec\.ts/ },
  ],
});
