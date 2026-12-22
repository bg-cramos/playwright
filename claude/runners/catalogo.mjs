// Valida registry/tests-catalog.json y genera registry/tests-catalog.md.
//   npm run catalogo                 valida y regenera la tabla
//   npm run catalogo -- --verificar  solo valida; falla si la tabla está desactualizada (CI)
//   npm run catalogo -- --siguiente  muestra el próximo código disponible
import fs from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(import.meta.dirname, '..');
const mdPath = path.join(raiz, 'registry/tests-catalog.md');
export const leerCatalogo = () => JSON.parse(fs.readFileSync(path.join(raiz, 'registry/tests-catalog.json'), 'utf8'));
const numero = (c) => Number(c.slice(3));
const codigo = (n) => `COD${String(n).padStart(2, '0')}`;

export function revisar(catalogo) {
  const errores = [];
  const codigos = catalogo.map((p) => p.codigo);
  for (const p of catalogo) {
    if (!/^COD\d{2,}$/.test(p.codigo)) errores.push(`Código inválido: ${p.codigo}`);
    for (const campo of ['nombre', 'tipo', 'archivo', 'objetivo', 'precondiciones', 'parametros', 'estado']) if (!p[campo]) errores.push(`${p.codigo}: falta "${campo}"`);
    for (const x of ['URL', 'Usuario', 'Contraseña']) if (!p.parametros?.includes(x)) errores.push(`${p.codigo}: falta el parámetro ${x}`);
    if (!p.archivo) continue;
    if (!path.basename(p.archivo).startsWith(`${p.codigo}-`)) errores.push(`${p.codigo}: el archivo debe empezar con "${p.codigo}-"`);
    const ruta = path.join(raiz, p.archivo);
    if (!fs.existsSync(ruta)) errores.push(`${p.codigo}: no existe ${p.archivo}`);
    else if (p.tipo === 'automatica' && !fs.readFileSync(ruta, 'utf8').includes(`${p.codigo} - `)) errores.push(`${p.codigo}: el título del test debe empezar con "${p.codigo} - "`);
  }
  for (const c of new Set(codigos.filter((c, i) => codigos.indexOf(c) !== i))) errores.push(`Código duplicado: ${c}`);
  const max = Math.max(0, ...codigos.map(numero));
  for (let n = 1; n <= max; n++) if (!codigos.includes(codigo(n))) errores.push(`Hueco de numeración: ${codigo(n)}`);
  const registrados = new Set(catalogo.map((p) => p.archivo));
  for (const f of fs.readdirSync(path.join(raiz, 'tests')).filter((f) => f.endsWith('.spec.ts'))) if (!registrados.has(`tests/${f}`)) errores.push(`Sin registrar en el catálogo: tests/${f}`);
  return { errores, siguiente: codigo(max + 1) };
}

export function tabla(catalogo) {
  const cel = (t) => String(t).replace(/\|/g, '\\|');
  const filas = catalogo.map((p) => `| ${[p.codigo, p.nombre, p.tipo === 'manual' ? 'Manual' : 'Automática', `[${path.basename(p.archivo)}](../${p.archivo})`, p.objetivo, p.precondiciones, p.parametros.join(', '), p.estado].map(cel).join(' | ')} |`);
  return ['# Catálogo de pruebas', '', 'Generado con `npm run catalogo` desde `tests-catalog.json`: no editar a mano.', '',
    '| Código | Nombre | Tipo | Archivo | Objetivo | Precondiciones | Parámetros requeridos | Último estado |', '|---|---|---|---|---|---|---|---|', ...filas, ''].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const catalogo = leerCatalogo();
  const { errores, siguiente } = revisar(catalogo);
  if (process.argv.includes('--siguiente')) console.log(siguiente);
  else {
    const md = tabla(catalogo);
    if (process.argv.includes('--verificar')) {
      const actual = fs.existsSync(mdPath) ? fs.readFileSync(mdPath, 'utf8').replace(/\r\n/g, '\n') : '';
      if (actual !== md) errores.push('registry/tests-catalog.md está desactualizado: correr npm run catalogo');
    } else fs.writeFileSync(mdPath, md);
    errores.forEach((e) => console.error(`✗ ${e}`));
    console.log(errores.length ? `${errores.length} problema(s)` : `Catálogo OK: ${catalogo.length} pruebas. Próximo código: ${siguiente}`);
    if (errores.length) process.exitCode = 1;
  }
}
