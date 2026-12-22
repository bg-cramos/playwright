import fs from 'node:fs';
import path from 'node:path';
import { test, chromium, Page } from '@playwright/test';
import { login } from '../../utils/igglobal';
export type Red = { url: string; metodo: string; status: number; pedido: string | null; cuerpo: string };
export const EVID = path.resolve(__dirname, '../evidencia');
/** Conecta con el navegador persistente, registra la red y ejecuta fn. */
export function correr(nombre: string, fn: (page: Page, red: Red[]) => Promise<void>) {
  test(nombre, async () => {
    const b = await chromium.connectOverCDP('http://127.0.0.1:9333');
    const ctx = b.contexts()[0] ?? (await b.newContext({ viewport: { width: 1600, height: 900 } }));
    let page = ctx.pages().find((p) => p.url().includes('igglobal')) ?? ctx.pages()[0] ?? (await ctx.newPage());
    await page.setViewportSize({ width: 1600, height: 900 });
    page.setDefaultTimeout(15_000);
    const red: Red[] = [];
    page.on('response', async (r) => {
      const t = r.request().resourceType();
      if (t !== 'xhr' && t !== 'fetch') return;
      const tapar = (t: string) => t.replace(/Bearer [\w.\-]+/g, 'Bearer ***');
      const cuerpo = tapar(await r.text().catch(() => ''));
      red.push({ url: r.url().replace(/^https?:\/\/[^/]+/, ''), metodo: r.request().method(), status: r.status(), pedido: r.request().postData() ? tapar(r.request().postData()!) : null, cuerpo });
      if (/google|\/api\/states\/all/.test(r.url())) return;
      if (r.status() >= 400 || /"success"\s*:\s*false/i.test(cuerpo)) console.log('⚠️ RED', r.status(), r.url(), '| pedido:', tapar(r.request().postData() ?? '').slice(0, 300), '| resp:', cuerpo.slice(0, 500));
    });
    const cont = page.getByRole('button', { name: 'Continuar' });
    await page.addLocatorHandler(cont.first(), async () => { await cont.first().click({ timeout: 3000 }).catch(() => {}); });
    const vistos = new Set<string>(); page.on('pageerror', (e) => vistos.has(e.message) || (vistos.add(e.message), 0) || console.log('⚠️ JS', e.message.slice(0, 200)));
    if (!page.url().includes('igglobal') || !(await page.locator('a#searchlight').isVisible())) await login(page);
    try { await fn(page, red); }
    finally {
      await foto(page, '_ultimo', nombre).catch(() => {});
      fs.writeFileSync(path.resolve(EVID, '_ultimo/red.json'), JSON.stringify(red, null, 1));
      await b.close(); // solo desconecta
    }
  });
}
export async function foto(page: Page, evento: string, nombre: string) {
  fs.mkdirSync(path.join(EVID, evento), { recursive: true });
  await page.screenshot({ path: path.join(EVID, evento, nombre.replace(/[^\w-]+/g, '_') + '.png') });
}
/** Resultados del searchlight por término: [categoría, módulo]. */
export async function buscar(page: Page, termino: string): Promise<string[]> {
  const q = page.getByRole('textbox', { name: 'Buscar con Searchlight...' });
  if (!(await q.isVisible())) await page.locator('a#searchlight').click();
  await q.fill('');
  await q.fill(termino);
  await page.waitForTimeout(1800);
  return page.locator('li.ng-spotlight-results-category').evaluateAll((cs) => cs.flatMap((c) => {
    const cat = (c.querySelector('.ng-spotlight-results-list-header') as HTMLElement)?.innerText.trim();
    return [...c.querySelectorAll('li.ng-spotlight-results-list-item')].map((i) => cat + ' › ' + (i as HTMLElement).innerText.trim().replace(/\s+/g, ' '));
  }));
}
/** Texto visible resumido. */
export const texto = async (page: Page, sel = 'body', n = 3000) => (await page.locator(sel).first().innerText()).replace(/\n\s*\n+/g, '\n').slice(0, n);
/** Abre un módulo por Searchlight ("CATEGORÍA › Módulo", tal como lo muestra) aceptando "Continuar". */
export async function abrir(page: Page, cat: string, mod: string) {
  const antes = page.url();
  const q = page.getByRole('textbox', { name: 'Buscar con Searchlight...' });
  const item = page.locator('li.ng-spotlight-results-category').filter({ has: page.locator('.ng-spotlight-results-list-header', { hasText: new RegExp('^\\s*' + cat.replace(/[>|]/g, '\\$&') + '\\s*$', 'i') }) })
    .locator('li.ng-spotlight-results-list-item').filter({ hasText: new RegExp('^\\s*' + mod.replace(/[()|.]/g, '\\$&') + '\\s*$') }).first();
  for (let i = 0; i < 3 && page.url() === antes; i++) {
    if (!(await q.isVisible())) await page.locator('a#searchlight').click({ timeout: 5000 }).catch(() => {});
    await q.fill(''); await q.fill(mod);
    await item.dblclick({ timeout: 6000 }).catch(() => {});
    await page.waitForURL((u) => u.href !== antes, { timeout: 4000 }).catch(() => {});
  }
  await page.waitForFunction(() => [...document.querySelectorAll('.breadcrumb')].some((b: any) => b.offsetParent && b.innerText.trim()), undefined, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1200);
  return page.url();
}
/** Describe la pantalla: breadcrumb, botones (ng-click/título), grillas (jqx y AG Grid) y opciones de Más. */
export async function describir(page: Page) {
  return page.evaluate(() => {
    const vis = (e: any) => !!e.offsetParent; const w = window as any;
    const botones = [...document.querySelectorAll('button,a[ng-click]')].filter((b) => vis(b) && !b.closest('nav') && b.getAttribute('ng-click')).map((b: any) => (b.id ? '#' + b.id + ' ' : '') + b.getAttribute('ng-click') + ' «' + (b.innerText.trim() || b.title || b.getAttribute('uib-tooltip') || b.getAttribute('data-original-title') || '') + '»' + (b.disabled ? ' [des]' : ''));
    const grillas = [...document.querySelectorAll('.jqx-grid')].filter(vis).map((g) => { try { const j = w.$(g); return { id: g.id, filas: (j.jqxGrid('getrows') ?? []).length, cols: j.jqxGrid('columns').records.filter((c: any) => !c.hidden).map((c: any) => c.datafield + '=' + c.text).join(', ') }; } catch { return { id: g.id }; } });
    const ag = [...document.querySelectorAll('.ag-root-wrapper')].filter(vis).map((g) => ({ ag: true, cols: [...g.querySelectorAll('.ag-header-cell-text')].map((c) => c.textContent).join(', '), filas: g.querySelectorAll('.ag-center-cols-container .ag-row').length }));
    const bc = [...document.querySelectorAll('.breadcrumb')].filter(vis).map((b: any) => b.innerText.replace(/\s+/g, ' ')).join(' ## ');
    return { url: location.hash, bc, botones: [...new Set(botones)], grillas, ag };
  });
}
/** Abre un módulo por el enlace del menú lateral (para los que el Searchlight no lista por su tope de resultados). */
export async function porMenu(page: Page, hash: string) {
  await page.evaluate((x) => (document.querySelector(`a[href="#/${x}"]`) as HTMLElement).click(), hash);
  await page.waitForFunction((x) => location.hash.endsWith(x), hash, { timeout: 10000 });
  await page.waitForTimeout(3000);
}
/** Selecciona solo la fila cuyo `campo` vale `valor` en la grilla visible del explorador. */
export async function seleccionar(page: Page, campo: string, valor: any) {
  await page.waitForFunction(([c, v]) => [...document.querySelectorAll('.jqx-grid')].some((g: any) => { try { return g.offsetParent && (window as any).$(g).jqxGrid('getrows').some((r: any) => String(r[c]).trim() == String(v)); } catch { return false; } }), [campo, valor], { timeout: 12000 });
  await page.evaluate(([c, v]) => { for (const g of document.querySelectorAll<any>('.jqx-grid')) { if (!g.offsetParent) continue; const j = (window as any).$(g); const f = (j.jqxGrid('getrows') ?? []).find((r: any) => String(r[c]).trim() == String(v)); if (!f) continue; j.jqxGrid('clearselection'); j.jqxGrid('selectrow', j.jqxGrid('getrowboundindexbyid', f.uid)); return; } }, [campo, valor]);
  await page.waitForTimeout(500);
}
/** Vuelve del formulario al explorador descartando cambios. */
export async function volver(page: Page) {
  await page.locator('#s2_backbutton:visible, button[ng-click="cancel()"]:visible').last().click({ timeout: 5000 }).catch(() => {});
  await page.locator('.sweet-alert:visible button.confirm').click({ timeout: 1500 }).catch(() => {});
  await page.waitForFunction(() => /explorer/.test(location.hash), undefined, { timeout: 10000 }).catch(() => {}); await page.waitForTimeout(1500);
}
