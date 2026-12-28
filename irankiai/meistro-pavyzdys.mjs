// Pavyzdinė meistro ataskaita: tikras programos PDF su aiškiai netikrais vardais ir piešiniais vietoj nuotraukų.
// Paleidimas: npm run viena && node irankiai/meistro-pavyzdys.mjs  →  pavyzdziai/meistro-ataskaita.pdf
import { createRequire } from 'node:module';
import { mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/')('playwright');
const saknis = new URL('../', import.meta.url), url = new URL('ar-verta-pirkti.html', saknis).href, pdf = fileURLToPath(new URL('pavyzdziai/meistro-ataskaita.pdf', saknis));

const PIESINYS = 'Čia piešinys vietoj nuotraukos.';
/** id – vieta sąraše (be id: paties meistro radinys), foto – vedlio klausimai, kurių piešinius įkeliame. */
const TRUKUMAI = [
  { id: 'balkonas', vieta: 'Kiemas ir fasadas', svarba: 'Rimtas', foto: ['balkonas'], pastaba: `Plokštės kraštas ištrupėjęs, matyti rūdijanti armatūra. Kol konstruktorius neapžiūrėjo, į balkoną neikite. ${PIESINYS}` },
  { id: 'siules', vieta: 'Kiemas ir fasadas', svarba: 'Taisyti', foto: ['siules'], pastaba: `Siūlė ties miegamuoju atvira apie 1 m, mastika ištrupėjusi. Klauskite namo administratoriaus, kada siūlės taisytos. ${PIESINYS}` },
  { id: 'po_plautuve', vieta: 'Virtuvė', svarba: 'Taisyti', foto: ['po_plautuve'], pastaba: `Laša sifono jungtis, spintelės dugnas išbrinkęs. Pakeiskite sandarinimo žiedą ir po savaitės patikrinkite dar kartą. ${PIESINYS}` },
  { id: 'kampai', vieta: 'Kambariai', svarba: 'Taisyti', foto: ['kampai'], pastaba: `Miegamojo šiaurinis kampas, tamsi dėmė nuo lubų apie 40 cm žemyn. Pirmiausia sutvarkyti siūlę lauke, tik tada valyti ir dažyti. ${PIESINYS}` },
  { id: 'siules_viduje', vieta: 'Kambariai', svarba: 'Taisyti', foto: ['siules_viduje'], pastaba: `Miegamajame sausa gelsva dėmė palei lubas, toje pačioje vietoje kaip atvira siūlė lauke. Po stipraus lietaus patikrinkite, ar nedrėksta. ${PIESINYS}` },
  { pav: 'Įtrūkęs tinkas ant svetainės sienos', svarba: 'Žinoti', foto: ['siena_isgriauta'], pastaba: `Plaukinis plyšys tinke, apie 60 cm. Pasižymėkite galus pieštuku ir po pusmečio pažiūrėkite, ar nepailgėjo. ${PIESINYS}` },
];
const NEMATYTI = { 'Rūsys ir palėpė': ['rusys', 'rusio_vamzdziai'] }, NETIKRINTA = ['liftas'];
const ISVADA = 'PAVYZDYS: išgalvotas butas, tikros apžiūros nebuvo. Svarbiausia yra balkonas: prieš pasirašydami sutartį pakvieskite konstruktorių ir paprašykite namo administratoriaus balkono būklės akto. Siūlė lauke ir dėmės miegamajame greičiausiai susijusios, todėl pradėkite nuo siūlės. Į rūsį nepatekau, jį verta pamatyti atskirai.';

/** Piešinys 360×200 telpa SVG viduryje, o laukai aplink jį ataskaitoje nereikalingi. */
const piesinioRemas = (e) => { const r = e.getBoundingClientRect(), k = Math.min(r.width / 360, r.height / 200), width = 360 * k, height = 200 * k; return { x: r.x + (r.width - width) / 2, y: r.y + (r.height - height) / 2, width, height }; };

const nr = await chromium.launch(), c = await nr.newContext({ viewport: { width: 820, height: 1100 }, deviceScaleFactor: 2, locale: 'lt-LT', timezoneId: 'Europe/Vilnius', acceptDownloads: true }), p = await c.newPage(), klaidos = [];
p.setDefaultTimeout(8000); p.on('pageerror', (e) => klaidos.push(e.message));
try {
  // Piešiniai iš pirkėjo vedlio (meistras vedlio neturi): programos pavyzdinis blokinis butas atskiroje naršyklės atmintyje.
  const v = await (await nr.newContext({ viewport: { width: 820, height: 1100 }, deviceScaleFactor: 2 })).newPage(), foto = {};
  v.setDefaultTimeout(8000); await v.goto(url); await v.click('text=Pažiūrėti pavyzdį'); await v.waitForSelector('.didelis');
  const id = v.url().match(/b\/([^/]+)/)[1];
  for (const k of new Set(TRUKUMAI.flatMap((t) => t.foto))) {
    await v.goto(`${url}#/b/${id}/vedlys/visi/${k}`); await v.waitForFunction((h) => location.hash.endsWith(`/${h}`), k);
    const s = v.locator('.piesinys svg'); await s.waitFor(); await v.waitForTimeout(150);
    foto[k] = { name: `${k}.png`, mimeType: 'image/png', buffer: await v.screenshot({ clip: await s.evaluate(piesinioRemas), animations: 'disabled' }) };
  }

  await p.goto(`${url}#/meistras`);
  await p.getByLabel('Jūsų vardas arba įmonė').fill('Vardas Pavardė (pavyzdys)');
  await p.getByLabel('Telefonas arba el. paštas').fill('jūsų telefonas, jūsų el. paštas');
  await p.getByLabel('Kvalifikacija').fill('jūsų kvalifikacija');
  await p.getByLabel('Butas', { exact: true }).check(); await p.getByLabel('Blokinis', { exact: true }).check();
  await p.getByLabel('Adresas').fill('Pavyzdžio g. 1'); await p.getByLabel('Klientas').fill('Klientas (pavyzdys)');
  await p.click('text=Pradėti apžiūrą'); await p.waitForSelector('.m-apziura');

  const pildyti = async (r, t) => {
    await r.getByRole('button', { name: t.svarba, exact: true }).click();
    await r.getByLabel('Pastaba').fill(t.pastaba);
    for (const [i, k] of t.foto.entries()) { await r.getByLabel('Pridėti iš galerijos').setInputFiles(foto[k]); await r.locator('.nuotraukos img').nth(i).waitFor(); }
  };
  const eilute = (k) => p.locator('.m-eil').filter({ has: p.locator(`#k-${k}`) });
  const vietos = await p.locator('.m-vieta h2 button > span:first-child').allTextContents();
  for (const v of vietos) {
    const m = p.locator('.m-vieta h2 button').filter({ hasText: v }); if (await m.getAttribute('aria-expanded') !== 'true') await m.click();
    for (const t of TRUKUMAI.filter((x) => x.vieta === v)) { await eilute(t.id).locator('.ats.b').click(); await pildyti(eilute(t.id).locator('.m-rad'), t); }
    for (const k of NEMATYTI[v] ?? []) await eilute(k).locator('.ats.n').click();
    for (const e of await p.locator('.m-eil').all()) { const k = (await e.locator('p[id^="k-"]').getAttribute('id')).slice(2); if (!NETIKRINTA.includes(k) && !await e.locator('.ats[aria-pressed="true"]').count()) await e.locator('.ats.g').click(); }
  }
  for (const t of TRUKUMAI.filter((x) => !x.id)) { await p.click('text=Pridėti savo radinį'); const r = p.locator('.m-rad').last(); await r.getByLabel('Kas negerai').fill(t.pav); await pildyti(r, t); }

  await p.click('.m-baigti'); await p.getByLabel('Jūsų išvada').fill(ISVADA);
  const t = await p.textContent('.popierius'); for (const x of TRUKUMAI) if (!t.includes(x.pastaba)) throw new Error(`Ataskaitoje nėra: ${x.pav ?? x.id}`);
  mkdirSync(new URL('pavyzdziai/', saknis), { recursive: true });
  const [f] = await Promise.all([p.waitForEvent('download'), p.click('text=Atsisiųsti PDF')]); await f.saveAs(pdf);
  if (klaidos.length) throw new Error(klaidos.join('\n'));
  console.log(`${pdf}: ${Math.round(statSync(pdf).size / 1024)} KB`);
} finally { await nr.close(); }
