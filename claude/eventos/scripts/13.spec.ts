import { correr, foto } from './lib';
import { seleccionarTypeahead } from '../../utils/igglobal';
correr('ret-iva2', async (page, red) => {
  if (await page.locator('.modal-dialog:visible', { hasText: 'Selección de Registros' }).count()) await page.locator('.modal-dialog:visible button.close').last().click();
  await page.waitForTimeout(600);
  const m = page.locator('.modal-dialog:visible').last();
  const est = async (t: string) => console.log(t, await m.evaluate((el) => 'Aceptar deshabilitado=' + (([...el.querySelectorAll('button')].find((b: any) => b.innerText.trim() == 'Aceptar') as any).disabled) + '\n' + [...el.querySelectorAll('input,.ui-select-container,label,.label-danger,.has-error')].filter((e: any) => e.offsetParent && (e.id || e.tagName == 'LABEL')).map((e: any) => [e.tagName, e.id, 'req=' + (e.required ?? e.getAttribute('required')), 'val=' + (e.value ?? ''), e.innerText?.trim().slice(0, 50), /ng-invalid(\s|$)/.test(e.className) ? 'INVALIDO' : ''].join('|')).join('\n')));
  await m.locator('#NoOperacion').fill(String(100000 + Math.floor(Math.random() * 800000)));
  await seleccionarTypeahead(page, m.locator('#CoBancoOrigen'), process.env.CTA ?? '1000', new RegExp('^\\s*\\(' + (process.env.CTA ?? '1000') + '\\)')); await page.waitForTimeout(1500);
  await m.locator('#Importe').fill('100.00'); await m.locator('#Importe').press('Tab'); await page.waitForTimeout(500);
  await est('SOLAPA1'); await foto(page, '20418', '02_datos_basicos_completos');
  await m.locator('.nav-tabs li a', { hasText: 'Datos Adicionales' }).click(); await page.waitForTimeout(800);
  await est('SOLAPA2'); await foto(page, '20418', '03_datos_adicionales');
});
