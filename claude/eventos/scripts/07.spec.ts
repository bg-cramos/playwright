import { correr, abrir, describir, foto, texto } from './lib';
correr('panorama', async (page, red) => {
  await abrir(page, 'DATATABLES > FINANCIERA', 'Valores a Cobrar de Clientes por Fecha Emisión'); await page.waitForTimeout(2500);
  console.log('DT', await page.evaluate(() => (window as any).$('#FU50088').val()), await texto(page, '.modal-dialog', 1500).catch(() => 'sin modal'), JSON.stringify(await describir(page)).slice(0, 1200)); await foto(page, '20411', '01_dt_valores');
  await page.keyboard.press('Escape');
  for (const x of await page.locator('.modal-dialog:visible button', { hasText: /Cancelar|Cerrar/ }).all()) await x.click().catch(() => {});
  await abrir(page, 'CRM', 'Eventos'); await page.waitForTimeout(1500); console.log('CRM', await page.evaluate(() => (window as any).$('#FU50088').val()), JSON.stringify((await describir(page))).slice(0, 2500)); await foto(page, '20132', '01_eventos');
  await abrir(page, 'MRP', 'Ordenes'); await page.waitForTimeout(1500); console.log('MRP', JSON.stringify((await describir(page))).slice(0, 2500)); await foto(page, '20138', '01_ordenes');
  await abrir(page, 'COMPRAS', 'Condiciones de Pagos'); await page.waitForTimeout(1500); console.log('COND', JSON.stringify((await describir(page))).slice(0, 1800));
});
