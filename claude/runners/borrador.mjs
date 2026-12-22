// Ciclo de vida de una prueba: borrador en tmp-tests/ y promoción a tests/ con un código nuevo.
//   npm run borrador -- crear <nombre>                 borrador nuevo desde la plantilla
//   npm run borrador -- crear <nombre> --desde COD02   borrador a partir de una definitiva, que no se toca
//   npm run borrador -- promover <nombre>              lo mueve a tests/ con el siguiente código
// Promover solo cuando el usuario lo pide en forma explícita.
import fs from 'node:fs';
import path from 'node:path';
import { guardarCatalogo, leerCatalogo, raiz, revisar, siguienteCodigo } from './catalogo.mjs';

const fallar = (m) => { console.error(m); process.exit(2); };
const [accion, nombre, opcion, origen] = process.argv.slice(2);
if (!['crear', 'promover'].includes(accion) || !nombre || (opcion && (accion !== 'crear' || opcion !== '--desde' || !origen))) fallar('Uso: npm run borrador -- crear <nombre> [--desde CODxx] | promover <nombre>');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(nombre)) fallar('El nombre va en minúsculas y con guiones, sin código. Ejemplo: cotizacion-con-descuento');

const catalogo = leerCatalogo();
const archivo = `tmp-tests/${nombre}.spec.ts`;
const ruta = (a) => path.join(raiz, a);

if (accion === 'crear') {
  if (fs.existsSync(ruta(archivo))) fallar(`Ya existe ${archivo}: editar ese borrador o usar otro nombre`);
  const base = origen && catalogo.find((p) => p.codigo === origen.toUpperCase());
  if (origen && base?.tipo !== 'automatica') fallar(`${origen} no es una prueba automática del catálogo`);
  const codigo = base
    ? fs.readFileSync(ruta(base.archivo), 'utf8').replaceAll(`${base.codigo} - `, 'BORRADOR - ')
    : `import { test, expect } from '@playwright/test';
import { login } from '../utils/igglobal';

test('BORRADOR - ${nombre.replaceAll('-', ' ')}', async ({ page }) => {
  await login(page); // usa la URL, el usuario y la contraseña recibidos
  // TODO: pasos y comprobaciones
  expect(false, 'borrador sin completar').toBe(true);
});
`;
  fs.mkdirSync(ruta('tmp-tests'), { recursive: true });
  fs.writeFileSync(ruta(archivo), codigo);
  catalogo.push({
    nombre: base ? `${base.nombre} (borrador)` : nombre.replaceAll('-', ' '),
    tipo: 'automatica',
    archivo,
    estado: 'tmp',
    objetivo: base?.objetivo ?? 'Por completar',
    precondiciones: base?.precondiciones ?? 'Por completar',
    parametros: base?.parametros ?? ['URL', 'Usuario', 'Contraseña'],
    ...(base ? { basadaEn: base.codigo } : {}),
    ...(base?.informe === false ? { informe: false } : {}),
    ultimoResultado: 'Sin ejecutar.',
  });
  guardarCatalogo(catalogo);
  console.log(`Borrador creado: ${archivo}\nEjecutar: npm run prueba -- tmp:${nombre} --url <URL> --usuario <USUARIO>`);
} else {
  const i = catalogo.findIndex((p) => p.estado === 'tmp' && p.archivo === archivo);
  if (i < 0) fallar(`No hay un borrador "${nombre}" en el catálogo`);
  const p = catalogo[i];
  const errores = revisar(catalogo);
  if (errores.length) fallar(`Corregir antes de promover:\n${errores.map((e) => `✗ ${e}`).join('\n')}`);
  if ([p.objetivo, p.precondiciones].includes('Por completar')) fallar('Completar objetivo y precondiciones del borrador en registry/tests-catalog.json');
  const codigo = siguienteCodigo(catalogo);
  const destino = `tests/${codigo}-${nombre}.spec.ts`;
  if (fs.existsSync(ruta(destino))) fallar(`Ya existe ${destino}`);
  fs.writeFileSync(ruta(destino), fs.readFileSync(ruta(archivo), 'utf8').replaceAll('BORRADOR - ', `${codigo} - `));
  catalogo.splice(i, 1);
  catalogo.push({ codigo, ...p, nombre: p.nombre.replace(/ \(borrador\)$/, ''), archivo: destino, estado: 'definitiva', borrador: archivo });
  guardarCatalogo(catalogo);
  fs.rmSync(ruta(archivo));
  console.log(`${archivo} → ${destino}\nCódigo asignado: ${codigo}`);
}
