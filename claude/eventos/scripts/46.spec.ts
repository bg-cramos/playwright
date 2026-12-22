import { correr, foto, abrir, texto } from './lib';
const posts = (red: any[]) => red.filter((r) => /TMP-4\d|TMP-141|MK-|COMP-/.test((r.pedido ?? '') + r.url)).forEach((r) => console.log((r.url.slice(0, 200) + (r.pedido ?? '')).slice(0, 500), '=>', r.status, r.cuerpo.slice(0, 600)));
correr('crm4', async (page, red) => {
  await page.locator('ul[role=listbox] li:visible', { hasText: '(41)' }).first().click(); await page.waitForTimeout(1500);
  const a = page.locator('#CoAccion'); await a.locator('.ui-select-toggle').first().click(); await a.locator('input.ui-select-search').fill('QA PRUEBA'); await page.waitForTimeout(500); await a.locator('.ui-select-choices-row').first().click(); await page.waitForTimeout(1000); await foto(page, '20132', '07_evento_cargado');
  red.length = 0; console.log('guardar', await page.locator('#s2_form_save').isEnabled()); await page.locator('#s2_form_save').click(); await page.waitForTimeout(4000); posts(red.filter((r) => r.metodo === 'POST')); console.log(page.url(), await page.locator('.toast:visible,.sweet-alert:visible,.modal-dialog:visible').allInnerTexts());
  await page.locator('[ng-click="integracionVentas()"]:visible').first().click(); await page.waitForTimeout(4000);
  // rangos: Cuenta 41, Acción 990 (en orden: Cuenta dd/hh, Acción dd/hh, Integración dd/hh)
  const dd = page.locator('#page-wrapper input[ng-model="v.VALORDD"]:visible'), hh = page.locator('#page-wrapper input[ng-model="v.VALORHH"]:visible');
  for (const [i, v] of [[0, '41'], [1, '990']] as any) for (const c of [dd, hh]) { await c.nth(i).fill(''); await c.nth(i).pressSequentially(v, { delay: 80 }); await page.waitForTimeout(1300); const li = page.locator('ul[role=listbox] li:visible', { hasText: new RegExp(`^\\s*\\(${v}\\)`) }).first(); if (await li.count()) await li.click(); else await c.nth(i).press('Tab'); }
  console.log('rangos', await dd.evaluateAll((e: any[]) => e.map((x) => x.value)), await hh.evaluateAll((e: any[]) => e.map((x) => x.value))); red.length = 0;
  await page.getByText(/^\s*Siguiente/).filter({ visible: true }).first().click(); await page.waitForTimeout(4500); console.log(page.url(), (await texto(page, '#page-wrapper', 1200)).replace(/\n/g, ' | ')); posts(red); await foto(page, '20132', '08_wizard_paso2');
});
