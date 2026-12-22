import { test, expect, Page, Locator } from '@playwright/test';
import { login, abrirExplorador, nuevoComprobante, seleccionarCuenta, seleccionarTypeahead, leerDetalle, volverAlExplorador } from '../utils/igglobal';

/**
 * Reclamo de la cotización 770: la línea queda en $0 aunque Componentes tenga precio.
 * Cada caso carga 1SE-REL-1, completa el Asistente de Insumos, cierra Componentes y compara la línea
 * con el "Precio Total" de Componentes. Nunca graba la cotización.
 */
const CLIENTE = '1';
const ARTICULO = '1SE-REL-1';
// Un insumo por slot; solo el último tiene precio
const INSUMOS = ['10XX-SIN-17', '10XX-SIN-15', '10XX-SIN-16', '5SE-REL-ESP4'];

const aNumero = (t: string) => Number(t.replace(/,/g, ''));
const modal = (page: Page, titulo: RegExp) => page.locator('.modal-content:visible', { hasText: titulo }).last();
const componentes = (page: Page) => modal(page, /^\s*Componentes/);
const asistente = (page: Page) => modal(page, /^\s*Asistente de Insumos/);
const aceptarAsistente = (page: Page) => page.locator('#CargaSlotsInsumos_ok:visible');

/** Demora la respuesta de los guardados de insumos (TMP-9): `demoras[i]` ms para el i-ésimo. */
async function demorarGuardados(page: Page, demoras: number[]) {
  let i = 0;
  await page.route(/\/api\/request/, async (ruta) => {
    const ms = /"id"\s*:\s*"TMP-9"/.test(ruta.request().postData() ?? '') ? (demoras[i++] ?? 0) : 0;
    if (ms) await new Promise((r) => setTimeout(r, ms));
    await ruta.continue();
  });
}

async function abrirComponentes(page: Page) {
  await login(page);
  await abrirExplorador(page, 'Cotizaciones');
  await nuevoComprobante(page);
  await seleccionarCuenta(page, CLIENTE);

  await page.locator('.ng-scope > .ibox-tools > a').first().click();
  const articulo = page.locator('#CoArticulo');
  await expect(articulo).toBeVisible();
  await seleccionarTypeahead(page, articulo, ARTICULO, new RegExp(`\\(${ARTICULO}\\)`, 'i'));
  const cantidad = page.locator('#CantidadOriginal');
  await expect(cantidad).toBeEditable();
  await cantidad.fill('1');
  await cantidad.press('Tab');
  await modal(page, /^\s*Detalle/).getByRole('button', { name: 'Aceptar', exact: true }).click();
  await expect.poll(async () => (await leerDetalle(page)).length, { message: 'línea agregada' }).toBe(1);

  await page.evaluate(() => {
    const grilla = (window as any).$('#grid_comprobante_detalles');
    grilla.jqxGrid('clearselection');
    grilla.jqxGrid('selectrow', grilla.jqxGrid('getrows')[0].boundindex);
  });
  await page.locator('a[ng-click="componentesClick()"]:visible').click();
  await componentes(page).getByText('Asistente de Insumos', { exact: true }).click();
  await expect(asistente(page)).toBeVisible();
}

/** Tilda un insumo del slot actual. */
async function tildar(page: Page, codigo: string) {
  await expect
    .poll(
      () =>
        asistente(page).evaluate((m, c) => {
          const $ = (window as any).$;
          for (const g of Array.from(m.querySelectorAll('.jqx-grid'))) {
            const fila = ($(g).jqxGrid('getrows') ?? []).find((r: any) => 'Seleccionado' in r && String(r.CoArticuloComponente).includes(c));
            if (!fila) continue;
            if (!fila.Seleccionado) $(g).jqxGrid('setcellvalue', fila.boundindex, 'Seleccionado', 1);
            return true;
          }
          return false;
        }, codigo),
      { message: `insumo ${codigo} en el asistente` },
    )
    .toBe(true);
}

/** Pasa al slot siguiente. */
async function siguiente(page: Page) {
  await asistente(page).evaluate((m) => {
    let scope = (window as any).angular.element(m.querySelector('.jqx-grid')).scope();
    while (scope && !scope.next) scope = scope.$parent;
    scope.next();
    scope.$applyAsync();
  });
}

/** Completa los 4 slots; con `esperar`, aguarda que cada insumo quede guardado antes de seguir. */
async function completarAsistente(page: Page, esperar: (codigo: string) => boolean = () => true) {
  for (const [i, codigo] of INSUMOS.entries()) {
    const guardado = page.waitForResponse((r) => /"id"\s*:\s*"TMP-9"/.test(r.request().postData() ?? ''), { timeout: 30_000 });
    guardado.catch(() => {});
    await tildar(page, codigo);
    if (esperar(codigo)) await guardado;
    if (i < INSUMOS.length - 1) await siguiente(page);
  }
  await expect(aceptarAsistente(page)).toBeEnabled({ timeout: 30_000 });
  await aceptarAsistente(page).click();
  await expect(asistente(page)).toBeHidden();
}

/** Precio de Componentes; con precio 0 no habría nada que comprobar. */
async function precioComponentes(page: Page) {
  const leer = async () => aNumero((await componentes(page).innerText()).match(/Precio Total\s*\$\s*([\d.,]+)/)?.[1] ?? '0');
  await expect.poll(leer, { message: 'Precio Total en Componentes', timeout: 30_000 }).toBeGreaterThan(0);
  return leer();
}

async function verificarLinea(page: Page, esperado: number) {
  await expect.poll(async () => Number((await leerDetalle(page))[0].PrecioUnitarioDigitado), { message: 'precio de la línea = Precio Total de Componentes' }).toBeCloseTo(esperado, 2);
}

const botonAceptar = (page: Page): Locator => page.locator('#ComponentesArticulo_ok:visible');

async function aceptarYVerificar(page: Page) {
  const precio = await precioComponentes(page);
  await botonAceptar(page).click();
  await expect(componentes(page), 'Aceptar debe cerrar Componentes').toBeHidden();
  await verificarLinea(page, precio);
  await volverAlExplorador(page); // sale sin grabar
}

test.describe('COD07 - cotización con línea en $0', () => {
  test('COD07 - Aceptar pasa el precio de Componentes a la línea', async ({ page }) => {
    await abrirComponentes(page);
    await completarAsistente(page);
    await aceptarYVerificar(page);
  });

  test('COD07 - Esc no deja la línea en $0', async ({ page }) => {
    await abrirComponentes(page);
    await completarAsistente(page);
    const precio = await precioComponentes(page);
    await page.keyboard.press('Escape');
    // Dos comportamientos válidos: cierra pasando el precio, o no cierra y Aceptar sigue funcionando
    const cerro = await componentes(page).waitFor({ state: 'hidden', timeout: 5000 }).then(() => true, () => false);
    if (cerro) {
      await verificarLinea(page, precio);
      await volverAlExplorador(page);
    } else {
      await aceptarYVerificar(page);
    }
  });

  test('COD07 - servidor lento al guardar el último insumo', async ({ page }) => {
    await demorarGuardados(page, [0, 0, 0, 5000]);
    await abrirComponentes(page);
    await completarAsistente(page, (c) => c !== INSUMOS[3]);
    await aceptarYVerificar(page);
  });

  test('COD07 - dos insumos guardándose a la vez', async ({ page }) => {
    await demorarGuardados(page, [0, 0, 4000, 9000]);
    await abrirComponentes(page);
    await completarAsistente(page, (c) => c !== INSUMOS[2] && c !== INSUMOS[3]);
    await aceptarYVerificar(page);
  });
});
