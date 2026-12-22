import { correr, foto, texto, describir } from './lib';
correr('parte2', async (page, red) => {
  const m = page.locator('.modal-dialog:visible', { hasText: 'Selección de Registros' }).last();
  await m.locator('tr[data-key*="36"]').first().locator('.jqx-tree-grid-checkbox').click(); await page.waitForTimeout(500);
  console.log('tildadas', await m.locator('.jqx-tree-grid-checkbox-checked, .jqx-checkbox-check-checked').count(), await m.locator('tr[data-key]').evaluateAll((t) => t.map((x) => x.getAttribute('data-key'))));
  await m.getByRole('button', { name: 'Aceptar' }).click(); await page.waitForTimeout(6000); await foto(page, '20412', '03_parte_con_op');
  const filas = await page.evaluate(() => [...document.querySelectorAll<any>('.jqx-grid')].map((g) => { try { return { id: g.id, v: !!g.offsetParent, r: ((window as any).$(g).jqxGrid('getrows') ?? []).map((x: any) => Object.fromEntries(Object.entries(x).filter(([k, v]) => /insumo|desc|cant|desv|articulo|mano|linea|tarea/i.test(k) && v !== null && v !== '' && v !== 0))) }; } catch { return null; } }).filter((x) => x && x.r.length)); console.log(JSON.stringify(filas).slice(0, 5000));
  // combo de la fila de alta de la grilla de Insumos
  const dd = page.locator('#gridInsumosCoDescriptivo:visible'); console.log('combos', await dd.count()); if (await dd.count()) { await dd.scrollIntoViewIfNeeded(); await dd.click(); await page.waitForTimeout(1200); console.log('buscador visible', await page.locator('input[placeholder="Buscar"]:visible').count(), (await page.locator('.jqx-listitem-element:visible').allInnerTexts()).slice(0, 12)); await foto(page, '20513', '01_combo_proceso'); }
  for (const r of red.filter((r) => r.metodo === 'POST' && !/SEG-4|google|visited/.test((r.pedido ?? '') + r.url))) console.log((r.pedido ?? '').slice(0, 200), '=>', r.cuerpo.slice(0, 200));
});
