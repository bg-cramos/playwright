import { correr, foto, seleccionar, volver } from './lib';
correr('req3', async (page, red) => {
  for (const [b, n] of [['#s2_explorer_details', 'consultar'], ['#s2_explorer_edit', 'editar']]) {
    await seleccionar(page, 'NoComprobante', 26); red.length = 0;
    await page.locator(b).click(); await page.waitForTimeout(4500);
    console.log(n, page.url(), 'Importe Moneda Local', await page.locator('#ImportePesos').inputValue().catch(() => '-'), await page.evaluate(() => JSON.stringify((window as any).$('#grid_comprobante_detalles').jqxGrid('getrows').map((r: any) => [r.CoArticulo, r.CantidadOriginal, r.PrecioUnitarioDigitado, r.Total]))));
    for (const r of red.filter((r) => /COMP-102/.test(r.url + r.pedido))) { console.log(r.url); const d = JSON.parse(r.cuerpo).data; console.log(d.length, JSON.stringify(Object.fromEntries(Object.entries(d[0] ?? {}).filter(([k]) => /perfil|ruta|vencim|guid/i.test(k))))); }
    await foto(page, '20522', '05_' + n); await volver(page);
  }
});
