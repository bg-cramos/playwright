import { correr, foto } from './lib';
correr('crm6', async (page, red) => {
  red.length = 0; await page.locator('#s2_explorer_refresh').click(); await page.waitForTimeout(3500);
  for (const r of red.filter((r) => /MK-33/.test(r.url))) console.log(r.url, r.cuerpo.slice(0, 900));
  await foto(page, '20132', '09_eventos_refrescado');
});
