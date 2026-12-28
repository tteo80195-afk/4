// Rastų klaidų pakartojimai tikroje naršyklėje. Paleidimas: npx vite build && [NARSYKLE=firefox|webkit] node irankiai/klaidos.mjs
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { pora } from './bendra.mjs';
const pw = createRequire('/')('playwright'), kuri = process.env.NARSYKLE ?? 'chromium';
let blogai = 0; const ok = (p, s, d = '') => { if (!s) blogai++; console.log(`${s ? 'gerai ' : 'BLOGAI'} ${p}${d !== '' ? ` (${String(d).replace(/\s+/g, ' ')})` : ''}`); };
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
  await p.click('text=Turiu skelbimo tekstą'); await p.click('text=/ranka/i'); await p.waitForSelector('text=Būsto duomenys');
  const id = p.url().match(/b\/([^/]+)/)[1]; await p.goto(`${url}#/b/${id}/kaina`); ok('be kainos ir ploto rodo, ko trūksta', !!(await p.waitForSelector('text=Dar trūksta duomenų')));
  await p.click('text=Įrašyti duomenis'); await p.getByLabel('Kaina', { exact: true }).fill('89.000'); await p.getByLabel('Plotas', { exact: true }).pressSequentially('51,3'); ok('įrašius plotą forma lieka', !!(await p.$('text=Būsto duomenys')));
  await p.waitForTimeout(300); const b = await bazeje(p, id); ok('„89.000“ ir „51,3“ perskaityti teisingai', b.kaina === 89000 && b.plotas === 51.3, `${b.kaina} ${b.plotas}`);
  await p.click('text=Tikros sumos iš'); const s = p.getByLabel('Šildymas per metus pagal sąskaitas'); await s.fill('6'); await s.fill(''); ok('ištrynus skaičių skyrius neužsidaro', await s.isVisible());
});
await bandyti('derybos', async (c, p) => {
  const id = await pavyzdys(p); await p.goto(`${url}#/b/${id}/vedlys/visi/langai`); await p.click('.ats.b'); await p.click('text=Keisti viską'); await p.goto(`${url}#/b/${id}/derybos`);
  const s = p.getByLabel('Kokią sumą rašyti'); await s.fill('86500'); await s.press('End'); for (let i = 0; i < 8; i++) await s.press('Backspace'); await s.pressSequentially('80000');
  await p.waitForTimeout(150);  const t = await p.textContent('.tekstas-ziniutei'); ok('sumą galima ištrinti ir įrašyti kitą', /siūlome 80\s000\s€/.test(t), t.match(/siūlome[^.]*/)?.[0]);
  await p.goto(`${url}#/b/${id}/vedlys/visi/langai`); await p.click('text=Smulku'); await p.goto(`${url}#/b/${id}/derybos`); ok('langai „Smulku“: be sumos, be kainos', /Suma bus po apžiūros|Sumos dar nėra/.test(await p.textContent('.rezultatas')) && !!(await p.$('text=be kainos')));
  await p.goto(`${url}#/b/${id}/vedlys/visi/balkonas`); await p.click('.ats.b'); await p.goto(`${url}#/b/${id}/kaina`); ok('po suma parašyta, ko joje nėra', (await p.textContent('.rezultatas')).includes('Šioje sumoje nėra: trupantis balkonas')); await p.goto(`${url}#/b/${id}/ataskaita`); await p.waitForSelector('.popierius'); const a = await p.textContent('.popierius'); ok('pavojingas radinys: ataskaitoje „Kainos dar nesiūlykite“', a.includes('Kainos dar nesiūlykite') && !a.includes('Prašoma kaina be rastų'));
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
  await sp(p.locator('main a.didysis')); await rasyti(p.getByLabel('Kaina'), '128'); await rasyti(p.getByLabel('Plotas'), '51'); await sp(p.getByLabel('1960–1992')); await sp(p.getByLabel('Kosmetinis'));
  const r = (await p.textContent('.g-virsus .didelis')).trim(), matosi = await p.evaluate(() => { const q = document.querySelector('.g-virsus').getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight + 1; });
  ok('greitas atsakymas iki 12 paspaudimų ir matosi be slinkimo', n <= 12 && matosi && /\d/.test(r), `${n} paspaudimai, ${Date.now() - t0} ms, ${r}`);
  await p.getByLabel('Tikslūs statybos metai').fill('1978'); await p.click('text=Įrašyti būstą'); await p.waitForSelector('text=Prieš sprendžiant'); const b = await bazeje(p, p.url().match(/b\/([^/]+)/)[1]);
  ok('greitas atsakymas virsta būstu', b.kaina === 128000 && b.plotas === 51 && b.metai === 1978 && b.bukle === 'kosmetinis');
});
await bandyti('visa kaina eurais', async (c, p) => {
  await p.click('main a.didysis'); await p.getByLabel('Kaina').pressSequentially('45000'); await p.getByLabel('Plotas').fill('43'); ok('greitame „45000“ lieka 45 000, o ne 4 500', (await p.textContent('.g-virsus')).replace(/\s/g, ' ').includes('45 000 €'));
});
await bandyti('kitas žmogus apžiūri', async (c, p) => {
  const id = await pavyzdys(p); await p.goto(`${url}#/b/${id}/kitam`); await p.fill('#atsakymas', '1 gerai, 2 blogai dėmė kampe, 3 nemačiau'); await p.click('text=Įrašyti į apžiūrą'); await p.waitForSelector('text=Rasti trūkumai'); await p.waitForTimeout(300);
  const a = Object.values((await bazeje(p, id)).apziura); ok('atsakymas iš žinutės virsta apžiūra', a.map((x) => x.atsakymas).join() === 'gerai,blogai,nematau' && a[1].pastaba === 'dėmė kampe');
});
await bandyti('inspektorius', async (c, p) => {
  await p.click('text=Apžiūriu būstus klientams'); await p.getByLabel('Adresas').fill('Bandymų g. 1'); await p.getByLabel('Klientas').fill('Bandomasis klientas'); await p.getByLabel('Jūsų vardas').pressSequentially('Bandomasis meistras'); await p.click('text=Pradėti apžiūrą');
  await p.locator('.m-eil .ats.b').first().click(); await p.getByLabel('Pastaba').fill('Plyšys virš lango'); await p.click('.m-baigti'); await p.getByLabel('Jūsų išvada').fill('Reikia sutvarkyti plyšį.');
  const t = await p.textContent('.popierius'); ok('ataskaitoje klientas, radinys, išvada ir meistro vardas', ['Bandomasis klientas', 'Plyšys virš lango', 'Reikia sutvarkyti plyšį', 'Bandomasis meistras'].every((x) => t.includes(x)));
  const [f] = await Promise.all([p.waitForEvent('download'), p.click('text=Atsisiųsti PDF')]); ok('kliento PDF', /\.pdf$/.test(f.suggestedFilename()), f.suggestedFilename()); await p.goto(url + '#/'); ok('kliento būstas nepatenka tarp pirkėjo būstų', !!(await p.waitForSelector('main a.didysis')));
});
await bandyti('neaiški apimtis', async (c, p) => {
  const id = await pavyzdys(p); for (const v of ['plyteles', 'skydelis']) { await p.goto(`${url}#/b/${id}/vedlys/visi/${v}`); await p.click('.ats.b'); await p.waitForTimeout(150); }
  await p.goto(`${url}#/b/${id}/derybos`); await p.waitForSelector('.tikslinti'); const t = await p.textContent('.tekstas-ziniutei');
  ok('neatsakyta: žinutėje tik klausimai, be eurų', !/€|\biki\b/.test(t) && t.includes('pasitikslinti'), t.slice(0, 60));
  await p.click('.tikslinti >> nth=0 >> text=Keisti viską'); await p.click('.tikslinti >> nth=0 >> text=Keisti viską'); const s = await p.getByLabel('Kokią sumą rašyti').getAttribute('placeholder').then((x) => x.replace('pvz., ', '')), z = await p.textContent('.tekstas-ziniutei');
  ok('abu „Keisti viską“: suma ir žinutė sutampa', z.replace(/\s/g, ' ').includes(`siūlome ${s.replace(/\s/g, ' ')} €`) && !(await p.$(".tikslinti")), `${s} | ${z.match(/siūlome[^.]*/)}`);
});
await bandyti('repeticija', async (c, p) => {
  const id = await pavyzdys(p); await p.goto(`${url}#/b/${id}/repeticija`); for (let i = 0; i < 6; i++) { await p.waitForSelector(`text=${i + 1} iš 6`); await p.click('.ats-p >> nth=0'); await p.click('.greta .pagr'); }
  ok('repeticija nueina iki galo', !!(await p.waitForSelector('text=Repeticija baigta')) && (await p.textContent('.tekstas-ziniutei')).split('„').length === 7);
});
await bandyti('po pirkimo', async (c, p) => {
  const id = await pavyzdys(p); await p.goto(`${url}#/b/${id}/po`); ok('be datos kalendorius neaktyvus', await p.isDisabled('text=Atsisiųsti datas'));
  await p.fill('#sand', '2027-01-31'); await p.getByLabel('Apdrausti būstą').check(); await p.getByLabel('Elektra, kWh').fill('012345'); await p.waitForTimeout(400); const b = await bazeje(p, id);
  ok('data, varnelė ir rodmenys išlieka', b.po.data === '2027-01-31' && b.po.atlikta.draudimas && b.po.rodmenys.elektra === '012345', await p.textContent('.rezultatas .didelis')); ok('deklaravimas per mėnesį nuo sausio 31 d.', (await p.textContent('main')).includes('vasario 28'));
  const [f] = await Promise.all([p.waitForEvent('download'), p.click('text=Atsisiųsti datas')]); ok('kalendoriaus failas', f.suggestedFilename() === 'po-pirkimo.ics');
});
await bandyti('dviese', async (c, p) => {
  await p.goto(`${url}#/dviese`); await pora(p, 1); await p.waitForSelector('text=Dabar eilė: Jonas'); const t = await p.textContent('main'); ok('pirmojo atsakymų antras nemato', !/25\s?000|būtina/.test(t));
  await p.click('text=Išsiųsti savo kodą kitam'); const kodas = await p.textContent('.tekstas-ziniutei'); await p.waitForTimeout(300); await p.reload(); await p.waitForSelector('text=Dabar eilė: Jonas'); await p.getByLabel('Gautas kodas').fill('BUSTAS-111'); await p.click('text=Įkelti kodą'); ok('blogas kodas atmetamas', !!(await p.waitForSelector('text=Kodas neteisingas')));
  await p.getByLabel('Gautas kodas').fill(kodas); await p.click('text=Įkelti kodą'); ok('savas kodas: pirma perklausia', !!(await p.waitForSelector('text=toks pat kaip jūsų'))); await p.click('text=Įkelti kodą'); ok('tie patys atsakymai: viskas sutampa', !!(await p.waitForSelector('text=Viskas sutampa'))); await p.click('text=Išsiųsti savo kodą kitam'); ok('gavęs kodą vis tiek gali išsiųsti savo', (await p.textContent('.tekstas-ziniutei')) === kodas);
});
await bandyti('kitas skelbimas', async (c, p) => {
  await p.goto(`${url}#/naujas`); await p.fill('#skelbimas', 'Parduodamas butas Kaune, 45 m², 60 000 €'); await p.getByLabel(/Kaina/).uncheck(); await p.fill('#skelbimas', 'Parduodamas butas Vilniuje, 60 m², 150 000 €');
  ok('nuimta varnelė nelieka kitam skelbimui', await p.getByLabel(/Kaina/).isChecked());
});
// Kainos pagal datą: dujinis namas per Naujuosius ir po metų.
if (kuri === 'chromium') await bandyti('kainos pagal datą', async (c, p) => {
  const id = await pavyzdys(p); await p.goto(`${url}#/b/${id}/duomenys`); await p.getByLabel('Dujos', { exact: true }).first().check(); await p.waitForTimeout(300); const r = [];
  for (const d of ['2026-12-30', '2027-01-02', '2027-09-01']) { await p.clock.setFixedTime(new Date(`${d}T12:00:00`)); await p.goto(`${url}#/b/${id}/kaina`); await p.reload(); await p.waitForSelector('.didelis'); r.push((await p.textContent('main')).replace(/\s/g, ' ')); }
  ok('gruodį perspėja apie sausio kainą, sausį nebe', /Nuo 2027-01-01 keičiasi dujų kaina/.test(r[0]) && !/keičiasi dujų kaina/.test(r[1])); ok('rugsėjį sako, kad kaina pasenusi', /pasitikslinkite/i.test(r[2]) && !/pasitikslinkite/i.test(r[1]));
});
await bandyti('vedlio „Atgal“', async (c, p) => {
  const id = await pavyzdys(p), eik = (h) => p.evaluate((h) => { location.hash = h; }, h), kl1 = () => p.textContent('.vedlys h1'), atgal = p.locator('.vedlys button.nuoroda', { hasText: 'Atgal' });
  const spausk = async () => { const q = await kl1(); await p.click('.ats.g'); await p.waitForFunction((x) => document.querySelector('.vedlys h1')?.textContent !== x, q); };
  await eik(`#/b/${id}/vedlys/butini`); await p.waitForSelector('.vedlys'); const pirmas = await kl1();
  for (let i = 0; i < 3; i++) await spausk(); for (let i = 0; i < 3; i++) { const q = await kl1(); await atgal.click(); await p.waitForFunction((x) => document.querySelector('.vedlys h1')?.textContent !== x, q); } ok('„Atgal“ tris kartus grąžina į pirmą klausimą', (await kl1()) === pirmas);
  for (let i = 0; i < 40 && await p.$('.vedlys'); i++) await spausk(); await p.waitForSelector('text=Rimtų trūkumų nematėte'); await eik(`#/b/${id}/vedlys/visi`); await p.waitForSelector('.vedlys'); await eik(`#/b/${id}/apziura`); await p.waitForSelector('text=Rimtų trūkumų nematėte');
  await eik(`#/b/${id}/vedlys/butini`); await p.waitForSelector('.vedlys'); ok('baigus ir atidarius iš naujo pirmame klausime „Atgal“ nėra', (await kl1()) === pirmas && !(await atgal.isVisible()), await kl1());
});
ok('naršyklės klaidų nėra', !kl.length, kl.join('; ')); await nr.close(); process.exit(blogai ? 1 : 0);
