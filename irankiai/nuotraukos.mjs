// Nufotografuoja ekranus 390x844 ir 1440x900. Paleidimas: node irankiai/nuotraukos.mjs <aplankas> [ekranas ...]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';
const { chromium } = createRequire('/')('playwright');
const [ap = 'nuotraukos-tmp', ...tik] = process.argv.slice(2);
mkdirSync(ap, { recursive: true });
const srv = await preview({ preview: { port: 0 }, logLevel: 'error' });
const url = srv.resolvedUrls.local[0];
const b = await chromium.launch();
const klaidos = [];
const EKRANAI = {
  tuscia: ['#/', false], bustai: ['#/'], naujas: ['#/naujas', false, async (p) => p.fill('textarea', 'Skubiai parduodamas 2 kambarių butas Kaune, Eiguliuose. 51,3 m², 3/5 a., blokinis namas, statytas 1978 m. Šildymas: centrinis. Energinė klasė E. Reikalingas kosmetinis remontas. Kaina 89 000 €, derinama.')],
  duomenys: ['#/b/ID/duomenys'], kaina: ['#/b/ID/kaina'], paaiskinimas: ['#/b/ID/kaina', true, async (p) => p.click('.didelis'), 'langas'], paaiskinimas2: ['#/b/ID/kaina', true, async (p) => p.click('text=Šildymas per 10 metų'), 'langas'],
  paskola: ['#/b/ID/paskola'], ikainiai: ['#/ikainiai/langai'], apziura: ['#/b/ID/apziura'], vedlys: ['#/b/ID/vedlys/visi/langai', true, null, 'langas'], klausimai: ['#/b/ID/klausimai'], derybos: ['#/b/ID/derybos'], nuoma: ['#/b/ID/nuoma'], ataskaita: ['#/b/ID/ataskaita'], daugiau: ['#/b/ID/daugiau'], palyginti: ['#/palyginti'], kopija: ['#/kopija'],
};
await Promise.all([[390, 844, 'tel'], [1440, 900, 'pc']].map(async ([width, height, v]) => {
  for (const pilnas of [false, true]) {
    const sar = Object.entries(EKRANAI).filter(([k, e]) => (!tik.length || tik.includes(k)) && (e[1] !== false) === pilnas);
    if (!sar.length) continue;
    const c = await b.newContext({ viewport: { width, height }, isMobile: v === 'tel', hasTouch: v === 'tel', serviceWorkers: 'block', deviceScaleFactor: 1 });
    const p = await c.newPage();
    p.on('pageerror', (e) => klaidos.push(`${v} ${p.url()}: ${e.message}`));
    p.on('console', (m) => m.type() === 'error' && klaidos.push(`${v} ${p.url()}: ${m.text()}`));
    await p.goto(url); await p.waitForSelector('main');
    let id = 'x';
    if (pilnas) id = await p.evaluate(async () => {
      // Kontroliniai duomenys rašomi tiesiai į IndexedDB, kaip juos išsaugotų programa.
      const db = await new Promise((g) => { const r = indexedDB.open('ar-verta-pirkti', 1); r.onsuccess = () => g(r.result); });
      const t = db.transaction(['bustai', 'kita'], 'readwrite');
      const d = { sukurta: 3, pakeista: 3, tipas: 'butas', kambariai: 2, aukstas: 3, aukstu: 5, elementai: {}, skelbimas: '', apziura: {}, klausimai: {}, panasus: [], nuoma: null };
      const B = (s, a) => ({ atsakymas: a, ...s });
      t.objectStore('bustai').put({ ...d, id: 'a1', pavadinimas: 'Blokinis Eiguliuose', kaina: 89000, plotas: 51.3, metai: 1978, sienos: 'blokinis', sildymas: 'centrinis', klase: 'E', bukle: 'kosmetinis', vieta: 'Kaunas, Eiguliai', renovuotas: 'ne',
        apziura: { siules: B({ pastaba: 'Virš lango tamsi dėmė' }, 'blogai'), skydelis: B({}, 'blogai'), plyteles: B({}, 'blogai'), langai: B({}, 'gerai'), kampai: B({}, 'gerai'), trauka: B({}, 'gerai'), karstas_vanduo: B({}, 'gerai'), laiptines_lubos: B({}, 'gerai'), balkonas: B({}, 'gerai'), nuolydis: B({}, 'gerai'), rusys: B({}, 'nematau') } });
      t.objectStore('bustai').put({ ...d, id: 'a2', sukurta: 2, pavadinimas: 'Naujas Šilainiuose', kaina: 128000, plotas: 48, metai: 2023, aukstas: 2, aukstu: 6, sienos: 'monolitinis', sildymas: 'centrinis', klase: 'A++', bukle: 'daline', vieta: 'Kaunas' });
      t.objectStore('bustai').put({ ...d, id: 'a3', sukurta: 1, tipas: 'namas', pavadinimas: 'Medinis Panemunėje', kaina: 95000, plotas: 82, metai: 1938, aukstas: null, aukstu: 1, sienos: 'medinis', sildymas: 'kietas', klase: 'nezinoma', bukle: 'kapitalinis', vieta: 'Kaunas' });
      t.objectStore('kita').put({ pajamos: 2300, kitosImokos: 80, asmenys: 2 }, 'finansai');
      await new Promise((g) => { t.oncomplete = g; });
      return 'a1';
    });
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
