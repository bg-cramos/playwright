import { correr, foto, texto, abrir, seleccionar, describir, volver } from './lib';
correr('perfil2', async (page, red) => {
  await volver(page); await abrir(page, 'INDUSTRIAL', 'Perfiles');
  red.length = 0;
  for (const p of ['LOEN-001', '888', 'VERDU1001']) {
    await seleccionar(page, 'CoPerfil', p); red.length = 0; await page.locator('#s2_explorer_details').click(); await page.waitForTimeout(4500);
    if (p === 'LOEN-001') { console.log((await texto(page, '#page-wrapper', 900)).replace(/\n/g, ' | ')); await foto(page, '20513', '03_perfil'); }
    for (const r of red) { const ms = [...r.cuerpo.matchAll(/"(CoDesvio\w*)":(\d+)/g)].map((m) => m[2]); if (ms.length) console.log(p, r.url.slice(0, 140), 'filas con desvío', ms.length, [...new Set(ms)]); }
    await volver(page);
  }
});
