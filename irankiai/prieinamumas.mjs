// axe patikra, mažiausias ekranas (320 px), mygtukų dydžiai ir greitis lėtame telefone. Paleidimas: npx vite build && node irankiai/prieinamumas.mjs
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { EKRANAI, seti } from './bendra.mjs';
const { chromium } = createRequire('/')('playwright'), axe = createRequire(import.meta.url).resolve('axe-core');
const srv = await preview({ preview: { port: 0 }, logLevel: 'error' }), url = srv.resolvedUrls.local[0], nar = await chromium.launch();
const rasta = [];
await Promise.all([[320, 640], [390, 844], [1440, 900]].map(async ([width, height]) => {
  const c = await nar.newContext({ viewport: { width, height }, serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(8000);
  await p.goto(url); await p.waitForSelector('main > *');
  const eiti = async (k, [h, , f]) => {
    await p.goto(url + h.replace('ID', 'a1')); await p.reload(); await p.waitForSelector('main > *'); if (f) await f(p).catch(() => {}); await p.waitForTimeout(80);
    const pl = await p.evaluate(() => { const w = document.documentElement.clientWidth; return [document.documentElement.scrollWidth - w, [...document.querySelectorAll('main *')].filter((e) => !e.closest('.slenka,svg,.tik-skaitytuvui') && e.getBoundingClientRect().right > w + 1).slice(0, 2).map((e) => e.outerHTML.slice(0, 90))]; });
    if (pl[0] > 0 || pl[1].length) rasta.push(`${width} ${k}: platesnis ${pl[0]}px ${pl[1].join(' / ')}`);
    if (width === 390) { const m = await p.$$eval('button:not(.skaicius), .myg, input:not([type=file]), summary, .meniu a', (x) => x.filter((e) => e.offsetParent && !e.closest('table,label')).map((e) => [e.getBoundingClientRect().height, e.outerHTML.slice(0, 70)]).filter(([a]) => a && a < 44)); m.slice(0, 3).forEach(([a, t]) => rasta.push(`${k}: žemas ${Math.round(a)}px ${t}`)); }
    if (width === 320) return;
    await p.addScriptTag({ path: axe });
    const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }));
    for (const v of r.violations) rasta.push(`${width} ${k}: ${v.id} (${v.impact}) ${v.nodes.length}x ${v.nodes[0].html.slice(0, 110)} ${v.id === 'color-contrast' ? v.nodes[0].any[0]?.message.slice(0, 90) : ''}`);
  };
  for (const [k, e] of Object.entries(EKRANAI)) if (e[1] === false) await eiti(k, e);
  await seti(p);
  for (const [k, e] of Object.entries(EKRANAI)) if (e[1] !== false) await eiti(k, e);
  await c.close();
}));
// Greitis: lėtas 4G ir 4 kartus lėtesnis procesorius, tuščia atmintinė.
const c = await nar.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(), s = await c.newCDPSession(p);
await s.send('Network.enable'); await s.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.goto(url); await p.waitForSelector('h1'); await p.waitForTimeout(500);
console.log('greitis', JSON.stringify(await p.evaluate(() => ({ pirmasVaizdas_ms: Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime), KB: Math.round(performance.getEntriesByType('resource').reduce((a, r) => a + r.encodedBodySize, 0) / 1024) }))));
await s.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await seti(p);
await p.goto(`${url}#/b/a1/nuoma`); await p.reload(); await p.waitForSelector('input[type=range]');
console.log('slankiklio atsakas, ms (procesorius 4x lėtesnis)', await p.evaluate(async () => { const i = document.querySelector('input[type=range]'), t = []; for (let v = 3; v < 13; v++) { const a = performance.now(); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((g) => requestAnimationFrame(() => setTimeout(g))); t.push(performance.now() - a); } return Math.round(Math.max(...t)); }));
console.log(rasta.length ? rasta.sort().join('\n') : 'pažeidimų nėra'); await nar.close(); await srv.close(); process.exit(rasta.length ? 1 : 0);
