import { correr, abrir, foto, texto, describir } from './lib';
correr('dash', async (page) => {
  for (const h of ['30/dashboard', '96/dashboard']) {
    // los dashboards se abren con el enlace del menú
    await page.evaluate((x) => (document.querySelector(`a[href="#/${x}"]`) as HTMLElement).click(), h);
    await page.waitForFunction((x) => location.hash.endsWith(x), h); await page.waitForTimeout(3000);
    const l = await page.evaluate(() => [...document.querySelectorAll('#page-wrapper a')].map((a: any) => (a.getAttribute('href') || a.getAttribute('ui-sref') || a.getAttribute('ng-click') || '') + '|' + a.innerText.trim().replace(/\s+/g, ' ')));
    console.log(h, l.length, [...new Set(l)].filter((x) => /concil|resum|caja|contab|ley|desv|condic|retenc|requer|crm|30060|perfil|seguridad|rango/i.test(x)).join('\n'));
    await foto(page, '_relevo', h.replace('/', '_'));
  }
  await abrir(page, 'RECURSOS HUMANOS', 'Liquidaciones'); console.log(JSON.stringify((await describir(page)).botones));
  await abrir(page, 'FINANCIERA', 'Cuentas de Caja y Bancos'); console.log(JSON.stringify((await describir(page)).botones));
  await abrir(page, 'ANALYTICS', 'Reporting'); await page.waitForTimeout(4000); console.log(JSON.stringify(await describir(page)).slice(0, 1500));
});
