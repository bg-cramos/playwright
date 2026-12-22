import { correr, foto, texto, abrir } from './lib';
import { irASeccion } from '../../utils/igglobal';
const campos = (page: any) => page.evaluate(() => [...document.querySelectorAll('#page-wrapper input,#page-wrapper select,#page-wrapper .ui-select-container')].filter((e: any) => e.offsetParent && !/focusser/.test(e.id)).map((e: any) => [e.tagName, e.id, e.value ?? '', e.required || e.getAttribute('required') ? 'REQ' : '', e.innerText?.trim().replace(/\s+/g, ' ').slice(0, 60)].join('|')).join('\n'));
correr('crm2', async (page) => {
  await abrir(page, 'CRM', 'Acciones'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(3500);
  console.log('ACCION\n' + await campos(page)); await irASeccion(page, 'Integración'); await page.waitForTimeout(900); console.log('INTEGRACION', (await texto(page, '#page-wrapper', 900)).replace(/\n/g, ' | '), '\n' + await campos(page)); await foto(page, '20132', '03_accion_integracion');
  await abrir(page, 'CRM', 'Eventos'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(4000); console.log('EVENTO', page.url(), (await texto(page, '#page-wrapper', 900)).replace(/\n/g, ' | '), '\n' + await campos(page)); await foto(page, '20132', '04_evento_form');
});
