/**
 * Entradas obligatorias de toda prueba: URL, usuario y contraseña.
 * Llegan por variables de entorno (las completa `runners/correr.mjs`). No tienen valor por defecto:
 * si falta alguna, la prueba se detiene en lugar de asumir credenciales o rutas.
 */
export type Entorno = { url: string; usuario: string; password: string; empresa?: string };

export function entorno(): Entorno {
  const requeridas = { URL: 'IG_URL', Usuario: 'IG_USUARIO', Contraseña: 'IG_PASSWORD' };
  const faltan = Object.entries(requeridas).filter(([, v]) => !process.env[v]).map(([n, v]) => `${n} (${v})`);
  if (faltan.length) {
    throw new Error(`Faltan datos obligatorios: ${faltan.join(', ')}. Usar: npm run prueba -- CODxx --url <URL> --usuario <USUARIO>`);
  }
  return {
    url: process.env.IG_URL!,
    usuario: process.env.IG_USUARIO!,
    password: process.env.IG_PASSWORD!,
    empresa: process.env.IG_EMPRESA || undefined,
  };
}
