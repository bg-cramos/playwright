import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Variables de correo (SMTP_*, MAIL_*) desde .env, si existe (ver .env.example)
if (fs.existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
  // Los borradores (tmp-tests) solo corren cuando el ejecutor los pide
  testDir: process.env.IG_BORRADOR ? './tmp-tests' : './tests',
  timeout: 180_000,
  retries: 0,
  // El usuario supervisor admite una sola sesión simultánea: las pruebas corren en secuencia.
  workers: 1,
  fullyParallel: false,
  // El reporter de correo va último: adjunta el reporte HTML ya generado
  reporter: [['list'], ['html', { open: 'never' }], ['./utils/emailReporter.ts']],
  use: {
    baseURL: process.env.IG_URL, // obligatoria, sin valor por defecto (ver utils/entorno.ts)
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    // La traza guarda la contraseña y los datos de la sesión: solo local (test-results está ignorado), nunca en CI
    trace: process.env.CI ? 'off' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 1600, height: 900 },
  },
  expect: { timeout: 15_000 },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1600, height: 900 } } }],
});
