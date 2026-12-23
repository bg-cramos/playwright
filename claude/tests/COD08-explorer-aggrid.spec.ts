import { test, expect, Page } from '@playwright/test';
import { login, abrirModulo } from '../utils/igglobal';

/**
 * Explorer con la grilla nueva (AG Grid). Usa la pantalla como un usuario y compara cada resultado con las
 * filas que cargó el explorer. Solo consulta: no graba ni modifica comprobantes.
 */
const MODULOS = [
  { categoria: 'Ventas', modulo: 'Pedidos', cuenta: 'Cliente' },
  { categoria: 'Ventas', modulo: 'Facturas', cuenta: 'Cliente' },
  { categoria: 'Compras', modulo: 'Ordenes de Compra', cuenta: 'Proveedor' },
  { categoria: 'Compras', modulo: 'Facturas', cuenta: 'Proveedor' },
];
const suave = expect.configure({ soft: true });
const TOTAL = 'Total_Base';
const FECHA = 'FechaComprobante';
type Fila = Record<string, any>;

/** Ejecuta `fn(api, arg)` con la API de la grilla visible. Solo para leer el resultado y limpiar entre pasos. */
const enGrilla = <T>(page: Page, fn: string, arg: unknown = null): Promise<T> =>
  page.evaluate(`(() => {
    const raiz = [...document.querySelectorAll('.ag-root-wrapper')].find((e) => e.offsetParent);
    return (${fn})(window.agGrid.getGridApi(raiz.parentElement), ${JSON.stringify(arg)});
  })()`) as Promise<T>;
const cargadas = (page: Page) => enGrilla<Fila[]>(page, '(a) => { const r = []; a.forEachNode((n) => n.data && r.push(n.data)); return r; }');
const visibles = (page: Page) => enGrilla<Fila[]>(page, '(a) => { const r = []; a.forEachNodeAfterFilterAndSort((n) => n.data && r.push(n.data)); return r; }');
const limpiar = (page: Page) =>
  enGrilla(page, `(a) => { a.setFilterModel(null); a.setRowGroupColumns([]); a.applyColumnState({ defaultState: { sort: null } }); a.deselectAll(); }`);

const cabecera = (page: Page, columna: string) => page.locator(`.ag-header-cell[col-id="${columna}"]`);
const celda = (page: Page, fila: number, columna: string) => page.locator(`.ag-center-cols-container .ag-row[row-index="${fila}"] [col-id="${columna}"]`);
const dia = (f: string) => new Date(new Date(f).getTime() - 3 * 3600_000).toISOString().slice(0, 10); // hora argentina
const suma = (filas: Fila[]) => filas.reduce((t, f) => t + (f[TOTAL] ?? 0), 0);

/** Con una sola empresa, `login` corta al ver pasar la pantalla de empresas: acá se espera a que siga sola al inicio. */
async function ingresar(page: Page) {
  await login(page).catch((e: Error) => {
    if (!/varias empresas/.test(e.message)) throw e;
  });
  await expect(page.locator('a#searchlight'), 'ingreso al sistema').toBeVisible({ timeout: 30_000 });
}

async function filtrar(page: Page, columna: string, valor: string) {
  await enGrilla(page, '(a, c) => a.ensureColumnVisible(c)', columna);
  await cabecera(page, columna).locator('.ag-header-cell-filter-button').click();
  await page.locator('.ag-filter:visible .ag-filter-body input:visible').first().fill(valor);
  await expect.poll(() => enGrilla<boolean>(page, '(a, c) => !!a.getFilterModel()[c]', columna)).toBe(true);
  await page.keyboard.press('Escape');
}

/** Hace la acción y espera la respuesta de la consulta del explorer; devuelve el código HTTP. */
async function consultaRango(page: Page, accion: () => Promise<void>) {
  const respuesta = page.waitForResponse((r) => /\/api\/request\?.*_filters=true/.test(r.url()), { timeout: 30_000 });
  await accion();
  return (await respuesta).status();
}

