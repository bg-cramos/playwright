import { correr, foto, texto } from './lib';
correr('asiento', async (page, red) => {
  console.log(page.url(), (await texto(page, '#page-wrapper', 1500)).replace(/\n/g, ' | ')); await foto(page, '20412', '05_asiento_automatico');
  const ind = page.getByText('Industrial', { exact: true }).filter({ visible: true }).last(); if (await ind.count()) { await ind.click(); await page.waitForTimeout(700); await page.getByText('Producción', { exact: true }).filter({ visible: true }).last().click(); await page.waitForTimeout(700); await page.getByText(/^\s*Siguiente/).filter({ visible: true }).first().click(); await page.waitForTimeout(3500); console.log(page.url(), (await texto(page, '#page-wrapper', 2500)).replace(/\n/g, ' | ')); await foto(page, '20412', '06_asiento_prod_rangos'); }
});
