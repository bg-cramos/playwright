import { correr, foto, seleccionar, volver } from './lib';
correr('perfil3', async (page, red) => {
  for (const p of ['LOEN-001', 'MOSS-001', '888', '22', 'T01', 'AM001', 'PT1300', 'BRIG001', 'VERDU1001', '00101']) {
    await seleccionar(page, 'CoPerfil', p); red.length = 0; await page.locator('#s2_explorer_details').click(); await page.waitForTimeout(2600);
    const g = await page.evaluate(() => [...document.querySelectorAll<any>('.jqx-grid')].filter((g) => !/GR-91/.test(g.id)).map((g) => { try { return (window as any).$(g).jqxGrid('getrows').map((r: any) => [r.CoRuta, r.Descripcion]); } catch { return null; } }).filter((x) => x?.length));
    console.log(p, JSON.stringify(g).slice(0, 300)); if (p === 'LOEN-001') console.log(red.filter((r) => /api\/request/.test(r.url)).map((r) => (r.url + (r.pedido ?? '')).slice(0, 170) + ' => ' + r.cuerpo.length).join('\n'));
    await volver(page);
  }
});
