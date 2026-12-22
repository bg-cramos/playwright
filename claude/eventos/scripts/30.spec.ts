import { correr, foto, texto, describir } from './lib';
import { irASeccion } from '../../utils/igglobal';
correr('exp-det', async (page, red) => {
  const s = await page.locator('li[ng-repeat="section in sections"]').allTextContents(); console.log(s.map((x) => x.trim()));
  for (const x of s.map((x) => x.trim().replace(/\s*\*$/, '')).filter((x) => /orden|produc|conten|compro|mrp|vincul|relac/i.test(x)).slice(0, 4)) { await irASeccion(page, x); await page.waitForTimeout(2500); console.log(x, (await texto(page, '#page-wrapper', 900)).replace(/\n/g, ' | '), JSON.stringify((await describir(page)).grillas).slice(0, 700)); await foto(page, '20138', '15_exp_' + x); }
  console.log(red.map((r) => r.url.slice(0, 130) + ' ' + r.cuerpo.slice(0, 160)).join('\n'));
});
