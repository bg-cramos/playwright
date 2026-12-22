import { correr, abrir, porMenu, describir, foto, texto } from './lib';
correr('dt-valores', async (page, red) => {
  await abrir(page, 'DATATABLES > FINANCIERA', 'Valores a Cobrar de Clientes por Fecha Emisión');
  const m = page.locator('.modal-dialog:visible'); await m.waitFor();
  console.log('RANGOS', await m.evaluate((el) => JSON.stringify([...el.querySelectorAll('input,select,.ui-select-container')].filter((e: any) => e.offsetParent).map((e: any) => [e.tagName, e.id, e.getAttribute('ng-model'), e.value, e.tagName == 'SELECT' ? [...e.options].map((o: any) => o.text) : e.innerText?.slice(0, 60)]))));
  const sc = await page.evaluate(() => { const s = (window as any).angular.element([...document.querySelectorAll('.modal-dialog')].pop()!.querySelector('[ng-repeat]')).scope(); let x = s; while (x && !x.values) x = x.$parent; return JSON.stringify(x?.values?.map((v: any) => [v.CLAVE, v.VISIBLE, v.VALORDD, v.VALORHH, v.DESCRIPCION])); });
  console.log('VALUES', sc);
  await foto(page, '20411', '02_dt_filtro');
  await m.getByRole('button', { name: 'Aceptar' }).click(); await page.waitForTimeout(1000);
  if (await page.locator('#_s2_execute_datatable').isEnabled()) await page.locator('#_s2_execute_datatable').click();
  await page.waitForTimeout(5000);
  for (const r of red.filter((r) => /datatables\/execute/.test(r.url))) console.log(r.status, r.url, r.cuerpo.length, r.cuerpo.slice(0, 500));
  await foto(page, '20411', '03_dt_resultado');
  await porMenu(page, '97/1701/explorer');
  await page.locator('#add').click(); await page.waitForTimeout(3000);
  console.log('AUTO', page.url(), await texto(page, '#page-wrapper', 2500)); console.log(await page.evaluate(() => JSON.stringify([...document.querySelectorAll('select')].filter((e: any) => e.offsetParent).map((e: any) => [e.id, e.getAttribute('ng-model'), [...e.options].map((o: any) => o.text).slice(0, 12)]))));
  await foto(page, '20411', '04_auto_form');
});
