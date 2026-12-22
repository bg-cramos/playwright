import { correr, abrir, foto, texto, porMenu } from './lib';
correr('dt-formapago', async (page, red) => {
  await page.locator('button[ng-click="cancel()"]:visible, a[ng-click="cancel()"]:visible').first().click().catch(() => {});
  await abrir(page, 'DATATABLES > FINANCIERA', 'Valores a Cobrar de Clientes por Fecha Emisión');
  const m = page.locator('.modal-dialog:visible'); await m.waitFor();
  for (const fp of ['1', '53', '55']) {
    if (!(await m.isVisible())) { await page.locator('#_s2_execute_datatable_range').click(); await m.waitFor(); }
    const i = m.locator('input[ng-model="v.VALORDD"]').first(); await i.fill(''); await i.pressSequentially(fp, { delay: 80 }); await page.waitForTimeout(1500);
    const ops = await page.locator('ul[role=listbox] li:visible').allInnerTexts(); console.log(fp, 'opciones:', ops.slice(0, 12).join(' ; '));
    const op = page.locator('ul[role=listbox] li:visible', { hasText: new RegExp(`^\\s*\\(${fp}\\)`) }).first(); if (await op.count()) await op.click(); else await i.press('Tab');
    red.length = 0; await m.getByRole('button', { name: 'Aceptar' }).click(); await page.waitForTimeout(700);
    if (!red.some((r) => /execute/.test(r.url))) await page.locator('#_s2_execute_datatable').click();
    await page.waitForTimeout(2500);
    const r = red.filter((r) => /datatables\/execute/.test(r.url)).pop(); const d = r ? JSON.parse(r.cuerpo) : null;
    console.log('FormaPago=', r?.url.match(/FormaPago=(\w*)/)?.[1], 'filas', Array.isArray(d) ? d.length : r?.cuerpo.slice(0, 200), Array.isArray(d) ? [...new Set(d.map((x: any) => x.CoOperacion))] : ''); await foto(page, '20411', '07_dt_fp_' + fp);
  }
});
