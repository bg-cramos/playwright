// Valida registry/tests-catalog.json y genera registry/tests-catalog.md.
//   npm run catalogo                 valida y regenera la tabla
//   npm run catalogo -- --verificar  solo valida; falla si la tabla está desactualizada (CI)
//   npm run catalogo -- --siguiente  muestra el próximo código disponible
import fs from 'node:fs';
import path from 'node:path';

export const raiz = path.resolve(import.meta.dirname, '..');
const jsonPath = path.join(raiz, 'registry/tests-catalog.json');
const mdPath = path.join(raiz, 'registry/tests-catalog.md');
const numero = (c) => Number(c.slice(3));
const formato = (n) => `COD${String(n).padStart(2, '0')}`;
const nombreBorrador = (archivo) => path.basename(archivo, '.spec.ts');

export const leerCatalogo = () => JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
/** CODxx en las definitivas; `tmp:<nombre>` en los borradores, que todavía no tienen código. */
export const identificador = (p) => p.codigo ?? `tmp:${nombreBorrador(p.archivo)}`;
export const siguienteCodigo = (catalogo) => formato(Math.max(0, ...catalogo.filter((p) => p.codigo).map((p) => numero(p.codigo))) + 1);

export function guardarCatalogo(catalogo) {
  const json = JSON.stringify(catalogo, null, 2).replace(/\[\s+("URL"[^\]]*?)\s+\]/g, (_, x) => `[${x.replace(/\s*\n\s*/g, ' ')}]`);
  fs.writeFileSync(jsonPath, `${json}\n`);
  fs.writeFileSync(mdPath, tabla(catalogo));
}

export function revisar(catalogo) {
  const errores = [];
  for (const p of catalogo) {
    const id = identificador(p);
    const borrador = p.estado === 'tmp';
    if (!borrador && p.estado !== 'definitiva') errores.push(`${id}: estado debe ser "tmp" o "definitiva"`);
    if (borrador && p.codigo) errores.push(`${id}: un borrador no lleva código; se asigna al promoverlo`);
    if (!borrador && !/^COD\d{2,}$/.test(p.codigo ?? '')) errores.push(`${id}: código inválido`);
    for (const campo of ['nombre', 'tipo', 'archivo', 'objetivo', 'precondiciones', 'parametros', 'ultimoResultado']) if (!p[campo]) errores.push(`${id}: falta "${campo}"`);
    for (const x of ['URL', 'Usuario', 'Contraseña']) if (!p.parametros?.includes(x)) errores.push(`${id}: falta el parámetro ${x}`);
    const carpetaOk = borrador ? p.archivo.startsWith('tmp-tests/') : p.archivo.startsWith(p.tipo === 'manual' ? 'docs/' : 'tests/');
    if (!carpetaOk) errores.push(`${id}: ${p.archivo} no está en la carpeta que corresponde a su estado`);
    if (!borrador && !path.basename(p.archivo).startsWith(`${p.codigo}-`)) errores.push(`${id}: el archivo debe empezar con "${p.codigo}-"`);
    const ruta = path.join(raiz, p.archivo);
    const titulo = borrador ? 'BORRADOR - ' : `${p.codigo} - `;
    if (!fs.existsSync(ruta)) errores.push(`${id}: no existe ${p.archivo}`);
    else if (p.tipo === 'automatica' && !fs.readFileSync(ruta, 'utf8').includes(titulo)) errores.push(`${id}: el título del test debe empezar con "${titulo}"`);
  }
  const ids = catalogo.map(identificador);
  for (const c of new Set(ids.filter((c, i) => ids.indexOf(c) !== i))) errores.push(`Duplicado: ${c}`);
  for (let n = 1; n < numero(siguienteCodigo(catalogo)); n++) if (!ids.includes(formato(n))) errores.push(`Hueco de numeración: ${formato(n)}`);
  const registrados = new Set(catalogo.map((p) => p.archivo));
  for (const dir of ['tests', 'tmp-tests']) {
    if (!fs.existsSync(path.join(raiz, dir))) continue;
    for (const f of fs.readdirSync(path.join(raiz, dir)).filter((f) => f.endsWith('.spec.ts'))) if (!registrados.has(`${dir}/${f}`)) errores.push(`Sin registrar en el catálogo: ${dir}/${f}`);
  }
  return errores;
}

export function tabla(catalogo) {
  const cel = (t) => String(t).replace(/\|/g, '\\|');
  const filas = catalogo.map((p) => {
    const vinculo = [p.basadaEn && `Basada en ${p.basadaEn}`, p.borrador && `Borrador: ${p.borrador}`].filter(Boolean).join('. ') || '—';
    return `| ${[identificador(p), p.nombre, p.tipo === 'manual' ? 'Manual' : 'Automática', `[${path.basename(p.archivo)}](../${p.archivo})`, p.estado, p.objetivo, p.precondiciones, p.parametros.join(', '), p.ultimoResultado, vinculo].map(cel).join(' | ')} |`;
  });
  return ['# Catálogo de pruebas', '', 'Generado con `npm run catalogo` desde `tests-catalog.json`: no editar a mano.', '',
    '| Código | Nombre | Tipo | Archivo | Estado | Objetivo | Precondiciones | Parámetros requeridos | Último resultado | Vínculo |', '|---|---|---|---|---|---|---|---|---|---|', ...filas, ''].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const catalogo = leerCatalogo();
  if (process.argv.includes('--siguiente')) console.log(siguienteCodigo(catalogo));
  else {
    const errores = revisar(catalogo);
    if (process.argv.includes('--verificar')) {
      const actual = fs.existsSync(mdPath) ? fs.readFileSync(mdPath, 'utf8').replace(/\r\n/g, '\n') : '';
      if (actual !== tabla(catalogo)) errores.push('registry/tests-catalog.md está desactualizado: correr npm run catalogo');
    } else fs.writeFileSync(mdPath, tabla(catalogo));
    errores.forEach((e) => console.error(`✗ ${e}`));
    const pendientes = catalogo.filter((p) => p.estado === 'tmp').map(identificador);
    console.log(errores.length ? `${errores.length} problema(s)` : `Catálogo OK: ${catalogo.length - pendientes.length} definitivas. Próximo código: ${siguienteCodigo(catalogo)}`);
    console.log(`Borradores pendientes: ${pendientes.join(', ') || 'ninguno'}`);
    if (errores.length) process.exitCode = 1;
  }
}
