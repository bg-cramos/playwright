import { correr, foto, seleccionar, volver, abrir } from './lib';
import { abrirExplorador, nuevoComprobante, seleccionarCuenta, cargarArticulo, irASeccion, elegirUiSelect, guardarComprobante } from '../../utils/igglobal';
correr('comp-cond', async (page, red) => {
  await page.locator('.modal-dialog:visible').getByRole('button', { name: 'Cancelar' }).last().click({ timeout: 2000 }).catch(() => {}); await volver(page);
  for (const [cat, mod, cta, art, sec] of [['Ventas', 'Pedidos', '59', { busqueda: '1002', opcion: '(1002) Artículo', cantidad: 3, precio: 3500 }, 'Cliente'], ['Compras', 'Ordenes de Compra', '10', { busqueda: '1003', opcion: '(1003) Frasco Vidrio 500ml', cantidad: 4, precio: 1250 }, 'Proveedor']] as any[]) {
    await abrirExplorador(page, mod, cat); await nuevoComprobante(page); await seleccionarCuenta(page, cta); await cargarArticulo(page, art).catch(async () => { await foto(page, '_relevo', 'modal_detalle'); await page.locator('.modal-dialog:visible').last().getByRole('button', { name: 'Aceptar' }).click(); await page.locator('#CoArticulo').waitFor({ state: 'hidden' }); });
    await irASeccion(page, sec); await page.waitForTimeout(500); await page.locator('.nav-tabs:visible li a', { hasText: 'Datos Comerciales' }).click(); await page.waitForTimeout(500);
    const u = page.locator('[ng-model="model.datos_solapas.CoCondicionCobranzaPago"]').filter({ visible: true }).first();
    console.log(mod, 'control', await u.evaluate((e: any) => e.tagName + '#' + e.id));
    await elegirUiSelect(page, u, '990'); await page.waitForTimeout(800); await foto(page, '20301', '03_' + mod + '_condicion');
    red.length = 0; await guardarComprobante(page);
    const p = red.find((r) => /"id":"COMP-100"/.test(r.pedido ?? '')); console.log(p?.pedido?.match(/"CoCondicionCobranzaPago":\d+/)?.[0], p?.cuerpo.slice(0, 200));
    const nro = p?.cuerpo.match(/"NoComprobante":"?(\d+)/)?.[1]; console.log(mod, 'NRO', nro);
    await page.waitForTimeout(1500); await seleccionar(page, 'NoComprobante', nro); red.length = 0; await page.locator('#s2_explorer_edit').click(); await page.waitForTimeout(4500);
    for (const r of red.filter((r) => /COMP-102/.test(r.url))) { const d = JSON.parse(r.cuerpo).data; console.log('EDITAR', r.url, JSON.stringify(Object.fromEntries(Object.entries(d[0] ?? {}).filter(([k]) => /perfil|ruta|vencim/i.test(k))))); }
    await volver(page);
  }
});
