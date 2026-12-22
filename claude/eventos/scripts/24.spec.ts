import { correr, abrir, porMenu, foto, describir } from './lib';
correr('imp-prov', async (page, red) => {
  for (const n of ['Imputaciones Contables de Proveedores', 'Imputaciones de Proveedores']) {
    red.length = 0; await abrir(page, 'COMPRAS', n); await page.waitForTimeout(2500);
    for (const r of red.filter((r) => /api\/request\?/.test(r.url))) { try { const d = JSON.parse(r.cuerpo).data; if (d?.length) { console.log(n, r.url.match(/id=[\w-]+/)?.[0], d.length, JSON.stringify(d[0]).slice(0, 500)); const c: any = {}; for (const x of d) if (x.CoCuenta !== undefined) (c[x.CoCuenta] ??= []).push([x.CoCuentaContable ?? x.CoConcepto, x.Porcentaje]); console.log('multiples', JSON.stringify(Object.entries(c).filter(([, v]: any) => v.length > 1)).slice(0, 1200)); } } catch {} }
    await foto(page, '20430', '05_' + n);
  }
  await porMenu(page, '35/35003/explorer'); console.log(JSON.stringify(await describir(page)).slice(0, 2600)); await foto(page, '20138', '01_ordenes');
});
