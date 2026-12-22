import { correr, foto, texto, seleccionar, describir, abrir, porMenu } from './lib';
import { seleccionarTypeahead } from '../../utils/igglobal';
correr('asignar', async (page, red) => {
  await seleccionar(page, 'NoOperacion', 36); await page.locator('[ng-click*="SETFILE"]:visible').first().click(); await page.waitForTimeout(2500);
  const m = page.locator('.modal-dialog:visible').last(); console.log((await m.innerText()).replace(/\n+/g, ' | ').slice(0, 600)); await foto(page, '20138', '10_modal_asignar');
  const i = m.locator('input:visible').first(); console.log(await i.getAttribute('id'));
  await seleccionarTypeahead(page, i, '104', /104/); await page.waitForTimeout(1200); await foto(page, '20138', '11_exp_elegido');
  red.length = 0; await m.getByRole('button', { name: /Aceptar|Asignar/ }).first().click(); await page.waitForTimeout(3000); await foto(page, '20138', '12_resultado');
  for (const r of red.filter((r) => r.metodo === 'POST' && !/SEG-4|google|visited/.test((r.pedido ?? '') + r.url))) console.log((r.pedido ?? '').slice(0, 350), '=>', r.cuerpo.slice(0, 250));
  console.log(await page.locator('.toast:visible,.sweet-alert:visible').allInnerTexts());
  await page.locator('#s2_explorer_refresh').click().catch(() => {}); await page.waitForTimeout(2500);
  console.log('grilla OP', JSON.stringify(await page.evaluate(() => (window as any).$('#PC-3').jqxGrid('getrows').map((r: any) => [r.NoOperacion, r.NoInternoCE])))); await foto(page, '20138', '13_grilla');
  await abrir(page, 'DMS', 'Expedientes'); await seleccionar(page, 'NoInternoCE', 104); red.length = 0; await page.locator('#s2_explorer_details').click(); await page.waitForTimeout(4500);
  console.log((await texto(page, '#page-wrapper', 1800)).replace(/\n/g, ' | ')); console.log(JSON.stringify((await describir(page)).grillas).slice(0, 1500)); await foto(page, '20138', '14_expediente');
  for (const r of red.filter((r) => /"NoOperacion":36\b/.test(r.cuerpo))) console.log('contiene OP 36:', r.url.slice(0, 200), r.cuerpo.slice(0, 300));
});
