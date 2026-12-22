import { correr, foto, texto, abrir, describir, volver } from './lib';
correr('crm', async (page, red) => {
  await volver(page); await abrir(page, 'CRM', 'Eventos'); await page.locator('[ng-click="integracionVentas()"]:visible').first().click(); await page.waitForTimeout(5000);
  console.log(page.url(), (await texto(page, '#page-wrapper', 1800)).replace(/\n/g, ' | ')); await foto(page, '20132', '02_wizard');
  console.log(await page.evaluate(() => [...document.querySelectorAll('#page-wrapper input,#page-wrapper .ui-select-container')].filter((e: any) => e.offsetParent && !/focusser/.test(e.id)).map((e: any) => [e.tagName, e.id, e.getAttribute('ng-model'), e.value ?? '', e.innerText?.trim().slice(0, 40)].join('|')).join('\n')), JSON.stringify((await describir(page)).botones));
  console.log(await page.locator('li[ng-repeat="section in sections"]').allTextContents().then((x) => x.map((t) => t.trim())));
  await abrir(page, 'CRM', 'Acciones'); await page.waitForTimeout(1500); console.log(await page.evaluate(() => { const g = [...document.querySelectorAll('.jqx-grid')].find((e: any) => e.offsetParent); return g ? JSON.stringify((window as any).$(g).jqxGrid('getrows').map((r: any) => [r.CoAccion, r.Descripcion, r.CoArticulo, r.Calculo1, r.Calculo2])).slice(0, 1500) : 'sin grilla'; }));
});
