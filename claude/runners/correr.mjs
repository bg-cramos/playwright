// Ejecuta una prueba del catálogo por su código.
//   npm run prueba -- COD02 --url <URL> --usuario <USUARIO> [--empresa <NOMBRE>] [--sin-correo] [--ver]
//   npm run prueba -- tmp:<nombre> --url …   ejecuta un borrador de tmp-tests/ (no envía correo)
// La contraseña se toma de IG_PASSWORD o se pide sin mostrarla. No se acepta como argumento: quedaría en
// el historial de la terminal. Códigos de salida: 0 pasó · 1 falló · 2 datos faltantes o inválidos · 3 prueba manual.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { identificador, leerCatalogo } from './catalogo.mjs';

const raiz = path.resolve(import.meta.dirname, '..');
const salir = (mensaje, cod = 2) => { console.error(mensaje); process.exit(cod); };

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: { url: { type: 'string' }, usuario: { type: 'string' }, empresa: { type: 'string' }, 'sin-correo': { type: 'boolean' }, ver: { type: 'boolean' }, listar: { type: 'boolean' } },
  });
} catch (e) {
  salir(e.message);
}
const { values: v, positionals } = args;
const catalogo = leerCatalogo();
if (v.listar) {
  console.table(catalogo.map((p) => ({ codigo: identificador(p), nombre: p.nombre, tipo: p.tipo, estado: p.estado })));
  process.exit(0);
}

const cod = positionals[0]?.startsWith('tmp:') ? positionals[0] : positionals[0]?.toUpperCase();
if (!cod) salir('Indicar el código de la prueba, por ejemplo COD02. Lista: npm run prueba -- --listar');
const prueba = catalogo.find((p) => identificador(p) === cod);
if (!prueba) salir(`No existe ${cod}. Lista: npm run prueba -- --listar`);
if (prueba.tipo === 'manual') salir(`${cod} es una prueba manual. Pasos: ${prueba.archivo}`, 3);

const url = v.url ?? process.env.IG_URL;
const usuario = v.usuario ?? process.env.IG_USUARIO;
const empresa = v.empresa ?? process.env.IG_EMPRESA;
let password = process.env.IG_PASSWORD;

const faltan = [!url && 'URL (--url)', !usuario && 'Usuario (--usuario)', prueba.parametros.includes('Empresa') && !empresa && 'Empresa (--empresa)'].filter(Boolean);
if (!password && !process.stdin.isTTY) faltan.push('Contraseña (variable IG_PASSWORD)');
if (faltan.length) salir(`${cod}: faltan datos obligatorios: ${faltan.join(', ')}`);
if (!/^https?:$/.test(URL.canParse(url) ? new URL(url).protocol : '')) salir(`URL inválida: ${url}`);
if (!password) password = await pedirOculta(`Contraseña de ${usuario}: `);
if (!password) salir(`${cod}: falta la contraseña`);

console.log(`${cod} - ${prueba.nombre}\nURL: ${url} | Usuario: ${usuario}${empresa ? ` | Empresa: ${empresa}` : ''}\nEsperado: ${prueba.objetivo}\nÚltimo resultado: ${prueba.ultimoResultado}\n`);
const env = { ...process.env, IG_URL: url, IG_USUARIO: usuario, IG_PASSWORD: password, IG_EMPRESA: empresa ?? '' };
delete env.IG_BORRADOR;
if (prueba.estado === 'tmp') env.IG_BORRADOR = '1';
if (v['sin-correo'] || prueba.estado === 'tmp' || prueba.informe === false) env.EMAIL_REPORT = 'off';
const hijo = spawn(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', path.basename(prueba.archivo), ...(v.ver ? ['--headed'] : [])], { cwd: raiz, env, stdio: 'inherit' });
hijo.on('exit', (c) => {
  console.log(`\n${cod}: ${c === 0 ? 'PASÓ' : 'FALLÓ'}. Reporte: npx playwright show-report`);
  process.exit(c === 0 ? 0 : 1);
});

function pedirOculta(texto) {
  return new Promise((ok) => {
    process.stdout.write(texto);
    let valor = '';
    process.stdin.setRawMode(true).setEncoding('utf8').resume();
    process.stdin.on('data', function leer(trozo) {
      for (const c of trozo) {
        if (c === '\u0003') process.exit(130);
        if (c === '\r' || c === '\n') {
          process.stdin.off('data', leer).setRawMode(false).pause();
          process.stdout.write('\n');
          return ok(valor);
        }
        valor = c === '\b' || c === '\u007f' ? valor.slice(0, -1) : valor + c;
      }
    });
  });
}
