import { defineConfig, devices } from '@playwright/test'

/**
 * Ufuk — uçtan uca testler ve görsel kanıtlar.
 *   npm run test:e2e   → davranış testleri (mobil Chromium, 390×844)
 *   npm run evidence   → docs/reports/evidence/phase-01/ ekran görüntüleri
 * Testler production build üzerinde (vite preview) çalışır.
 */
export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  timeout: 45_000,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    locale: 'tr-TR',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
    timeout: 180_000,
  },
  projects: [
    {
      name: 'mobile',
      testDir: './tests/e2e',
      use: {
        ...devices['iPhone 13'],
        browserName: 'chromium',
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'evidence',
      testDir: './tests/evidence',
      timeout: 180_000,
      use: { browserName: 'chromium' },
    },
  ],
})
