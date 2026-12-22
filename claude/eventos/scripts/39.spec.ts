import { correr, foto, porMenu, texto, describir } from './lib';
import { seleccionarTypeahead, irASeccion } from '../../utils/igglobal';
correr('op-ruta', async (page, red) => {
  await porMenu(page, '35/35003/explorer'); const previos = await page.evaluate(() => (window as any).$('#PC-3').jqxGrid('getrows').map((r: any) => r.NoOperacion));
  await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(3000);
  await page.locator('[ng-click="addedArticulo()"]:visible').first().click(); const m = page.locator('.modal-dialog:visible').last(); await m.locator('#CoArticulo').waitFor();
  await seleccionarTypeahead(page, m.locator('#CoArticulo'), 'LOEN-001', /\(LOEN-001/); await page.waitForTimeout(1500);
  const u = m.locator('.ui-select-container:visible').first(); await u.locator('.ui-select-toggle').first().click(); await page.waitForTimeout(400); await u.locator('.ui-select-choices-row', { hasText: 'Fabricación' }).first().click();
  await m.locator('#CantidadOriginal').fill('3'); await m.locator('#CantidadOriginal').press('Tab'); await page.waitForTimeout(500); await m.getByRole('button', { name: 'Aceptar' }).click(); await page.waitForTimeout(2000);
  await page.locator('#s2_form_save').click(); await page.waitForTimeout(4500);
  const op = (await page.evaluate(() => (window as any).$('#PC-3').jqxGrid('getrows').map((r: any) => r.NoOperacion))).filter((n: number) => !previos.includes(n)); console.log('OP nueva', op);
  await porMenu(page, '35/35004/explorer'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(3500);
  await page.locator('[ng-click="pendientes_produccion()"]:visible').first().click(); const s = page.locator('.modal-dialog:visible', { hasText: 'Selección de Registros' }).last(); await s.locator(`tr[data-key="OP-${op[0]}"]`).locator('.jqx-tree-grid-checkbox').click(); await page.waitForTimeout(400);
  await s.getByRole('button', { name: 'Aceptar' }).click(); await page.waitForTimeout(5000); await irASeccion(page, 'Aplicaciones'); await page.waitForTimeout(2000); await foto(page, '20412', '07_parte_insumos');
  console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll<any>('.tab-pane .jqx-grid')].map((g) => { try { return [g.id, (window as any).$(g).jqxGrid('getrows').map((r: any) => [r.CoProceso, r.CoArticuloComponente, r.CantidadSTD, r.CantidadReal, r.CoDesvioScrap])]; } catch { return null; } }))).slice(0, 2500));
});
