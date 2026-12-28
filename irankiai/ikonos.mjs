// Iš ikona.svg padaro PNG ikonas (paleisti ranka, kai keičiasi ikona).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire('/')('playwright');
const svg = readFileSync('public/ikona.svg', 'utf8');
const b = await chromium.launch();
for (const [f, d, m] of [['ikona-180', 180, 0], ['ikona-192', 192, 0], ['ikona-512', 512, 0], ['ikona-maskable', 512, 1]]) {
  const p = await b.newPage({ viewport: { width: d, height: d } });
  await p.setContent(`<style>*{margin:0}body{background:${m || d === 180 ? '#171a1c' : 'transparent'}}svg{display:block;width:${m ? 76 : 100}%;margin:${m ? '12%' : 0}}</style>${svg}`);
  await p.screenshot({ path: `public/${f}.png`, omitBackground: !m && d !== 180 });
}
await b.close();
