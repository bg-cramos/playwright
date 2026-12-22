import fs from 'node:fs';
import { correr } from './lib';
correr('js', async (page) => {
  const dir = process.env.DIR!; fs.mkdirSync(dir, { recursive: true });
  const urls: string[] = await page.evaluate(() => [...new Set(performance.getEntriesByType('resource').map((r) => r.name).concat([...document.scripts].map((s) => s.src)))].filter((u) => u.includes('igglobal') && /\.js|bundle/i.test(u)));
  const res = await page.evaluate(async (us) => Promise.all(us.map(async (u) => [u, await fetch(u).then((r) => r.text()).catch(() => '')])), urls);
  for (const [u, t] of res) { const n = u.replace(/^https?:\/\/[^/]+\//, '').split('?')[0].replace(/[^\w.-]+/g, '_'); fs.writeFileSync(dir + '/' + n + '.js', t); }
  console.log(res.length, res.reduce((a, [, t]) => a + t.length, 0));
});
