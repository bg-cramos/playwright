import { correr, foto, abrir, seleccionar } from './lib';
correr('final', async (page, red) => {
  // 20132: último intento con estado Cumplido
  await abrir(page, 'CRM', 'Eventos'); await page.locator('[ng-click="filter()"]:visible').first().click(); const m = page.locator('.modal-dialog:visible').last(); await m.waitFor(); await page.waitForTimeout(1500); red.length = 0;
  for (const c of ['v.VALORDD', 'v.VALORHH']) { const i = m.locator(`input[ng-model="${c}"]:visible`).nth(3); await i.fill(''); await i.pressSequentially('990', { delay: 80 }); await page.waitForTimeout(1500); const li = page.locator('ul[role=listbox] li:visible', { hasText: /^\s*\(990\)/ }).first(); if (await li.count()) await li.click(); else await i.press('Tab'); }
  for (const r of red.filter((r) => /autocomplete/.test(r.url)).slice(0, 2)) console.log('AUTOCOMPLETE', r.status, r.url, r.cuerpo.slice(0, 300));
  await m.getByRole('button', { name: 'Aceptar' }).click(); await page.waitForTimeout(2500); await seleccionar(page, 'NoEvento', 77); await page.locator('[ng-click="availableStates()"]:visible').first().click(); await page.waitForTimeout(1200); await page.locator('.dropdown-menu:visible a', { hasText: /^\s*Cumplido\s*$/ }).first().click(); await page.waitForTimeout(2500);
  await page.locator('[ng-click="integracionVentas()"]:visible').first().click(); await page.waitForTimeout(3500); red.length = 0; await page.getByText(/^\s*Siguiente/).filter({ visible: true }).first().click(); await page.waitForTimeout(3500);
  for (const r of red.filter((r) => /TMP-4/.test(r.url))) console.log(r.url.match(/id=TMP-\d+/)?.[0], r.cuerpo.slice(0, 200)); await foto(page, '20132', '14_wizard_cumplido'); await page.locator('#s2_backbutton').click(); await page.waitForTimeout(1500);
  // 20354: autocomplete desde una pantalla común
  await abrir(page, 'COMPRAS', 'Requerimientos'); await page.locator('[ng-click="filter()"]:visible').first().click(); await page.locator('.modal-dialog:visible').last().waitFor(); await page.waitForTimeout(1500); red.length = 0;
  const i = page.locator('.modal-dialog:visible input[ng-model="v.VALORDD"]:visible'); console.log('inputs', await i.count()); for (let k = 0; k < Math.min(4, await i.count()); k++) { await i.nth(k).fill(''); await i.nth(k).pressSequentially('1', { delay: 60 }); await page.waitForTimeout(1300); }
  await foto(page, '20354', '01_autocomplete'); for (const r of red.filter((r) => /autocomplete/.test(r.url)).slice(0, 5)) console.log('AC', r.status, r.url, r.cuerpo.slice(0, 200)); await page.keyboard.press('Escape');
});
