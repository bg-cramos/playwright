import { correr, abrir, describir, foto, texto } from './lib';
correr('abrir', async (page, red) => {
  for (const m of (process.env.M ?? '').split(';')) {
    const [c, n] = m.split('/'); red.length = 0;
    await abrir(page, c, n); await page.waitForTimeout(2500);
    console.log('=====', m, JSON.stringify(await describir(page), null, 1));
    console.log('RED', [...new Set(red.map((r) => r.url.split('?')[0]))].filter((u) => !/signalr|notif/i.test(u)).join(' '));
    if (process.env.TXT) console.log(await texto(page, '#page-wrapper', 2500));
    await foto(page, '_relevo', n);
  }
});
