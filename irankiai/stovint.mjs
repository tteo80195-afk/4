// Apžiūra stovint bute: gulsčias telefonas, savininko tvarka, savininko žodis, pranešimas vedlyje. Paleidimas: npm run viena && [NARSYKLE=...] node irankiai/stovint.mjs [aplankas]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const pw = createRequire('/')('playwright'), ap = process.argv[2] ?? '/tmp/stovint', url = pathToFileURL(resolve('ar-verta-pirkti.html')).href; mkdirSync(ap, { recursive: true });
const b = await pw[process.env.NARSYKLE ?? 'chromium'].launch(); let blogai = 0; const ok = (t, x, k = '') => { console.log(x ? 'gerai ' : 'BLOGAI', t, k); if (!x) blogai++; };
const naujas = async (w, h, namas) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true }), p = await c.newPage(); p.setDefaultTimeout(8000);
  await p.goto(`${url}#/`); await p.click('main a.didysis'); if (namas) await p.getByLabel('Namas', { exact: true }).check(); await p.getByLabel('Kaina').fill('80000'); await p.getByLabel('Plotas').fill('50'); await p.getByLabel('Tikslūs statybos metai, jei matote').fill('1979');
  await p.click('.pasilikti button.myg'); await p.waitForFunction(() => /#\/b\//.test(location.hash)); const id = (await p.evaluate(() => location.hash)).split('/')[2]; await p.evaluate((i) => { location.hash = `#/b/${i}/vedlys/butini`; }, id); await p.waitForSelector('.vedlys'); return { p, id, c };
};
const matoma = (p) => p.evaluate(() => { const r = (e) => e.getBoundingClientRect(), k = r(document.querySelector('.vedlys h1')), m = [...document.querySelectorAll('.atsakymai .ats')].map(r), v = document.querySelector('.virsus')?.getBoundingClientRect().bottom ?? 0;
  const telpa = (x) => x.top >= v - 1 && x.bottom <= innerHeight + 1 && x.left >= 0 && x.right <= innerWidth + 1, kerta = (x, y) => x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom;
  return { klausimas: telpa(k), mygtukai: m.length === 4 && m.every(telpa), nesikerta: !m.some((x) => kerta(x, k)), slinktis: document.documentElement.scrollHeight - innerHeight, plati: document.documentElement.scrollWidth <= innerWidth }; });

