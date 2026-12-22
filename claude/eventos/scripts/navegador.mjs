// Navegador persistente (una sola sesión) al que se conectan los scripts por CDP.
import { chromium } from '@playwright/test';
const b = await chromium.launch({ headless: true, args: ['--remote-debugging-port=9333', '--window-size=1600,900'] });
console.log('listo');
await new Promise((r) => { b.on('disconnected', r); });
