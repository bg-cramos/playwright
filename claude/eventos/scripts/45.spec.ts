import { correr, foto, abrir } from './lib';
import { irASeccion, seleccionarTypeahead } from '../../utils/igglobal';
const posts = (red: any[]) => red.filter((r) => r.metodo === 'POST' && !/SEG-4|google|visited|TMP-0"/.test((r.pedido ?? '') + r.url)).forEach((r) => console.log((r.pedido ?? '').slice(0, 700), '=>', r.status, r.cuerpo.slice(0, 300)));
correr('crm3', async (page, red) => {
  await abrir(page, 'CRM', 'Acciones'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.locator('#CoAccion').waitFor(); await page.waitForTimeout(1500);
  await page.locator('#CoAccion').fill('990'); await page.locator('#CoAccion').press('Tab'); await page.locator('#Descripcion').fill('QA PRUEBA 22-12-2026'); await page.locator('#Descripcion').press('Tab');
  const o = page.locator('#Origen'); await o.locator('.ui-select-toggle').first().click(); await page.waitForTimeout(400); console.log('orígenes', await o.locator('.ui-select-choices-row').allInnerTexts()); await o.locator('.ui-select-choices-row').first().click();
  await irASeccion(page, 'Integración'); await seleccionarTypeahead(page, page.locator('#CoArticulo'), '1002', '(1002) Artículo'); const ta = page.locator('#page-wrapper textarea:visible'); await ta.nth(0).fill('2'); await ta.nth(1).fill('3500'); await ta.nth(1).press('Tab'); await foto(page, '20132', '05_accion_cargada');
  red.length = 0; await page.locator('#s2_form_save').click(); await page.waitForTimeout(3500); posts(red); console.log(page.url(), await page.locator('.toast:visible,.modal-dialog:visible,.sweet-alert:visible').allInnerTexts());
  if (await page.locator('.modal-dialog:visible', { hasText: 'Consolidación' }).count()) return;
  await abrir(page, 'CRM', 'Eventos'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.locator('#NoInterno').waitFor(); await page.waitForTimeout(2000);
  await page.locator('#NoInterno').pressSequentially('MAC TRAVEL', { delay: 60 }); await page.waitForTimeout(2500); console.log('cuentas', await page.locator('ul[role=listbox] li:visible').allInnerTexts()); await foto(page, '20132', '06_evento_cuenta');
});
