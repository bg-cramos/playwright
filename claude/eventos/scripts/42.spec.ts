import { correr, foto, texto, seleccionar } from './lib';
import { irASeccion } from '../../utils/igglobal';
correr('parte-ver', async (page, red) => {
  const f = await page.evaluate(() => (window as any).$('#PC-4').jqxGrid('getrows').map((r: any) => [r.NoOperacion, r._state_text])); console.log('partes hoy', JSON.stringify(f));
  await seleccionar(page, 'NoOperacion', f[f.length - 1][0]); red.length = 0; await page.locator('#s2_explorer_details').click(); await page.waitForTimeout(4500); await irASeccion(page, 'Aplicaciones'); await page.waitForTimeout(1500);
  for (const r of red) if (/esvio/i.test(r.cuerpo + r.pedido)) console.log((r.url + (r.pedido ?? '')).slice(0, 200), '=>', [...new Set([...r.cuerpo.matchAll(/"\w*Desvio\w*":("[^"]*"|[\d.]+)/g)].map((m) => m[0]))].slice(0, 12));
  const g = page.locator('.tab-pane.active .jqx-grid:visible').first(); await g.locator('[role=row]').filter({ hasText: '3.09' }).first().locator('[role=gridcell]').nth(1).click({ button: 'right' }); await page.waitForTimeout(600);
  await page.locator('#_grid_insumos_contextmenu_desvios:visible').first().click({ timeout: 4000 }).catch(() => console.log('sin menú de desvíos en Consultar')); await page.waitForTimeout(3000);
  console.log((await texto(page, '.modal-dialog:visible', 800).catch(() => 'sin modal')).replace(/\n/g, ' | ')); await foto(page, '20412', '11_parte_consultar_desvios');
  for (const r of red.filter((r) => /PC-15/.test(r.pedido ?? ''))) console.log(r.cuerpo.slice(0, 500));
});
