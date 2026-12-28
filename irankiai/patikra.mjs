// Patikra tikroje naršyklėje: vedlys, tęsimas, nuotrauka, be interneto, PDF, kopija. Paleidimas: npx vite build && [NARSYKLE=firefox|webkit] node irankiai/patikra.mjs [aplankas]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { preview } from 'vite';
const kuri = process.env.NARSYKLE ?? 'chromium', nars = createRequire('/')('playwright')[kuri];
const ap = process.argv[2] ?? 'nuotraukos-tmp'; mkdirSync(ap, { recursive: true });
let blogai = 0; const ok = (p, s, d = '') => { if (!s) blogai++; console.log(`${s ? 'gerai ' : 'BLOGAI'} ${p}${d !== '' ? ` (${d})` : ''}`); };
const srv = await preview({ preview: { port: 0 }, logLevel: 'error' }), url = srv.resolvedUrls.local[0];
const nr = await nars.launch(), c = await nr.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, acceptDownloads: true, ...(kuri === 'firefox' ? {} : { isMobile: true }), ...(kuri === 'chromium' ? { permissions: ['clipboard-read', 'clipboard-write'] } : {}) });
// Skaityti iškarpinę leidžia ne visos naršyklės, todėl užsirašome, ką programa į ją įdėjo.
await c.addInitScript(() => { const w = navigator.clipboard?.writeText.bind(navigator.clipboard); if (w) navigator.clipboard.writeText = async (t) => { await w(t); window.__iskarpa = t; }; });
const p = await c.newPage(), kl = []; p.setDefaultTimeout(6000);
p.on('pageerror', (e) => kl.push(e.message)); p.on('console', (m) => m.type() === 'error' && kl.push(m.text()));
const siuntinys = async (f, v) => { const [d] = await Promise.all([p.waitForEvent('download'), f()]); const k = join(ap, v); await d.saveAs(k); return k; };
try {
  await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 8000 });
  // WebKit įrankis išjungus tinklą atmeta ir puslapius iš saugyklos, todėl ten tiesiog sustabdome serverį: rezultatas tas pats.
  if (kuri !== 'webkit') await c.setOffline(true); srv.httpServer.closeAllConnections(); await srv.close(); ok('serveris tikrai išjungtas', await fetch(url).then(() => false, () => true));
  await p.reload(); ok('be interneto atsidaro', !!(await p.waitForSelector('h1').catch(() => 0)));
  await p.click('text=Pažiūrėti pavyzdį'); await p.waitForSelector('.didelis'); const id = p.url().match(/b\/([^/]+)/)[1];
  const kaina = await p.textContent('.didelis');
  await p.click('.meniu >> text=Apžiūra'); await p.waitForSelector('text=Pradėti apžiūrą');
  await p.click('text=Pradėti apžiūrą'); await p.waitForSelector('.ats'); ok('nuo „Pradėti apžiūrą“ iki klausimo 1 paspaudimas', true);
  const dyd = await p.$$eval('.ats', (x) => x.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.height), Math.round(r.bottom)]; }));
  ok('4 mygtukai, aukštis 48+, telpa ekrane', dyd.length === 4 && dyd.every(([h, b]) => h >= 48 && b <= 844), dyd.join(' '));
  await p.click('.ats.g'); await p.waitForFunction(() => document.querySelector('.sk').textContent.startsWith('2 iš'));
  await p.click('.ats.b'); await p.waitForSelector('text=Nufotografuoti');
  await p.setInputFiles('input[capture]', 'testai/foto.jpg'); await p.waitForSelector('.nuotraukos img'); await p.fill('textarea', 'Įtrūkimas prie šiaurinio kampo');
  await p.screenshot({ path: join(ap, 'vedlys-blogai.png') });
  await p.reload(); await p.waitForSelector('.nuotraukos img'); ok('perkrovus ta pati vieta, pastaba ir nuotrauka', (await p.inputValue('textarea')).includes('šiaurinio') && (await p.textContent('.vedlys .sk')).startsWith('2 iš'));
  await p.goto(url + '#/'); await p.goto(`${url}#/b/${id}/apziura`); await p.click('text=Tęsti apžiūrą'); await p.waitForSelector('.vedlys'); ok('„Tęsti apžiūrą“ grąžina į tą pačią vietą', (await p.textContent('.vedlys .sk')).startsWith('2 iš'));
  await p.click('.ats >> text=Toliau'); await p.waitForFunction(() => document.querySelector('.vedlys .sk').textContent.startsWith('3 iš')); await p.click('.ats >> text=Nematau');
  const ats = ['.ats.g', '.ats.g', '.ats.g'];
  for (let i = 3; i < 40 && await p.$('.vedlys'); i++) { const n = await p.textContent('.vedlys .sk'), h = await p.textContent('h1'); await p.click(/laidai|elektr|skydel/i.test(h) ? '.ats.b' : ats[i % 3]); if (/laidai|elektr|skydel/i.test(h)) await p.click('.ats:last-child'); await p.waitForFunction((n) => document.querySelector('.vedlys .sk')?.textContent !== n, n); }
  ok('užbaigus grįžta į apžiūros suvestinę', p.url().endsWith('/apziura'), await p.textContent('h1'));
  await p.screenshot({ path: join(ap, 'apziura-baigta.png'), fullPage: true });
  await p.goto(`${url}#/b/${id}/klausimai`); await p.click('text=Kopijuoti viską'); const zin = await p.waitForFunction(() => window.__iskarpa).then(() => p.evaluate(() => { const t = window.__iskarpa; window.__iskarpa = ''; return t; })); ok('klausimai nukopijuoti', zin.includes('1. ') && zin.length > 400, `${zin.length} ženklų`);
  await p.goto(`${url}#/b/${id}/derybos`); await p.click('text=Kopijuoti žinutę'); const pas = await p.waitForFunction(() => window.__iskarpa).then(() => p.evaluate(() => { const t = window.__iskarpa; window.__iskarpa = ''; return t; })); ok('radus pavojų žinutė prašo specialisto, o ne siūlo kainą', pas.includes('specialistas') && !pas.includes('€'));
  await p.goto(`${url}#/b/${id}/kaina`); const k2 = (await p.textContent('.didelis')).replace(/\u00a0/g, ' '); ok('apžiūra pakeitė tikrąją kainą', k2 !== kaina.replace(/\u00a0/g, ' '), `${kaina} -> ${k2}`);
  await p.goto(`${url}#/b/${id}/ataskaita`); const f1 = await siuntinys(() => p.click('text=Atsisiųsti PDF'), 'seimai.pdf'), t1 = execFileSync('pdftotext', ['-layout', f1, '-']).toString();
  ok('PDF be interneto, tekstas ir skaičiai kaip ekrane', t1.includes(k2) && t1.includes('šiaurinio kampo'), `${Math.round(statSync(f1).size / 1024)} KB`);
  const f2 = await siuntinys(() => p.click('text=Meistrui').then(() => p.click('text=Atsisiųsti PDF')), 'meistrui.pdf'); ok('PDF meistrui be kainos', !execFileSync('pdftotext', [f2, '-']).toString().includes('89 000'));
  await p.goto(`${url}#/kopija`); const f3 = await siuntinys(() => p.click('text=Atsisiųsti viską'), 'kopija.json'), j = JSON.parse(readFileSync(f3)); ok('kopijoje būstas, nuotrauka ir rezultatai', j.bustai.length === 1 && j.nuotraukos.length === 1 && !!j.rezultatai[id]);
  writeFileSync(join(ap, 'blogas.json'), '{"programa":"ar'); await p.setInputFiles('#kop', join(ap, 'blogas.json')); ok('sugadintas failas: aiškus pranešimas', (await p.textContent('[role=alert]')).includes('nepakeisti'));
  await p.goto(`${url}#/b/${id}/daugiau`); await p.click('text=Ištrinti būstą'); await p.click('dialog >> text=/^Ištrinti$/'); await p.waitForSelector('text=Kiek iš tikrųjų'); ok('būstas ištrintas', true);
  await p.goto(`${url}#/kopija`); await p.setInputFiles('#kop', f3); await p.click('button:text-is("Įkelti")'); await p.waitForSelector('.bustas-k'); await p.goto(`${url}#/b/${id}/kaina`); ok('po importo ta pati kaina', (await p.textContent('.didelis')).replace(/\u00a0/g, ' ') === k2);
  await p.goto(`${url}#/b/${id}/apziura`); await p.click('details >> text=Nuotraukos'); ok('po importo nuotrauka yra', !!(await p.waitForSelector('.nuotraukos img')));
} catch (e) { ok('eiga', false, e.message.split('\n').slice(0, 4).join(' | ')); await p.screenshot({ path: join(ap, 'klaida.png') }); }
ok('naršyklės klaidų nėra', !kl.length, kl.join('; '));
await nr.close(); process.exit(blogai ? 1 : 0);
