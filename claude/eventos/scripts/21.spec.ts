import { correr, foto, abrir, seleccionar } from './lib';
correr('cond-del', async (page, red) => {
  for (const [c, n] of [['VENTAS', 'Condiciones de Cobranzas'], ['COMPRAS', 'Condiciones de Pagos']]) {
    await abrir(page, c, n); await seleccionar(page, 'CoCondicion', 990);
    const f = await page.evaluate(() => { const g = [...document.querySelectorAll('.jqx-grid')].find((e: any) => e.offsetParent)!; const j = (window as any).$(g); return j.jqxGrid('getselectedrowindexes').map((i: number) => j.jqxGrid('getrowdata', i).CoCondicion); });
    if (f.length !== 1 || f[0] !== 990) throw new Error('selección inesperada ' + JSON.stringify(f)); // nunca borrar otra fila
    await page.locator('#s2_explorer_more').click(); console.log('Más:', (await page.locator('.dropdown-menu:visible a').allInnerTexts()).map((t) => t.trim()).join(' ; '));
    red.length = 0; await page.locator('.dropdown-menu:visible a', { hasText: /^\s*(Eliminar|Borrar)\s*$/ }).first().click(); await page.waitForTimeout(1500);
    const sw = page.locator('.sweet-alert:visible, .modal-dialog:visible').first(); console.log('CONFIRMA:', (await sw.innerText().catch(() => 'nada')).replace(/\s+/g, ' ').slice(0, 300)); await foto(page, '20301', '04_confirmar_' + n);
    await page.locator('.sweet-alert:visible button.confirm').click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1200); await foto(page, '20301', '05_resultado_' + n);
    console.log('RESULTADO:', (await page.locator('.toast:visible, .sweet-alert:visible, .modal-dialog:visible').allInnerTexts()).join(' || ').replace(/\s+/g, ' ').slice(0, 600)); await page.waitForTimeout(2000);
    for (const r of red.filter((r) => (r.metodo === 'POST' || r.metodo === 'DELETE') && !/SEG-4|visited|google/.test((r.pedido ?? '') + r.url))) console.log(r.metodo, r.url, (r.pedido ?? '').slice(0, 300), '=>', r.status, r.cuerpo.slice(0, 500));
    console.log('sigue en grilla:', await page.evaluate(() => { const g = [...document.querySelectorAll('.jqx-grid')].find((e: any) => e.offsetParent)!; return (window as any).$(g).jqxGrid('getrows').some((r: any) => r.CoCondicion == 990); }));
    await page.locator('.sweet-alert:visible button.confirm').click({ timeout: 1000 }).catch(() => {});
  }
});
