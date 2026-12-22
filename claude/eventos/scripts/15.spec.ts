import { correr, abrir, foto, texto, describir } from './lib';
correr('req', async (page) => {
  page.once('dialog', (d) => d.accept());
  await page.locator('button[ng-click="cancel()"]:visible').first().click().catch(() => {}); await page.locator('.sweet-alert:visible button.confirm').click({ timeout: 2000 }).catch(() => {});
  await abrir(page, 'COMPRAS', 'Requerimientos'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(4000);
  console.log(await texto(page, '#page-wrapper', 2500)); console.log(JSON.stringify(await describir(page)).slice(0, 3000));
  console.log(await page.evaluate(() => [...document.querySelectorAll('#page-wrapper input,#page-wrapper .ui-select-container')].filter((e: any) => e.offsetParent && e.id).map((e: any) => [e.tagName, e.id, e.value, e.required ?? '', e.innerText?.trim()].join('|')).join('\n')));
  await foto(page, '20522', '01_form');
});
