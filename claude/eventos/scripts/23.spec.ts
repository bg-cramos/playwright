import { correr, foto, volver, seleccionar } from './lib';
import { abrirExploradorCompras, consultarPorNumero, irASeccion, abrirComprobantesCompra, buscarComprobanteCompra, consultarComprobante, volverAlExplorador } from '../../utils/igglobal';
const leer = (page: any) => page.evaluate(() => [...document.querySelectorAll<any>('.tab-pane .jqx-grid')].map((g) => { try { const r = (window as any).$(g).jqxGrid('getrows') ?? []; const pan = g.closest('.tab-pane'); return r.length ? pan.id + ' ' + pan.querySelector('.ibox-title h5')?.innerText.replace(/\s+/g, ' ') + JSON.stringify(r.map((x: any) => [x.CoCuentaContable ?? x.CoConcepto ?? x.CoProvincia, x.CoCuentaContableDesc ?? x.CoConceptoDesc ?? x.CoProvinciaDesc ?? x.Descripcion, x.Importe])) : null; } catch { return null; } }).filter(Boolean).join('\n'));
const LLN = 'A-0003-00057619';
correr('fc-prov1-post', async (page) => {
  const ver = async (n: string) => { await irASeccion(page, 'Imputaciones'); for (const t of ['Contables', 'Conceptos', 'Provincias']) { await page.locator('.nav-tabs:visible > li a', { hasText: t }).first().click(); await page.waitForTimeout(600); await foto(page, '20430', n + '_' + t); } console.log(n, await leer(page)); };
  await volver(page);
  for (const [ab, campo, valor, n] of [[() => abrirExploradorCompras(page, 'Facturas'), 'NoComprobante', 43, '03_factura'], [() => abrirComprobantesCompra(page), 'LetraLugarNumero', LLN, '04_comprobante']] as any[]) {
    await ab(); await seleccionar(page, campo, valor); await page.locator('#s2_explorer_details').click(); await page.locator('#CoCuenta, #TotalDiscriminar').first().waitFor(); await page.waitForTimeout(2500); await foto(page, '20430', n); await ver(n); await volver(page);
  }
});
