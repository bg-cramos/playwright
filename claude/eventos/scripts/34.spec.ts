import { correr, foto, describir, abrir, volver, texto } from './lib';
correr('perfil', async (page, red) => {
  await page.locator('.nav-tabs:visible li a', { hasText: 'Insumos' }).first().click(); await page.waitForTimeout(500);
  await page.locator('#gridInsumosCoDescriptivo:visible').click(); await page.waitForTimeout(700); const b = page.locator('input[placeholder="Buscar"]:visible').first(); await b.click(); await b.pressSequentially('cor', { delay: 80 }); await page.waitForTimeout(900);
  console.log('filtro "cor" =>', await page.locator('.jqx-listitem-element:visible').allInnerTexts()); await foto(page, '20513', '02_filtro_cor'); await page.keyboard.press('Escape');
  await volver(page); 
  red.length = 0; await abrir(page, 'INDUSTRIAL', 'Perfiles'); await page.waitForTimeout(2500); console.log(JSON.stringify(await describir(page)).slice(0, 1800));
  console.log(await page.evaluate(() => { const g = [...document.querySelectorAll('.jqx-grid')].find((e: any) => e.offsetParent); return g ? JSON.stringify((window as any).$(g).jqxGrid('getrows').slice(0, 60).map((r: any) => [r.CoPerfil, r.Descripcion])) : ''; })); 
  await abrir(page, 'CONTABILIDAD', 'Transacciones Contables'); await page.locator('[ng-click="automatizarAsiento()"]:visible').click(); await page.waitForTimeout(3500); console.log(page.url(), (await texto(page, '#page-wrapper', 1500)).replace(/\n/g, ' | '), '\nMODAL', (await texto(page, '.modal-dialog:visible', 1200).catch(() => '')).replace(/\n/g, ' | ')); await foto(page, '20412', '05_asiento_automatico');
});
