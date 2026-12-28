// Nufotografuoja ekranus 390x844 ir 1440x900. Paleidimas: node irankiai/nuotraukos.mjs <aplankas> [ekranas ...]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';
import { EKRANAI, seti } from './bendra.mjs';
const { chromium } = createRequire('/')('playwright');
const [ap = 'nuotraukos-tmp', ...tik] = process.argv.slice(2);
mkdirSync(ap, { recursive: true });
const srv = await preview({ preview: { port: 0 }, logLevel: 'error' });
const url = srv.resolvedUrls.local[0];
const b = await chromium.launch();
const klaidos = [];
await Promise.all([[390, 844, 'tel'], [1440, 900, 'pc']].map(async ([width, height, v]) => {
  for (const pilnas of [false, true]) {
    const sar = Object.entries(EKRANAI).filter(([k, e]) => (!tik.length || tik.includes(k)) && (e[1] !== false) === pilnas);
    if (!sar.length) continue;
    const c = await b.newContext({ viewport: { width, height }, isMobile: v === 'tel', hasTouch: v === 'tel', serviceWorkers: 'block', deviceScaleFactor: 1 });
    const p = await c.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', (e) => klaidos.push(`${v} ${p.url()}: ${e.message}`));
    p.on('console', (m) => m.type() === 'error' && klaidos.push(`${v} ${p.url()}: ${m.text()}`));
    await p.goto(url); await p.waitForSelector('main');
    let id = 'x';
    if (pilnas) id = await seti(p);
    for (const [k, [h, , f, kaip]] of sar) {
      await p.goto(`${url}${h.replace('ID', id)}`); await p.reload(); await p.waitForSelector('main > *'); await p.evaluate(() => document.fonts.ready);
      if (f) await f(p).catch((e) => klaidos.push(`${v} ${k}: ${e.message.split('\n')[0]}`));
      await p.waitForTimeout(250);
      const pl = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (pl > 0) klaidos.push(`${v} ${k}: puslapis ${pl}px platesnis už ekraną`);
      await p.screenshot({ path: `${ap}/${k}-${v}.png`, fullPage: kaip !== 'langas' });
    }
    await c.close();
  }
}));
await b.close(); await srv.close();
console.log(klaidos.length ? klaidos.join('\n') : 'be klaidų');
process.exit(0);
