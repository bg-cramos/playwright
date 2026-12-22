import { correr, foto } from './lib';
import { seleccionarTypeahead } from '../../utils/igglobal';
correr('ret-iva3', async (page) => {
  const m = page.locator('.modal-dialog:visible').last(); const ac = m.getByRole('button', { name: 'Aceptar' });
  const tab = (t: string) => m.locator('.nav-tabs li a', { hasText: t }).click();
  await tab('Datos Básicos'); await seleccionarTypeahead(page, m.locator('#CoCuentaOrigen'), '1', /^\s*\(1\)/); await page.waitForTimeout(600);
  const inv = () => m.evaluate((el) => [...el.querySelectorAll('[ng-model].ng-invalid')].map((e) => e.id));
  console.log('Solapa 1 completa, solapa 2 vacía: Aceptar habilitado =', await ac.isEnabled(), 'inválidos', await inv()); await foto(page, '20418', '04_solapa1_ok_solapa2_vacia');
  await tab('Datos Adicionales'); await m.locator('#CBU').fill('123456'); await m.locator('#CBU').press('Tab'); await page.waitForTimeout(500);
  console.log('Con certificado: habilitado =', await ac.isEnabled(), 'inválidos', await inv());
  const l = m.locator('#LetraLugarNumeroElegido'); if (!(await l.locator('input.ui-select-search').isVisible())) await l.locator('.ui-select-toggle').first().click(); await page.waitForTimeout(500);
  const o = l.locator('.ui-select-choices-row'); console.log('LLN', (await o.allInnerTexts()).slice(0, 8)); if (await o.count()) await o.first().click(); await page.waitForTimeout(500);
  console.log('Con certificado y LLN: habilitado =', await ac.isEnabled(), await inv()); await foto(page, '20418', '05_solapa2_completa');
  await m.locator('#CBU').fill(''); await m.locator('#CBU').press('Tab'); await page.waitForTimeout(400); console.log('Certificado borrado: habilitado =', await ac.isEnabled(), await inv());
  await m.getByRole('button', { name: 'Cancelar' }).click();
});