for (const { categoria, modulo, cuenta } of MODULOS) {
  test(`COD08 - ${categoria} › ${modulo}`, async ({ page }) => {
    test.setTimeout(4 * 60_000);
    const encabezado = page.locator('.breadcrumb:visible').filter({ hasText: new RegExp(`${categoria}[^]*${modulo}[^]*\\d+\\s*Registro`) });
    const abrir = () => abrirModulo(page, modulo, encabezado.first(), categoria);
    await ingresar(page);
    await abrir();
    await expect(page.locator('.ag-root-wrapper:visible'), 'el explorer usa AG Grid').toBeVisible();
    await expect(celda(page, 0, cuenta)).toBeVisible();
    const datos = await cargadas(page);
    const ejemplo = datos[0][cuenta] as string;
    const deEjemplo = datos.filter((f) => f[cuenta] === ejemplo);

    await test.step('Carga', async () => {
      await expect.soft(encabezado.first(), 'registros del encabezado').toContainText(new RegExp(`\\b${datos.length}\\s*Registro`));
    });

    await test.step('Ordenar por total', async () => {
      for (const signo of [1, -1]) {
        await cabecera(page, TOTAL).locator('.ag-header-cell-label').click({ position: { x: 8, y: 8 } });
        const esperado = datos.map((f) => f[TOTAL]).sort((a, b) => signo * (a - b));
        await suave.poll(async () => (await visibles(page)).map((f) => f[TOTAL]), { message: signo > 0 ? 'ascendente' : 'descendente' }).toEqual(esperado);
      }
      await limpiar(page);
    });

    await test.step('Filtrar por cuenta y por fecha', async () => {
      await filtrar(page, cuenta, ejemplo);
      expect.soft((await visibles(page)).length, `filas de ${ejemplo}`).toBe(datos.filter((f) => String(f[cuenta]).includes(ejemplo)).length);
      await limpiar(page);
      const fecha = dia(datos[0][FECHA]);
      await filtrar(page, FECHA, fecha);
      expect.soft((await visibles(page)).length, `filas del ${fecha}`).toBe(datos.filter((f) => dia(f[FECHA]) === fecha).length);
      await limpiar(page);
    });

    await test.step('Agrupar por cuenta', async () => {
      await cabecera(page, cuenta).locator('.ag-header-cell-menu-button').click();
      await page.locator('.ag-menu-option', { hasText: 'Agrupar por' }).click();
      const leer = () => enGrilla<[string, number, number | null][]>(page, `(a, t) => { const r = []; a.forEachNodeAfterFilterAndSort((n) => n.group && n.level === 0 && r.push([n.key, n.allLeafChildren.length, n.aggData ? n.aggData[t] ?? null : null])); return r; }`, TOTAL);
      await expect.poll(async () => (await leer()).length).toBe(new Set(datos.map((f) => f[cuenta])).size);
      const grupo = (await leer()).find(([clave]) => clave === ejemplo)!;
      expect.soft(grupo[1], `cantidad del grupo ${ejemplo}`).toBe(deEjemplo.length);
      expect.soft(grupo[2], `el grupo ${ejemplo} muestra la suma de Total ARS`).not.toBeNull();
      if (grupo[2] !== null) expect.soft(grupo[2], `suma del grupo ${ejemplo}`).toBeCloseTo(suma(deEjemplo), 1);
      await limpiar(page);
    });

    await test.step('Seleccionar todo con un filtro puesto', async () => {
      await filtrar(page, 'NoComprobante', String(datos[1].NoComprobante));
      const enPantalla = (await visibles(page)).length;
      await cabecera(page, 'ag-Grid-SelectionColumn').locator('input').click();
      expect.soft(await enGrilla<number>(page, '(a) => a.getSelectedRows().length'), 'solo se seleccionan las filas visibles').toBe(enPantalla);
      await limpiar(page);
    });

    await test.step('Exportar desde la barra', async () => {
      const descarga = page.waitForEvent('download', { timeout: 8000 }).then(() => true, () => false);
      await page.locator('#s2_explorer_export').click();
      await page.locator('.dropdown-menu:visible li a', { hasText: 'Archivo' }).first().click();
      expect.soft(await descarga, 'Exportar › Archivo descarga un archivo').toBe(true);
    });

    await test.step('Consultar con la grilla ordenada', async () => {
      await cabecera(page, TOTAL).locator('.ag-header-cell-label').click({ position: { x: 8, y: 8 } });
      const fila = (await visibles(page))[3];
      await celda(page, 3, cuenta).click({ button: 'right' });
      await page.locator('.ag-menu-option', { hasText: /^\s*Consultar\s*$/ }).click();
      await expect.soft(page.locator('.breadcrumb:visible').filter({ hasText: String(fila.LetraLugarNumero || fila.NoComprobante) }).first(), 'abre el comprobante elegido').toBeVisible();
      await page.locator('button[ng-click="cancel()"]:visible, #s2_backbutton:visible').first().click();
      await expect(encabezado.first()).toBeVisible();
      await expect(celda(page, 0, cuenta)).toBeVisible();
    });

    await test.step('Rango rápido: Último Mes', async () => {
      const estado = await consultaRango(page, async () => {
        await page.locator('button[ng-click="filter()"] ~ button').first().click();
        await page.locator('.dropdown-menu:visible li a', { hasText: 'Ultimo Mes' }).first().click();
      });
      expect.soft(estado, 'respuesta del servidor al rango').toBe(200);
      // Con margen: el corte exacto del "mes" lo define el sistema
      const limite = new Date(Date.now() - 32 * 86_400_000).toISOString().slice(0, 10);
      await suave.poll(async () => (await cargadas(page)).filter((f) => dia(f[FECHA]) < limite).length, { message: 'filas anteriores al último mes', timeout: 5000 }).toBe(0);
    });

    await test.step('Rango solo con fecha desde', async () => {
      await page.locator('button[ng-click="filter()"]').click();
      const fechas = page.locator('.modal-content:visible .form-group', { hasText: 'Fecha' }).filter({ visible: true }).first().locator('input:visible');
      await fechas.nth(0).fill('01/01/2026');
      await fechas.nth(1).fill('');
      await fechas.nth(1).press('Tab');
      const estado = await consultaRango(page, () => page.locator('.modal-content:visible button', { hasText: 'Aceptar' }).first().click());
      expect.soft(estado, 'respuesta del servidor con "hasta" vacío').toBe(200);
    });

    await test.step('Volver a entrar con el rango puesto', async () => {
      const otro = categoria === 'Ventas' ? 'Compras' : 'Ventas';
      await abrirModulo(page, 'Facturas', page.locator('.breadcrumb:visible').filter({ hasText: new RegExp(`${otro}[^]*Facturas`) }).first(), otro);
      const entro = await Promise.race([abrir().then(() => true, () => false), page.waitForTimeout(20_000).then(() => false)]);
      expect.soft(entro, `${modulo} vuelve a abrir`).toBe(true);
    });
  });
}
