import { correr, foto, texto, abrir, seleccionar } from './lib';
correr('cond-alta', async (page, red) => {
  for (const [c, n] of [['COMPRAS', 'Condiciones de Pagos'], ['VENTAS', 'Condiciones de Cobranzas']]) {
    if (!/form/.test(page.url()) || c === 'VENTAS') { await abrir(page, c, n); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.locator('#CoCondicion').waitFor(); await page.waitForTimeout(800); }
    for (const [k, v] of [['CoCondicion', '990'], ['Descripcion', 'QA PRUEBA 22-12-2026'], ['VencimientoDias', '7']]) { const i = page.locator('#' + k); await i.click(); await i.fill(v); await i.press('Tab'); }
    red.length = 0; await page.locator('#s2_form_save').click(); await page.waitForTimeout(2500);
    const m = page.locator('.modal-dialog:visible, .sweet-alert:visible'); if (await m.count()) { console.log('MODAL', (await m.first().innerText()).slice(0, 800)); await foto(page, '20301', '02_modal_' + n); }
    if (await page.locator('.modal-dialog:visible', { hasText: 'Consolidación' }).count()) { console.log('hay consolidación: se detiene para destildar'); return; }
    await page.waitForTimeout(1500);
    for (const r of red.filter((r) => r.metodo === 'POST' && !/SEG-4|TMP-0|visited/.test((r.pedido ?? '') + r.url))) console.log((r.pedido ?? '').slice(0, 500), '=>', r.cuerpo.slice(0, 300));
    console.log(n, page.url(), await page.evaluate(() => { const g = [...document.querySelectorAll('.jqx-grid')].find((e: any) => e.offsetParent)!; return JSON.stringify((window as any).$(g).jqxGrid('getrows').filter((r: any) => r.CoCondicion > 900)); }).then((s) => s.slice(0, 400)));
  }
});
