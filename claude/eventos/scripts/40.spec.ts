import { correr, foto, texto, describir } from './lib';
correr('desvio', async (page, red) => {
  const g = page.locator('.tab-pane.active .jqx-grid:visible').first(); await g.locator('[role=row]').filter({ hasText: '3.09' }).first().locator('[role=gridcell]').nth(1).click({ button: 'right' }); await page.waitForTimeout(700);
  console.log('menú', await page.locator('#_grid_insumos_contextmenu li:visible').allInnerTexts()); await foto(page, '20412', '08_menu_insumo');
  await page.locator('#_grid_insumos_contextmenu_desvios:visible').first().click(); await page.waitForTimeout(3500);
  console.log((await texto(page, '.modal-dialog:visible', 1200).catch(() => 'sin modal')).replace(/\n/g, ' | ')); await foto(page, '20412', '09_modal_desvios');
  console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll<any>('.modal-dialog .jqx-grid')].map((g) => { try { return (window as any).$(g).jqxGrid('getrows').map((r: any) => [r.CoDesvio, r.CoDesvioDescripcion, r.Cantidad]); } catch { return null; } }))));
  for (const r of red.filter((r) => /esvio/.test((r.pedido ?? '') + r.url + r.cuerpo.slice(0, 500)))) console.log(r.url.slice(0, 150), (r.pedido ?? '').slice(0, 200), '=>', r.cuerpo.slice(0, 400));
});
