import { correr, foto, texto } from './lib';
import { cargarArticulo, leerDetalle } from '../../utils/igglobal';
correr('req2', async (page, red) => {
  const s = page.locator('#CoSectorRequerimiento'); await s.locator('.ui-select-toggle').first().click(); await page.waitForTimeout(600);
  await s.locator('.ui-select-choices-row').first().click();
  await cargarArticulo(page, { busqueda: '1003', opcion: '(1003) Frasco Vidrio 500ml', cantidad: 10, precio: 1000 }).catch(async (e) => { console.log('helper:', e.message.slice(0, 300)); await foto(page, '20522', '02_modal'); console.log(await texto(page, '.modal-dialog:visible', 1500).catch(() => '')); throw e; });
  await page.waitForTimeout(1500); console.log(JSON.stringify(await leerDetalle(page)));
  console.log('Importe Moneda Local:', await page.locator('#ImportePesos').inputValue(), await page.evaluate(() => JSON.stringify((window as any).$('#grid_comprobante_detalles').jqxGrid('getrows').map((r: any) => ({ Total: r.Total, PU: r.PrecioUnitarioDigitado, IVA: r.TasaIVA, TotalDivisa: r.TotalDivisa })))));
  await foto(page, '20522', '03_cargado');
  red.length = 0; await page.locator('#s2_form_save').click(); await page.waitForTimeout(5000);
  await foto(page, '20522', '04_grabado');
  for (const r of red.filter((r) => r.metodo === 'POST')) console.log(r.url, (r.pedido ?? '').slice(0, 1500), '=>', r.cuerpo.slice(0, 400));
  console.log(await page.evaluate(() => { const g = [...document.querySelectorAll('.jqx-grid')].find((e: any) => e.offsetParent && e.id == 'RQ-1'); return g ? JSON.stringify((window as any).$(g).jqxGrid('getrows').map((r: any) => [r.NoComprobante, r.Total_Base, r.ValorDeclaradoDivisa])) : location.hash; }));
});
