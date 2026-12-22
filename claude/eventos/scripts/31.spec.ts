import { correr, foto, texto, describir, abrir } from './lib';
correr('parte', async (page, red) => {
  await page.getByText(/Órdenes de Producción \(1\)/).first().click(); await page.waitForTimeout(2500); console.log('nodo', JSON.stringify((await describir(page)).grillas).slice(0, 300)); await foto(page, '20138', '16_exp_nodo_OP');
  await abrir(page, 'MRP', 'Partes'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(4000);
  console.log((await texto(page, '#page-wrapper', 1500)).replace(/\n/g, ' | ')); await foto(page, '20412', '01_parte_form');
  await page.locator('[ng-click="pendientes_produccion()"]:visible').first().click(); await page.waitForTimeout(3000);
  console.log((await texto(page, '.modal-dialog:visible', 1200).catch(() => 'sin modal')).replace(/\n/g, ' | ')); await foto(page, '20412', '02_pendientes');
});
