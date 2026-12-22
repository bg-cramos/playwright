import { correr, foto } from './lib';
correr('parte-save', async (page, red) => {
  const m = page.locator('.modal-dialog:visible').last(); if (await m.count()) await m.locator('button.close, button:has-text("Cancelar"), button:has-text("Aceptar")').first().click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(700);
  console.log('modal abierto', await page.locator('.modal-dialog:visible').count(), 'guardar', await page.locator('#s2_form_save').isEnabled()); red.length = 0;
  await page.locator('#s2_form_save').click(); await page.waitForTimeout(7000); await foto(page, '20412', '10_parte_guardar');
  console.log(page.url(), (await page.locator('.toast:visible,.sweet-alert:visible,.modal-dialog:visible').allInnerTexts()).join(' || ').slice(0, 1200));
  for (const r of red.filter((r) => r.metodo === 'POST' && !/SEG-4|google|visited/.test((r.pedido ?? '') + r.url))) console.log((r.pedido ?? '').slice(0, 220), '=>', r.status, r.cuerpo.slice(0, 700));
});
