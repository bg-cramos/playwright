import { correr, foto, texto } from './lib';
correr('orden2', async (page, red) => {
  await page.locator('#gridCoArticulo').fill(''); red.length = 0;
  await page.locator('[ng-click="addedArticulo()"]:visible').first().click(); await page.waitForTimeout(3500);
  console.log((await texto(page, '.modal-dialog:visible', 1500).catch(() => 'sin modal')).replace(/\n/g, ' | '));
  console.log(await page.evaluate(() => { const m = [...document.querySelectorAll('.modal-dialog')].filter((e: any) => e.offsetParent).pop(); return m ? [...m.querySelectorAll('input,.ui-select-container,button')].filter((e: any) => e.offsetParent).map((e: any) => [e.tagName, e.id, e.value ?? '', e.innerText?.trim().slice(0, 30), e.getAttribute('ng-click')].join('|')).join('\n') : ''; }));
  await foto(page, '20138', '06_orden_modal_art');
});
