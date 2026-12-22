import { correr, foto, texto, seleccionar, describir } from './lib';
import { seleccionarTypeahead } from '../../utils/igglobal';
correr('orden3', async (page, red) => {
  const m = page.locator('.modal-dialog:visible').last();
  await seleccionarTypeahead(page, m.locator('#CoArticulo'), 'CJ-LOEN', /CJ-LOEN-001/); await page.waitForTimeout(2500);
  console.log((await m.innerText()).replace(/\n+/g, ' | ').slice(0, 600));
  await m.locator('#CantidadOriginal').fill('2'); await m.locator('#CantidadOriginal').press('Tab'); await page.waitForTimeout(700); await foto(page, '20138', '07_modal_art');
  await m.getByRole('button', { name: 'Aceptar' }).click(); await page.waitForTimeout(2500); await foto(page, '20138', '08_orden_cargada');
  console.log(JSON.stringify((await describir(page)).grillas)); console.log((await page.locator('.breadcrumb:visible').first().innerText()).replace(/\s+/g, ' '), 'guardar', await page.locator('#s2_form_save').isEnabled());
  red.length = 0; await page.locator('#s2_form_save').click(); await page.waitForTimeout(5000); await foto(page, '20138', '09_orden_grabada');
  for (const r of red.filter((r) => r.metodo === 'POST' && !/SEG-4|google|visited|TMP-0/.test((r.pedido ?? '') + r.url))) console.log((r.pedido ?? '').slice(0, 250), '=>', r.cuerpo.slice(0, 250));
  console.log(await page.locator('.toast:visible,.sweet-alert:visible,.modal-dialog:visible').allInnerTexts());
  console.log(JSON.stringify(await page.evaluate(() => { try { return (window as any).$('#PC-3').jqxGrid('getrows').map((r: any) => [r.CoOperacion, r.NoOperacion, r.NoInternoCE]); } catch { return location.hash; } })));
});
