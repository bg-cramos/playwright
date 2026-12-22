import { correr, describir, foto, texto, abrir } from './lib';
correr('resumenes', async (page, red) => {
  await abrir(page, 'ANALYTICS', 'Reporting');
  await page.waitForFunction(() => /\(\d+ Registros/.test(document.body.innerText));
  console.log(await page.evaluate(() => { let s: any; for (const e of document.querySelectorAll('[ng-controller],[ui-view],.wrapper,#page-wrapper *')) { s = (window as any).angular.element(e).scope(); if (s?.data?.length > 40) break; } return JSON.stringify((s?.data ?? []).map((r: any) => (r.Gestion ?? '') + '|' + (r.Descripcion ?? JSON.stringify(r).slice(0, 80)))); }));
  await page.evaluate(() => { location.hash = '#/30/30060/explorer'; });
  await page.waitForTimeout(6000);
  console.log(JSON.stringify(await describir(page), null, 0)); console.log(red.slice(-8).map((r) => r.status + ' ' + r.url.slice(0, 120) + ' ' + r.cuerpo.slice(0, 150)).join('\n'));
  await foto(page, '20252', '01_explorer');
});
