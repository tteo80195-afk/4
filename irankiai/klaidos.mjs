// Rastų klaidų pakartojimai tikroje naršyklėje. Paleidimas: npx vite build && [NARSYKLE=firefox|webkit] node irankiai/klaidos.mjs
import { createRequire } from 'node:module';
import { preview } from 'vite';
const pw = createRequire('/')('playwright'), kuri = process.env.NARSYKLE ?? 'chromium';
let blogai = 0; const ok = (p, s, d = '') => { if (!s) blogai++; console.log(`${s ? 'gerai ' : 'BLOGAI'} ${p}${d !== '' ? ` (${d})` : ''}`); };
const srv = await preview({ preview: { port: 0 }, logLevel: 'error' }), url = srv.resolvedUrls.local[0];
const nr = await pw[kuri].launch(), kl = [];
const naujas = async () => { const c = await nr.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', (e) => kl.push(e.message)); await p.goto(url); return [c, p]; };
const bandyti = async (vardas, f) => { const [c, p] = await naujas(); try { await f(c, p); } catch (e) { ok(vardas, false, `${p.url().split('#')[1]} ${(await p.textContent('main').catch(() => '')).slice(0, 80)} | ${e.message.split('\n')[0]}`); } await c.close(); };
const pavyzdys = async (p) => { await p.click('text=Pažiūrėti pavyzdį'); await p.waitForSelector('.didelis'); return p.url().match(/b\/([^/]+)/)[1]; };
const bazeje = (p, id) => p.evaluate((id) => new Promise((g) => { const r = indexedDB.open('ar-verta-pirkti'); r.onsuccess = () => { const q = r.result.transaction('bustai').objectStore('bustai').get(id); q.onsuccess = () => { r.result.close(); g(q.result); }; }; }), id);
await bandyti('du langai', async (c, p) => {
  const id = await pavyzdys(p), q = await c.newPage(); await q.goto(`${url}#/b/${id}/duomenys`); await q.waitForSelector('text=Būsto duomenys');
  await p.bringToFront(); await p.goto(`${url}#/b/${id}/vedlys/butini`); for (let i = 1; i <= 4; i++) { await p.click('.ats.g'); await p.waitForFunction((n) => document.querySelector('.vedlys .sk')?.textContent.startsWith(`${n} iš`), i + 1, { polling: 100 }); }
  await p.waitForTimeout(200); await q.bringToFront(); await q.getByLabel('Kaip pavadinti šį būstą').fill('Kitame lange'); await q.waitForTimeout(400);
  const b = await bazeje(p, id); ok('du langai: išlieka ir atsakymai, ir pavadinimas', Object.keys(b.apziura).length === 4 && b.pavadinimas === 'Kitame lange', `${Object.keys(b.apziura).length} atsakymai, ${b.pavadinimas}`);
});
await bandyti('greiti atsakymai', async (c, p) => {
  // Spaudžiame du kartus greitai ir vėl, kai tik pasikeičia klausimas: senas laikmatis neturi grąžinti atgal.
  const id = await pavyzdys(p); await p.goto(`${url}#/b/${id}/vedlys/butini`); await p.waitForSelector('.vedlys');
  const kelias = await p.evaluate(async () => { const k = [], galas = Date.now() + 5000; let pask = ''; while (k.length < 6 && Date.now() < galas) { const t = document.querySelector('.vedlys h1').textContent; if (t !== pask) { k.push(parseInt(document.querySelector('.vedlys .sk').textContent)); pask = t; document.querySelector('.ats.g').click(); await new Promise((r) => setTimeout(r, 70)); document.querySelector('.ats.g').click(); } await new Promise((r) => setTimeout(r, 8)); } return k; });
  ok('greitai spaudant klausimai eina iš eilės', kelias.length === 6 && kelias.every((x, i) => !i || x === kelias[i - 1] + 1), kelias.join(' '));
});
await bandyti('forma', async (c, p) => {
  await p.click('text=Pridėti būstą'); await p.click('text=/ranka/i'); await p.waitForSelector('text=Būsto duomenys');
  const id = p.url().match(/b\/([^/]+)/)[1]; await p.goto(`${url}#/b/${id}/kaina`); ok('be kainos ir ploto rodo, ko trūksta', !!(await p.waitForSelector('text=Dar trūksta duomenų')));
  await p.click('text=Įrašyti duomenis'); await p.getByLabel('Kaina', { exact: true }).fill('89.000'); await p.getByLabel('Plotas', { exact: true }).pressSequentially('51,3'); ok('įrašius plotą forma lieka', !!(await p.$('text=Būsto duomenys')));
  await p.waitForTimeout(300); const b = await bazeje(p, id); ok('„89.000“ ir „51,3“ perskaityti teisingai', b.kaina === 89000 && b.plotas === 51.3, `${b.kaina} ${b.plotas}`);
  await p.click('text=Tikros sumos iš'); const s = p.getByLabel('Šildymas per metus pagal sąskaitas'); await s.fill('6'); await s.fill(''); ok('ištrynus skaičių skyrius neužsidaro', await s.isVisible());
});
await bandyti('derybos', async (c, p) => {
  const id = await pavyzdys(p); await p.goto(`${url}#/b/${id}/vedlys/visi/langai`); await p.click('.ats.b'); await p.click('text=Keisti viską'); await p.goto(`${url}#/b/${id}/derybos`);
  const s = p.getByLabel('Kokią sumą rašyti'); await s.fill('86500'); await s.press('End'); for (let i = 0; i < 8; i++) await s.press('Backspace'); await s.pressSequentially('80000');
  await p.waitForTimeout(150);  const t = await p.textContent('.tekstas-ziniutei'); ok('sumą galima ištrinti ir įrašyti kitą', /siūlome 80\s000\s€/.test(t), t.match(/siūlome[^.]*/)?.[0]);
  await p.goto(`${url}#/b/${id}/vedlys/visi/langai`); await p.click('text=Smulku'); await p.goto(`${url}#/b/${id}/derybos`); ok('langai „Smulku“: 0 € nuolaidos, be kainos', (await p.textContent('.rezultatas')).includes('0 € nuolaidos') && !!(await p.$('text=be kainos')));
  await p.goto(`${url}#/b/${id}/vedlys/visi/balkonas`); await p.click('.ats.b'); await p.goto(`${url}#/b/${id}/ataskaita`); await p.waitForSelector('.popierius'); const a = await p.textContent('.popierius'); ok('pavojingas radinys: ataskaitoje „Kainos dar nesiūlykite“', a.includes('Kainos dar nesiūlykite') && !a.includes('Prašoma kaina be rastų'));
});
await bandyti('ribos', async (c, p) => {
  const id = await pavyzdys(p); await p.goto(`${url}#/b/${id}/paskola`); const t = p.getByLabel('Trukmė'); await t.fill('300'); ok('trukmė 300 m.: aiškiai pasako', !!(await p.waitForSelector('text=Daugiausia 30')));
  await p.goto(`${url}#/b/${id}/kaina`); await p.click('text=Kiek brangs šildymas'); await p.getByLabel('Palankiai').fill('2'); await p.getByLabel('Blogai', { exact: true }).fill(''); await p.getByLabel('Blogai', { exact: true }).pressSequentially('12'); await p.waitForTimeout(200); ok('brangimas: rašant „12“ palankus lieka 2', (await p.inputValue('details[open] input >> nth=0')) === '2' && !!(await p.$("text=/2–12 %/")), await p.inputValue("details[open] input >> nth=0") + " | " + (await p.textContent("details[open]")));
});
await bandyti('klausimai', async (c, p) => {
  const id = await pavyzdys(p); await p.goto(`${url}#/b/${id}/vedlys/visi/kampai`); await p.click('.ats.n >> text=Nematau'); await p.goto(`${url}#/b/${id}/klausimai`); await p.click('.kl .varnele >> nth=0'); await p.getByLabel('Pardavėjo atsakymas').first().fill('Buvo drėgmė 2023 m.');
  await p.goto(`${url}#/b/${id}/vedlys/visi/kampai`); await p.click('.ats.b'); await p.goto(`${url}#/b/${id}/klausimai`); ok('„Nematau“ pakeitus į „Blogai“ atsakymas lieka', (await p.getByLabel('Pardavėjo atsakymas').first().inputValue()).includes('2023'));
  await p.goto(`${url}#/b/${id}/apziura`); await p.click('text=/Tikrinti likusias|Tęsti/'); await p.goto(`${url}#/b/${id}/vedlys/likusios`); let n = 0; while (await p.$('.vedlys') && n < 40) { const h = await p.textContent('.vedlys h1'); await p.click('.ats.g'); await p.waitForFunction((h) => document.querySelector('.vedlys h1')?.textContent !== h, h); n++; }
  await p.waitForSelector('text=Visos vietos'); const b = await bazeje(p, id); ok('„Tikrinti likusias“ parodo visas', !(await p.$('text=/Tikrinti likusias/')), `${n} vietų, ${Object.keys(b.apziura).length} atsakymai`);
});
await bandyti('ryšys', async (c, p) => {
  // Telefonas nutraukia duomenų bazės ryšį: imituojame uždarydami visus atidarytus ryšius.
  await p.addInitScript(() => { const o = IDBFactory.prototype.open; window.rysiai = []; IDBFactory.prototype.open = function (...a) { const r = o.apply(this, a); r.addEventListener('success', () => window.rysiai.push(r.result)); return r; }; });
  await p.reload(); const id = await pavyzdys(p); await p.evaluate(() => window.rysiai.forEach((d) => d.close())); await p.goto(`${url}#/b/${id}/duomenys`); await p.getByLabel('Kaip pavadinti šį būstą').fill('Po nutrūkimo'); await p.waitForTimeout(400); const b = await bazeje(p, id); ok('nutrūkus ryšiui įrašoma toliau', b.pavadinimas === 'Po nutrūkimo' && !(await p.$('[role=alert]')));
});
await bandyti('greitas režimas', async (c, p) => {
  // Skaičiuojame kiekvieną paspaudimą, įskaitant klaviatūros skaitmenis: nuo pradžios ekrano iki siauriausio atsakymo.
  let n = 0; const t0 = Date.now(), sp = async (l) => { n++; await l.click({ force: true }); }, rasyti = async (l, t) => { await sp(l); for (const z of t) { n++; await p.keyboard.press(z); } };
  await sp(p.locator('main a >> text=Greitas atsakymas')); await rasyti(p.getByLabel('Kaina'), '128'); await rasyti(p.getByLabel('Plotas'), '51'); await sp(p.getByLabel('1960–1992')); await sp(p.getByLabel('Kosmetinis'));
  const r = (await p.textContent('.g-virsus .didelis')).trim(), matosi = await p.evaluate(() => { const q = document.querySelector('.g-virsus').getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight + 1; });
  ok('greitas atsakymas iki 12 paspaudimų ir matosi be slinkimo', n <= 12 && matosi && /\d/.test(r), `${n} paspaudimai, ${Date.now() - t0} ms, ${r}`);
  await p.getByLabel('Tikslūs statybos metai').fill('1978'); await p.click('text=Įrašyti būstą'); await p.waitForSelector('text=Prieš sprendžiant'); const b = await bazeje(p, p.url().match(/b\/([^/]+)/)[1]);
  ok('greitas atsakymas virsta būstu', b.kaina === 128000 && b.plotas === 51 && b.metai === 1978 && b.bukle === 'kosmetinis');
});
ok('naršyklės klaidų nėra', !kl.length, kl.join('; ')); await nr.close(); process.exit(blogai ? 1 : 0);
