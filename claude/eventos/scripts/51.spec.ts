import { correr, foto, abrir, seleccionar } from './lib';
correr('crm9', async (page, red) => {
  await abrir(page, 'CRM', 'Eventos'); await page.locator('[ng-click="filter()"]:visible').first().click(); const m = page.locator('.modal-dialog:visible').last(); await m.waitFor(); await page.waitForTimeout(1500);
  for (const c of ['v.VALORDD', 'v.VALORHH']) { const i = m.locator(`input[ng-model="${c}"]:visible`).nth(3); await i.fill(''); await i.pressSequentially('990', { delay: 80 }); await page.waitForTimeout(1500); const li = page.locator('ul[role=listbox] li:visible', { hasText: /^\s*\(990\)/ }).first(); if (await li.count()) await li.click(); else await i.press('Tab'); }
  await m.getByRole('button', { name: 'Aceptar' }).click(); await page.waitForTimeout(2500); await seleccionar(page, 'NoEvento', 77);
  await page.locator('[ng-click="availableStates()"]:visible').first().click(); await page.waitForTimeout(1500);
  const ops = page.locator('.dropdown-menu:visible a'); const t = (await ops.allInnerTexts()).map((x) => x.trim()).filter(Boolean); console.log('estados', t); await foto(page, '20132', '12_estados');
  const fin = page.locator('.dropdown-menu:visible a', { hasText: /cumplid|cerrad|realizad|finaliz|autoriz|termin/i }).first();
  if (!(await fin.count())) { console.log('sin estado de cierre'); return; }
  red.length = 0; await fin.click(); await page.waitForTimeout(2000); console.log((await page.locator('.modal-dialog:visible,.sweet-alert:visible,.toast:visible').allInnerTexts()).join('||').slice(0, 400));
  await page.locator('.modal-dialog:visible button:has-text("Aceptar"), .sweet-alert:visible button.confirm').first().click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(2000);
  await page.locator('[ng-click="integracionVentas()"]:visible').first().click(); await page.waitForTimeout(3500); red.length = 0; await page.getByText(/^\s*Siguiente/).filter({ visible: true }).first().click(); await page.waitForTimeout(4000);
  for (const r of red.filter((r) => /TMP-4/.test(r.url))) console.log(r.url.slice(0, 100), r.cuerpo.slice(0, 500)); await foto(page, '20132', '13_wizard_tras_estado'); await page.locator('#s2_backbutton').click();
});
