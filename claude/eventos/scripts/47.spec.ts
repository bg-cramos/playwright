import { correr, foto, abrir, seleccionar, texto } from './lib';
correr('crm5', async (page, red) => {
  await abrir(page, 'CRM', 'Eventos'); await seleccionar(page, 'NoEvento', 77);
  console.log('evento', JSON.stringify(await page.evaluate(() => { const r = (window as any).$('#MK-33').jqxGrid('getrows').find((x: any) => x.NoEvento == 77); return Object.fromEntries(Object.entries(r).filter(([k, v]) => !/^_/.test(k) && v !== null && v !== '')); })).slice(0, 1500));
  await abrir(page, 'CRM', 'Cuentas'); await page.waitForTimeout(2000);
  for (const r of red.filter((r) => /"NoInterno":41\b/.test(r.cuerpo)).slice(-1)) { const d = JSON.parse(r.cuerpo).data.find((x: any) => x.NoInterno === 41); console.log(r.url.slice(0, 120), JSON.stringify(Object.fromEntries(Object.entries(d).filter(([k, v]) => /co|cuenta|cliente|estado|integ/i.test(k) && v !== null && v !== '' && !/^_/.test(k)))).slice(0, 900)); }
});
