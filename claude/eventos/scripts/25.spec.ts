import { correr, porMenu, abrir, foto, texto, describir } from './lib';
const campos = (page: any) => page.evaluate(() => [...document.querySelectorAll('#page-wrapper input,#page-wrapper .ui-select-container,#page-wrapper textarea')].filter((e: any) => e.offsetParent && e.id && !/focusser/.test(e.id)).map((e: any) => [e.tagName, e.id, e.value ?? '', e.required || e.getAttribute('required') ? 'REQ' : '', e.innerText?.trim().slice(0, 40)].join('|')).join('\n'));
correr('forms', async (page) => {
  await abrir(page, 'DMS', 'Expedientes'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(3500);
  console.log('EXP', (await texto(page, '#page-wrapper', 900)).replace(/\n/g, ' | '), '\n', await campos(page)); await foto(page, '20138', '02_exp_form');
  await porMenu(page, '35/35003/explorer'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(4000);
  console.log('ORDEN', (await texto(page, '#page-wrapper', 1200)).replace(/\n/g, ' | '), '\n', await campos(page), '\n', JSON.stringify((await describir(page))).slice(0, 2500)); await foto(page, '20138', '03_orden_form');
});
