import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: '.', timeout: 420_000, workers: 1, retries: 0, reporter: 'line', outputDir: '../../test-results-eventos', use: { actionTimeout: 15_000 }, expect: { timeout: 15_000 } });
