import { correr, abrir, foto, texto } from './lib';
correr('cond', async (page) => {
  for (const [c, n] of [['VENTAS', 'Condiciones de Cobranzas'], ['COMPRAS', 'Condiciones de Pagos']]) {
    await abrir(page, c, n); console.log(n, await page.evaluate(() => { const g = [...document.querySelectorAll('.jqx-grid')].find((e: any) => e.offsetParent)!; return g.id + JSON.stringify((window as any).$(g).jqxGrid('getrows').map((r: any) => [r.CoCondicion, r.Descripcion])); }));
    await page.locator('#s2_explorer_more').click({ timeout: 2000 }).catch(() => {});
    console.log('menus', (await page.locator('.dropdown-menu:visible a').allInnerTexts()).join(' ; ')); await page.keyboard.press('Escape');
    await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(3000);
    console.log(await texto(page, '#page-wrapper', 1200), await page.evaluate(() => [...document.querySelectorAll('#page-wrapper input,#page-wrapper .ui-select-container')].filter((e: any) => e.offsetParent && e.id).map((e: any) => [e.tagName, e.id, e.value, e.required ?? ''].join('|')).join('\n')));
    await foto(page, '20301', '01_form_' + n);
  }
});
