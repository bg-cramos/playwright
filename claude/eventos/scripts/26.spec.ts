import { correr, porMenu, abrir, foto, texto, describir } from './lib';
correr('orden', async (page, red) => {
  await abrir(page, 'DMS', 'Expedientes'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.locator('#Descripcion').waitFor(); await page.waitForTimeout(1500);
  const u = page.locator('#CoOperacion'); if (!(await u.locator('input.ui-select-search').isVisible())) await u.locator('.ui-select-toggle').first().click(); await page.waitForTimeout(500);
  console.log('tipos', (await u.locator('.ui-select-choices-row').allInnerTexts()).join(' ; ')); await u.locator('.ui-select-choices-row').nth(1).click().catch(async () => u.locator('.ui-select-choices-row').first().click());
  await page.locator('#Descripcion').fill('QA 22-12-2026 evento 20138'); await page.locator('#Descripcion').press('Tab'); red.length = 0; await page.locator('#s2_form_save').click(); await page.waitForTimeout(3500);
  const p = red.find((r) => r.metodo === 'POST' && /QA 22-12/.test(r.pedido ?? '')); console.log(p?.pedido?.slice(0, 300), '=>', p?.cuerpo.slice(0, 300)); await foto(page, '20138', '04_exp_grabado');
  await porMenu(page, '35/35003/explorer'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(3500);
  const a = page.locator('#gridCoArticulo'); await a.click(); await a.pressSequentially('1', { delay: 100 }); await page.waitForTimeout(2500);
  console.log('art', (await page.locator('ul[role=listbox] li:visible, .jqx-listitem-element:visible, .jqx-menu:visible').allInnerTexts()).slice(0, 25).join(' ; ')); await foto(page, '20138', '05_orden_art');
  console.log(red.slice(-6).map((r) => r.url.slice(0, 180) + ' ' + r.cuerpo.slice(0, 200)).join('\n'));
});
