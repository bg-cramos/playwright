import { correr, buscar } from './lib';
correr('relevar', async (page) => {
  for (const t of (process.env.T ?? '').split(',')) console.log(t, '=>', JSON.stringify(await buscar(page, t)));
});
