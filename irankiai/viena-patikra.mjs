// Vieno failo patikra per file://. Paleidimas: npm run viena && [NARSYKLE=firefox|webkit] node irankiai/viena-patikra.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const pw = createRequire('/')('playwright'), kuri = process.env.NARSYKLE ?? 'chromium', url = pathToFileURL(process.argv[2] ?? 'ar-verta-pirkti.html').href;
let blogai = 0; const ok = (p, s, d = '') => { if (!s) blogai++; console.log(`${s ? 'gerai ' : 'BLOGAI'} ${p}${d !== '' ? ` (${d})` : ''}`); };
const nr = await pw[kuri].launch(), kl = [], tinklas = [];
const naujas = async () => { const c = await nr.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => kl.push(e.message)); p.on('request', (q) => { if (!/^(data|blob):/.test(q.url()) && q.url().split('#')[0] !== url) tinklas.push(q.url()); }); return [c, p]; };
const [c, p] = await naujas(); await p.goto(url);
await p.click('text=Pažiūrėti pavyzdį'); await p.waitForSelector('.didelis'); const id = p.url().match(/b\/([^/]+)/)[1]; ok('pavyzdys', /\d/.test(await p.textContent('.didelis')), await p.textContent('.didelis'));
await p.evaluate((h) => { location.hash = h; }, `#/b/${id}/vedlys/visi/langai`); await p.click('.ats.b'); await p.click('text=Keisti viską'); await p.waitForTimeout(400); await p.reload(); await p.evaluate((h) => { location.hash = h; }, `#/b/${id}/derybos`);
ok('apžiūra, o perkrovus duomenys lieka', (await p.textContent('.tekstas-ziniutei')).includes('siūlome'));
await p.evaluate((h) => { location.hash = h; }, `#/b/${id}/ataskaita`); const [f] = await Promise.all([p.waitForEvent('download'), p.click('text=/Atsisiųsti PDF|PDF/ >> nth=-1')]); const pdf = readFileSync(await f.path()); ok('PDF', pdf.subarray(0, 5).toString() === '%PDF-', `${Math.round(pdf.length / 1024)} KB`);
await p.evaluate(() => { location.hash = '#/kopija'; }); const [k] = await Promise.all([p.waitForEvent('download'), p.click('text=/Atsisiųsti viską/')]); ok('eksportas', JSON.parse(readFileSync(await k.path(), 'utf8')).bustai.length === 1);
ok('šriftai viduje', await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].some((x) => x.status === 'loaded'); })); await c.close();
const [c2, q] = await naujas(); await q.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('uždrausta', 'SecurityError'); } }); }); await q.goto(url); ok('be saugyklos aiškiai įspėja', (await q.textContent('[role=alert]')).includes('dings')); await q.click('text=Pažiūrėti pavyzdį'); ok('be saugyklos vis tiek skaičiuoja', !!(await q.waitForSelector('.didelis'))); await c2.close();
ok('jokių užklausų į tinklą', !tinklas.length, tinklas.join(' ')); ok('naršyklės klaidų nėra', !kl.length, kl.join('; ')); await nr.close(); process.exit(blogai ? 1 : 0);
