import { correr, foto, texto, abrir } from './lib';
correr('crm8', async (page, red) => {
  await abrir(page, 'CRM', 'Eventos'); await page.locator('[ng-click="integracionVentas()"]:visible').first().click(); await page.waitForTimeout(4000);
  const f = page.locator('#page-wrapper input[ng-model="VALOR"]:visible').first(); await f.fill('01/01/2020'); await f.press('Tab'); await page.waitForTimeout(400); await page.keyboard.press('Escape'); red.length = 0;
  await page.getByText(/^\s*Siguiente/).filter({ visible: true }).first().click(); await page.waitForTimeout(5000);
  for (const r of red.filter((r) => /TMP-4/.test(r.url))) console.log(r.url.slice(0, 260), r.cuerpo.slice(0, 700)); await foto(page, '20132', '11_wizard_rango_amplio');
  // solo vista previa: NO se finaliza (puede haber eventos ajenos)
  await page.locator('#s2_backbutton').click(); await page.waitForTimeout(1500);
});
