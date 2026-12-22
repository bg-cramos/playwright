import { correr, foto, texto } from './lib';
import { elegirUiSelect } from '../../utils/igglobal';
correr('auto2', async (page, red) => {
  const elegir = async (t: string) => { if (!(await page.locator('#DataTable input.ui-select-search').isVisible())) await page.locator('#DataTable .ui-select-toggle').first().click({ timeout: 5000 }); await page.locator('#DataTable input.ui-select-search').fill(t); await page.waitForTimeout(700); await page.locator('#DataTable .ui-select-choices-row').filter({ hasText: t }).first().click(); await page.waitForTimeout(2500); };
  for (const [i, d] of ['Valores a Cobrar de Clientes por Fecha Emisión', 'Valores a Cobrar de Clientes por Fecha Vencimiento', 'Valores a Pagar de Proveedores por Fecha Emisión', 'Valores a Pagar de Proveedores por Fecha Vencimiento', 'Subdiario de IVA', 'Estadística de Ventas y Rentabilidad'].entries()) {
    await elegir(d);
    console.log('###', d, '\n', (await texto(page, '#page-wrapper', 2500)).split('Parámetros\n').pop()!.replace(/\n/g, ' | '));
    await foto(page, '20411', '06_auto_' + i + '_' + d);
  }
});
