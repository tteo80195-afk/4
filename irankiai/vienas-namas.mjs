// Vienas išgalvotas namas nuo pradžios iki galo: greitas atsakymas, duomenys, apžiūra, derybos, repeticija, PDF, 90 dienų planas.
// Tikrina, ar tos pačios sumos visur vienodos. Paleidimas: npm run viena && node irankiai/vienas-namas.mjs <aplankas>
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire('/')('playwright'), A = process.argv[2] ?? 'vienas-namas', url = new URL('../ar-verta-pirkti.html', import.meta.url).href; mkdirSync(A, { recursive: true });
let blogai = 0; const ok = (p, s, d = '') => { if (!s) blogai++; console.log(`${s ? 'gerai ' : 'BLOGAI'} ${p}${d !== '' ? ` (${d})` : ''}`); };
const nr = await chromium.launch(), p = await (await nr.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.setDefaultTimeout(7000); p.on('pageerror', (e) => ok('klaida puslapyje', false, e.message));
const T = {}, svarus = (t) => t.replace(/[\u00a0\u202f ]+/g, ' ').trim();
const skaityti = async (v) => { await p.waitForTimeout(150); T[v] = svarus(await p.innerText('main')); writeFileSync(`${A}/${v}.txt`, T[v]); await p.screenshot({ path: `${A}/${v}.png`, fullPage: true }); return T[v]; };
const eiti = async (k) => { await p.evaluate((h) => { location.hash = h; }, `#/b/${id}/${k}`); await p.waitForTimeout(200); };
const did = async () => svarus(await p.innerText('.rezultatas .didelis >> nth=0'));
// 1. Greitas atsakymas
let id = ''; await p.goto(url); await p.click('main a.didysis'); await p.getByLabel('Kaina').fill('85000'); await p.getByLabel('Plotas').fill('110'); await p.getByLabel('Namas', { exact: true }).check(); await p.getByLabel('1960–1992').check(); await p.getByLabel('Kosmetinis').check(); await p.getByLabel('Tikslūs statybos metai').fill('1978');
await skaityti('1-greitas'); const g = svarus(await p.innerText('.g-virsus .didelis')), gs = svarus(await p.innerText('.g-virsus .du-sk')); await p.click('text=Įrašyti būstą'); await p.waitForSelector('text=Prieš sprendžiant'); id = p.url().match(/b\/([^/]+)/)[1];
// 2. Tikroji kaina iš karto po greito atsakymo, tada su duomenimis
await skaityti('2-kaina-is-greito'); ok('greitas atsakymas ir įrašytas būstas: ta pati pirkimo kaina', g === await did(), `${g} ir ${await did()}`);
const savi = (t) => t.match(/Savų pinigų sandoriui[^\d]*([\d –]+ €)/)?.[1]?.trim(), men = (t) => t.match(/Per mėnesį(?: su paskola| be paskolos)?\s*([\d –]+ €)/)?.[1];
ok('savi pinigai tie patys', savi(gs) === savi(T['2-kaina-is-greito']), `${savi(gs)} ir ${savi(T['2-kaina-is-greito'])}`); ok('mėnesio suma ta pati', men(gs) === men(T['2-kaina-is-greito']), `${men(gs)} ir ${men(T['2-kaina-is-greito'])}`);
await eiti('duomenys'); const rink = async (gr, v) => p.getByRole('group', { name: new RegExp(`^${gr}`) }).getByLabel(v, { exact: true }).check();
await p.getByLabel('Miestas ar rajonas').fill('Kauno r.'); await p.getByLabel('Sklypas', { exact: true }).fill('14');
for (const [q, v] of [['Sienos', 'Mūrinis'], ['Šildymas', 'Malkos, granulės'], ['Vanduo', 'Šulinys'], ['Nuotekos', 'Septikas'], ['Sklypo matavimai', 'Preliminarūs'], ['Kaip privažiuojate', 'Bendras kelias arba gatvė'], ['Ar registre baigtumas', 'Taip'], ['Ar yra rūsys', 'Taip']]) await rink(q, v);
await skaityti('3-duomenys'); await eiti('kaina'); await skaityti('4-kaina-pries-apziura');
// 3. Apžiūra: trys trūkumai, kiti punktai geri
const BL = { langai: 'Keisti viską', skydelis: 'Keisti viską', vanduo_s: 'Smulku', plyteles: 'Nežinau' };
await eiti('vedlys/visi'); await p.waitForSelector('.vedlys'); let n = 0;
for (; n < 60 && await p.$('.vedlys'); n++) {
  const h = await p.textContent('.vedlys h1'), viet = (await p.evaluate(() => location.hash)).split('/')[5] ?? ''; const r = Object.keys(BL).find((k) => viet === k);
  if (r) { await p.click('.ats.b'); await p.locator('.vedlys .trys .myg', { hasText: BL[r] }).click(); if (r === 'langai') await p.getByLabel('Pastaba').fill('Seni mediniai, pučia per šonus'); await p.click('.ats >> text=/Toliau|Baigti/'); } else await p.click('.ats.g');
  await p.waitForFunction((h) => document.querySelector('.vedlys h1')?.textContent !== h, h);
}
await eiti('apziura'); await skaityti('5-apziura'); console.log(`       apžiūroje ${n} vietų`);
await eiti('kaina'); await skaityti('6-kaina'); const K = await did(), t6 = T['6-kaina']; await eiti('klausimai'); await skaityti('7-klausimai'); await eiti('paskola'); await skaityti('8-paskola');
await eiti('derybos'); await skaityti('9-derybos'); const siulyti = await did(); await eiti('repeticija'); for (let i = 0; i < 6; i++) { await p.waitForSelector(`text=${i + 1} iš 6`); await p.click('.ats-p >> nth=0'); await p.click('.greta .pagr'); } await skaityti('10-repeticija');
await eiti('nuoma'); await skaityti('11-nuoma'); await eiti('po'); await p.fill('#sand', '2027-02-10'); await skaityti('12-po');
await eiti('ataskaita'); const [f] = await Promise.all([p.waitForEvent('download'), p.click('text=Atsisiųsti PDF')]); await f.saveAs(`${A}/ataskaita.pdf`); const pdf = svarus(execFileSync('pdftotext', ['-layout', `${A}/ataskaita.pdf`, '-']).toString()); writeFileSync(`${A}/pdf.txt`, execFileSync('pdftotext', ['-layout', `${A}/ataskaita.pdf`, '-']));
// 4. Sutikrinimas: kiekviena suma iš „Kaina“ turi būti tokia pati kitur
const be = (t) => t.replace(/\s/g, ''), yra = (t, x) => be(t).includes(be(x)), po = (t, r) => t.match(r)?.[1]?.trim();
ok('tikroji pirkimo kaina: PDF', yra(pdf, K), K); ok('kiek siūlyti: PDF', yra(pdf, siulyti), siulyti); const nuo = siulyti.split('–')[0]; ok('siūloma suma: žinutė ir repeticija', yra(T['9-derybos'], `siūlome ${nuo} €`) && yra(T['10-repeticija'], `Mano pasiūlymas ${nuo} €`), nuo);
const eilutes = (t, nuo, iki) => { const x = t.slice(t.indexOf(nuo)), y = x.slice(0, x.indexOf(iki)); return [...y.matchAll(/^(.+?)\t?\n?\t?([\d ]+)\t([\d ]+)$/gm)].map((m) => [m[1].trim(), m[2].trim(), m[3].trim()]); };
const rem = [...eilutes(t6, '\nRemontas\n', '\nNamas ir sklypas\n'), ...eilutes(t6, '\nNamas ir sklypas\n', '\nGyvenimas jame')].filter(([x]) => x !== 'Iš viso');
ok('rasta remonto ir sklypo eilučių', rem.length >= 5, rem.map((x) => x.join(' ')).join('; '));
for (const [pav, a, b] of rem) { ok(`PDF: ${pav}`, be(pdf).includes(be(`${pav}${a}${b}`)) || yra(pdf, `${a}${b}`), `${a} … ${b}`); if (!/patikr/i.test(pav) && b !== '0') ok(`90 dienų planas: ${pav}`, yra(T['12-po'].toLowerCase(), pav.toLowerCase()) && yra(T['12-po'], a === '0' ? `iki ${b} €` : `${a}–${b} €`), `${a} … ${b}`); }
for (const [pav, r] of [['per 10 metų', /Per 10 metų\s*([\d –]+ €)/], ['per mėnesį', /Per mėnesį\s*([\d –]+ €)/], ['savi pinigai', /Savų pinigų sandoriui[^\d]*([\d –]+ €)/]]) ok(`PDF: ${pav}`, yra(pdf, po(t6, r).replace(' €', '')), po(t6, r));
ok('nuoma: ekranas ir PDF', yra(pdf, po(T['11-nuoma'], /nuomojamas brangiau nei ([\d –]+ €)/)), po(T['11-nuoma'], /nuomojamas brangiau nei ([\d –]+ €)/));
await p.evaluate(() => { location.hash = '#/'; }); await p.waitForSelector('.bustas-k'); ok('būstų sąrašas', yra(await skaityti('13-sarasas'), K), K);
const mk = men(t6), im = po(T['8-paskola'], /Mėnesio įmoka\s*([\d –]+ €)/); ok('savi pinigai: Kaina ir Paskola', yra(T['8-paskola'], savi(t6)), savi(t6)); ok('įmoka: Paskola ir PDF', yra(pdf, im), im); console.log(`       per mėnesį ${mk}`);
console.log(blogai ? `Neatitikimų: ${blogai}` : "Visos sumos sutampa"); await nr.close(); process.exit(blogai ? 1 : 0);
