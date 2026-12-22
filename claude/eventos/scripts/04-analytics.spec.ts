import fs from 'node:fs';
import { correr, abrir, describir, foto, buscar } from './lib';
correr('analytics', async (page) => {
  for (const t of ['Estadísticas Contables', 'Diario General', 'Balance', 'Ley', 'Mayor', 'Sueldos', 'Resúmenes de', 'Conciliación', 'Ordenes', 'Desvíos', 'Automat']) console.log(t, '=>', (await buscar(page, t)).join(' ; '));
  for (const m of ['DataTables', 'Reporting', 'PivotTables']) {
    await abrir(page, 'ANALYTICS', m);
    await page.waitForFunction(() => /\(\d+ Registros?\)/.test(document.body.innerText), undefined, { timeout: 10000 }).catch(() => {});
    const r = await page.evaluate(() => { const g = [...document.querySelectorAll('.jqx-grid')].find((e: any) => e.offsetParent); return g ? (window as any).$(g).jqxGrid('getrows') : []; });
    fs.writeFileSync(`eventos/scripts/${m}.json`, JSON.stringify(r)); console.log(m, page.url(), r.length, JSON.stringify(r[0] ?? {}).slice(0, 700));
    await foto(page, '_relevo', m);
  }
});