await Promise.all([[844, 390], [740, 360]].map(async ([w, h]) => {
  const { p, id, c } = await naujas(w, h, w === 844); const blogi = []; let n = 0;
  for (; n < 30 && await p.$('.vedlys'); n++) { const m = await matoma(p), q = await p.textContent('.vedlys h1'); if (!m.klausimas || !m.mygtukai || !m.nesikerta || !m.plati) blogi.push(`${q} ${JSON.stringify(m)}`); if (n === 0 || /skydelyje/.test(q)) await p.screenshot({ path: `${ap}/gulsčias-${w}-${n}.png` }); await p.click('.ats.g'); await p.waitForFunction((x) => document.querySelector('.vedlys h1')?.textContent !== x, q); }
  ok(`${w}x${h}: ${n} klausimai, klausimas ir 4 mygtukai matosi be slinkimo`, !blogi.length, blogi.join('\n'));
  await p.evaluate((i) => { location.hash = `#/b/${i}/vedlys/visi/langai`; }, id); await p.waitForSelector('.vedlys'); await p.click('.ats.b'); await p.waitForTimeout(700); const m = await matoma(p); ok(`${w}x${h}: atidarius „Blogai“ mygtukai lieka`, m.mygtukai && m.plati, JSON.stringify(m)); await p.screenshot({ path: `${ap}/gulsčias-${w}-blogai.png` }); await c.close();
}).concat([(async () => {
  const { p, id, c } = await naujas(390, 844), klausta = []; const kamb = async (pav) => { await p.click('.kambarys'); await p.locator('dialog .kiti button', { hasText: pav }).click(); await p.waitForFunction((x) => document.querySelector('.kambarys')?.textContent === x, pav); };
  const sl = await matoma(p); ok('stačias telefonas: slinkti nereikia', sl.klausimas && sl.mygtukai && sl.nesikerta, JSON.stringify(sl)); await p.click('.kambarys'); await p.waitForTimeout(200); await p.screenshot({ path: `${ap}/kambariai.png` }); await p.keyboard.press('Escape');
  const viso = +(await p.textContent('.vedlys .sk')).split('iš')[1]; await p.click('.kambarys'); const vietos = (await p.locator('dialog .kiti button > span:first-child').allTextContents()).reverse(); await p.keyboard.press('Escape');
  await kamb('Vonia'); ok('nuo pirmo klausimo iki vonios 2 paspaudimai', (await p.textContent('.kambarys')) === 'Vonia'); await p.reload(); await p.waitForSelector('.vedlys'); ok('perkrovus tas pats kambarys', (await p.textContent('.kambarys')) === 'Vonia');
  for (const v of vietos) { if (!await p.$('.vedlys')) { await p.evaluate((i) => { location.hash = `#/b/${i}/vedlys/butini`; }, id); await p.waitForSelector('.vedlys'); } await kamb(v);
    while (await p.$('.vedlys') && (await p.textContent('.kambarys')) === v) { const q = await p.textContent('.vedlys h1'); klausta.push(q); await p.click('.ats.g'); await p.waitForFunction((x) => document.querySelector('.vedlys h1')?.textContent !== x, q); } }
  ok(`atvirkščia tvarka: atsakyta ${klausta.length} iš ${viso}, nė vienas du kartus`, klausta.length === viso && new Set(klausta).size === viso); ok('viskas atsakyta', new RegExp(`(^|\\D)${viso} iš ${viso}(\\D|$)`).test(await p.textContent('main'))); await c.close();
})(), (async () => {
  const { p, id, c } = await naujas(390, 844); for (let i = 0; i < 2; i++) { const q = await p.textContent('.vedlys h1'); await p.click('.ats >> text=Praleisti'); await p.waitForFunction((x) => document.querySelector('.vedlys h1')?.textContent !== x, q); }
  while (await p.$('.vedlys')) { const q = await p.textContent('.vedlys h1'); if (/skydelyje/.test(q)) { const m = await matoma(p); await p.screenshot({ path: `${ap}/keista.png` }); ok('su klausimu „Ar keista“ slinkti nereikia', m.klausimas && m.mygtukai && m.nesikerta, JSON.stringify(m)); await p.locator('.savininkas >> text=Taip').click(); await p.getByLabel('Kelintais metais').fill('2019'); await p.waitForTimeout(150); await p.screenshot({ path: `${ap}/keista-2019.png` }); ok('metų laukas matosi virš mygtukų', await p.evaluate(() => { const l = document.querySelector('.savininkas input').getBoundingClientRect(), m = document.querySelector('.atsakymai').getBoundingClientRect(); return l.top > 54 && l.bottom <= m.top; })); } await p.click('.ats.g'); await p.waitForFunction((x) => document.querySelector('.vedlys h1')?.textContent !== x, q); }
  const t = await p.textContent('main'); ok('praleistas kambarys primenamas pabaigoje', /Kieme liko 2 vietos/.test(t)); await p.screenshot({ path: `${ap}/pabaiga.png`, fullPage: true });
  await p.evaluate((i) => { location.hash = `#/b/${i}/klausimai`; }, id); await p.waitForSelector('.kl'); ok('klausimuose prašoma elektros darbų dokumentų', (await p.textContent('main')).includes('elektros darbų dokumentus ir sąskaitą (2019 m.)'));
  await p.evaluate((i) => { location.hash = `#/b/${i}/kaina`; }, id); await p.waitForSelector('.rezultatas'); ok('elektros eilutės kainoje nebėra', !(await p.textContent('main')).includes('Elektros instaliacija'));
  // Pranešimas vedlyje: „Nukopijuota“ ir iškart į vedlį.
  await p.evaluate((i) => { location.hash = `#/b/${i}/derybos`; }, id); await p.evaluate((i) => { location.hash = `#/b/${i}/kitam`; }, id); await p.click('text=/Kopijuoti žinutę/'); await p.waitForSelector('.pranesimas'); await p.evaluate((i) => { location.hash = `#/b/${i}/vedlys/visi/langai`; }, id); await p.waitForSelector('.vedlys');
  const d = await p.evaluate(() => { const x = document.querySelector('.pranesimas')?.getBoundingClientRect(); return x && [...document.querySelectorAll('.vedlys button, .vedlys a')].filter((m) => { const y = m.getBoundingClientRect(); return x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom; }).map((m) => m.textContent); }); await p.screenshot({ path: `${ap}/pranesimas.png` }); ok('pranešimas vedlyje nedengia nė vieno mygtuko', d?.length === 0, JSON.stringify(d)); await c.close();
})()]));
await b.close(); console.log(blogai ? `Blogai: ${blogai}` : 'Viskas gerai'); process.exit(blogai ? 1 : 0);
