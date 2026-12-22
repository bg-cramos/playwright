import { correr, foto, texto } from './lib';
correr('auto1', async (page, red) => {
  const cont = () => texto(page, '#page-wrapper', 1800);
  await page.getByText('Analytics', { exact: true }).filter({ visible: true }).last().click(); await page.waitForTimeout(1200); console.log('A', await cont());
  const dt = page.getByText(/DataTable/i).filter({ visible: true }); console.log(await dt.allInnerTexts());
  await dt.last().click(); await page.waitForTimeout(800);
  await page.getByText(/^\s*Siguiente/).filter({ visible: true }).first().click(); await page.waitForTimeout(2500);
  console.log('B', page.url(), await cont());
  console.log(await page.evaluate(() => [...document.querySelectorAll('#page-wrapper input,#page-wrapper select,#page-wrapper .ui-select-container')].filter((e: any) => e.offsetParent).map((e: any) => e.tagName + ' ' + e.id + ' ' + e.getAttribute('ng-model')).join('\n')));
  await foto(page, '20411', '05_auto_paso2');
});
