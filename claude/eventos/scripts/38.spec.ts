import { correr, foto, porMenu, volver } from './lib';
import { seleccionarTypeahead } from '../../utils/igglobal';
correr('rutas', async (page, red) => {
  await porMenu(page, '35/35003/explorer'); await page.locator('button[ng-click="add()"]:visible').first().click(); await page.waitForTimeout(3000);
  await page.locator('[ng-click="addedArticulo()"]:visible').first().click(); const m = page.locator('.modal-dialog:visible').last(); await m.locator('#CoArticulo').waitFor();
  for (const [t, re] of [['CJ-LOEN', /CJ-LOEN-001/], ['LOEN-001', /\(LOEN-001/], ['MOSS', /MOSS-001/], ['VERDU', /VERDU1001/], ['PT1300', /PT1300/], ['BRIG', /BRIG001/]] as any[]) {
    red.length = 0; const ok = await seleccionarTypeahead(page, m.locator('#CoArticulo'), t, re).then(() => true, () => false).catch(() => false); if (!ok) { console.log(t, 'sin artículo'); continue; }
    await page.waitForTimeout(1500); const u = m.locator('.ui-select-container:visible').first();
    const ops = (await u.count()) ? await u.locator('.ui-select-choices-row').allTextContents().then((x) => x.map((s) => s.trim())) : ['sin combo Ruta'];
    const sc = await u.evaluate((e: any) => JSON.stringify((window as any).angular.element(e).controller('uiSelect')?.items?.map((i: any) => [i.CoRuta, i.Descripcion]))).catch(() => ''); console.log(t, ops.slice(0, 5), sc);
  }
  await m.getByRole('button', { name: 'Cancelar' }).click(); await volver(page);
});
