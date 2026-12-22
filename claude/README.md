# Pruebas automatizadas de IG Global

Cada prueba tiene un código único. Lista completa: [registry/tests-catalog.md](registry/tests-catalog.md).

## Preparación
Requiere Node 24. En esta carpeta: `npm ci` y `npx playwright install chromium`.

## Ejecutar por código
```powershell
npm run prueba -- COD02 --url <URL> --usuario <USUARIO>
```
Pide la contraseña sin mostrarla. Para un bot, pasarla en la variable `IG_PASSWORD`.
Si falta un dato, no ejecuta y dice cuál (código de salida 2).

- `--empresa "<NOMBRE>"`: para cuentas con varias empresas.
- `--sin-correo`: no envía el informe por correo.
- `--ver`: muestra el navegador.
- `npm run prueba -- --listar`: lista los códigos.

La cuenta admite una sola sesión: correr de a una prueba y no usar ese usuario mientras tanto.
La mayoría **crea comprobantes reales** en el sistema indicado: no apuntar a producción.

## Agregar una prueba
1. `npm run catalogo -- --siguiente` da el próximo código.
2. Crear `tests/CODxx-nombre.spec.ts`; el título del test empieza con `CODxx - `.
3. Agregarla a `registry/tests-catalog.json` y correr `npm run catalogo`.

Los códigos no se reutilizan ni se renumeran.

## Carpetas
| Carpeta | Contenido |
|---|---|
| `tests/` | Pruebas automatizadas |
| `docs/` | Pruebas manuales paso a paso |
| `registry/` | Catálogo (`.json` es la fuente; `.md` se genera) |
| `runners/` | Ejecutor por código y validador del catálogo |
| `utils/` | Funciones compartidas e informe por correo |
| `eventos/` | Verificaciones puntuales, fuera del catálogo |

La contraseña queda en las trazas de `test-results/` cuando una prueba falla: no compartir esa carpeta.
