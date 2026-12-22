import { correr, foto, texto } from './lib';
import { abrirCobranzas, nuevaCobranza, seleccionarCliente, irASeccion } from '../../utils/igglobal';
correr('ret-iva', async (page, red) => {
  await abrirCobranzas(page); await nuevaCobranza(page); await seleccionarCliente(page);
  await irASeccion(page, 'Detalle de Valores'); await page.locator('[ng-click="add_item_valores()"]:visible').first().click();
  const m = page.locator('.modal-dialog:visible').last(); await m.waitFor(); await page.waitForTimeout(1000);
  const op = m.locator('#CoOperacion'); if (!(await op.locator('input.ui-select-search').isVisible())) await op.locator('.ui-select-toggle').first().click();
  await op.locator('input.ui-select-search').fill('RET'); await page.waitForTimeout(800);
  console.log((await op.locator('.ui-select-choices-row').allInnerTexts()).join(' ; '));
  const o = op.locator('.ui-select-choices-row', { hasText: /RET.*I\.?V\.?A/i }).first(); if (await o.count()) await o.click(); await page.waitForTimeout(2000);
  console.log(await texto(page, '.modal-dialog:visible', 2000)); await foto(page, '20418', '01_modal_ret_iva');
  console.log(await m.evaluate((el) => [...el.querySelectorAll('.nav-tabs li,input,.ui-select-container,button')].filter((e: any) => e.offsetParent).map((e: any) => [e.tagName, e.id, e.getAttribute('ng-model'), e.required, e.disabled, e.innerText?.trim().slice(0, 40), e.className.match(/ng-(in)?valid-?\w*/g)?.join(' ')].join('|')).join('\n')));
});
