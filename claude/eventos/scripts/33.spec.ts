import { correr, foto, describir } from './lib';
import { irASeccion } from '../../utils/igglobal';
correr('combo', async (page) => {
  await irASeccion(page, 'Aplicaciones'); await page.waitForTimeout(2000); await foto(page, '20412', '04_aplicaciones');
  console.log(JSON.stringify((await describir(page)).grillas).slice(0, 900), await page.locator('.nav-tabs:visible li').allInnerTexts());
  for (const t of ['Insumos', 'Mano de Obra', 'Líneas de Producción', 'Tareas']) {
    await page.locator('.nav-tabs:visible li a', { hasText: t }).first().click(); await page.waitForTimeout(900);
    const ds = page.locator('.tab-pane.active .jqx-dropdownlist:visible'); const n = await ds.count(); console.log('##', t, 'combos', n);
    for (let i = 0; i < n; i++) { await ds.nth(i).click(); await page.waitForTimeout(900);
      console.log(await ds.nth(i).getAttribute('id'), (await ds.nth(i).innerText()).trim(), 'buscador:', await page.locator('.jqx-listbox:visible input[placeholder="Buscar"], input[placeholder="Buscar"]:visible').count(), 'items', (await page.locator('.jqx-listitem-element:visible').allInnerTexts()).slice(0, 6)); await foto(page, '20513', `01_${t}_${i}`); await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
  }
});
