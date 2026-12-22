import { correr, foto, volver } from './lib';
import { abrirExploradorCompras, nuevoComprobante, seleccionarCuenta, cargarArticulo, irASeccion, guardarComprobante, cargarComprobanteProveedor, comprobanteFicticio, leerTotales } from '../../utils/igglobal';
export const imput = (page: any) => page.evaluate(() => [...document.querySelectorAll<any>('.jqx-grid')].map((g) => { try { const r = (window as any).$(g).jqxGrid('getrows') ?? []; const pan = g.closest('.tab-pane'); return pan && r.length ? { panel: pan.id, titulo: pan.querySelector('.ibox-title h5')?.innerText.replace(/\s+/g, ' '), filas: r.map((x: any) => Object.fromEntries(Object.entries(x).filter(([k, v]) => /^(Co|Desc|Import|Porc|Debe|Haber)/.test(k) && v !== null && v !== ''))) } : null; } catch { return null; } }).filter(Boolean));
correr('fc-prov1', async (page, red) => {
  const cp = comprobanteFicticio('A'); await abrirExploradorCompras(page, 'Facturas'); await nuevoComprobante(page); await seleccionarCuenta(page, '1');
  console.log('cuenta', await page.locator('#CoCuenta').inputValue()); await cargarComprobanteProveedor(page, cp);
  await cargarArticulo(page, { busqueda: '1003', opcion: '(1003) Frasco Vidrio 500ml', cantidad: 1, precio: 865965.10 });
  await irASeccion(page, 'Imputaciones'); 
  for (const t of ['Contables', 'Conceptos', 'Provincias']) { await page.locator('.nav-tabs:visible > li a', { hasText: t }).first().click(); await page.waitForTimeout(700); await foto(page, '20430', '01_pre_' + t); }
  console.log('PRE', JSON.stringify(await imput(page)));
  await irASeccion(page, 'Totales'); console.log('TOT', JSON.stringify(await leerTotales(page))); await foto(page, '20430', '02_totales');
  red.length = 0; const msg = await guardarComprobante(page); console.log('LLN', cp, msg);
  const p = red.find((r) => /"id":"COMP-100"/.test(r.pedido ?? '')); const d = JSON.parse(p!.pedido!).dto; console.log(Object.keys(d).join(','), p!.cuerpo.slice(0, 200)); 
  for (const k of Object.keys(d)) if (/imput/i.test(k)) console.log(k, JSON.stringify(d[k]).slice(0, 1500));
});
