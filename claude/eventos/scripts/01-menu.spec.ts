import fs from 'node:fs';
import { correr } from './lib';
correr('menu', async (page) => {
  const m = await page.evaluate(() => [...document.querySelectorAll('nav a, #side-menu a, .sidebar-collapse a')].map((a) => {
    const rama: string[] = []; let li: any = a.closest('li');
    while (li) { const t = li.querySelector(':scope > a')?.textContent?.replace(/\s+/g, ' ').trim(); if (t) rama.unshift(t); li = li.parentElement?.closest('li'); }
    return (a.getAttribute('href') ?? a.getAttribute('ng-click') ?? '') + ' | ' + rama.join(' > ');
  }));
  const u = [...new Set(m)]; fs.writeFileSync('eventos/scripts/menu.txt', u.join('\n')); console.log(u.length, page.url());
});
