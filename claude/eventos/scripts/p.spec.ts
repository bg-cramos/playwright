import { correr, foto } from './lib';
correr('p', async (page) => {
  console.log(await page.evaluate(() => { const out: any[] = []; let e: any = document.querySelector('#gridInsumosCoDescriptivo'); while (e && e !== document.body) { const s = getComputedStyle(e); out.push([e.tagName, e.id, String(e.className).slice(0, 70), Math.round(e.getBoundingClientRect().top), s.position, s.top, s.marginTop, s.transform].join('|')); e = e.parentElement; } return out.join('\n'); }));
  console.log(await page.locator('li[ng-repeat="section in sections"]').allTextContents().then((x) => x.map((t) => t.trim())));
});
