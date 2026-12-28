// Kontroliniai būstai naršyklės patikroms (išgalvoti).
export const seti = (p) => p.evaluate(async () => {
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

/** Užpildo poros režimą: n = 1 tik pirmas, 2 abu. */
export const pora = async (p, n) => {
  const V = ['Būtina', 'Svarbu', 'Nesvarbu'], A = [[0, 1, 1, 2, 0, 1, 2, 0, 0, 1, 1, 2], [2, 1, 1, 0, 0, 1, 2, 1, 0, 1, 0, 2]];
  await p.waitForSelector('text=/Renkatės dviese?|Dabar eilė/ >> nth=0'); await p.waitForFunction(() => location.hash === '#/dviese' && document.querySelector('.siaura'));
  const nauja = await p.getByLabel('Pirmo vardas').isVisible();
  if (nauja) { await p.getByLabel('Pirmo vardas').fill('Rasa'); await p.getByLabel('Antro vardas').fill('Jonas'); }
  for (let i = nauja ? 0 : 1; i < n; i++) {
    await p.click(`text=Pradėti: ${['Rasa', 'Jonas'][i]}`);
    const k = p.locator('.krit'); for (let j = 0; j < 12; j++) await k.nth(j).getByLabel(V[A[i][j]], { exact: true }).check();
    await p.getByLabel('Daugiausia, kiek').fill(['25000', '40000'][i]); await p.click('text=Baigiau');
  }
};

/** Meistro kelias: 1 – pildoma apžiūra, 2 – ataskaita klientui. */
const meistro = async (p, kiek) => {
  await p.getByLabel('Namas', { exact: true }).check(); await p.getByLabel('Adresas').fill('Bandymų k., Kauno r.'); await p.getByLabel('Jūsų vardas').fill('Bandomasis meistras'); await p.click('text=Pradėti apžiūrą'); await p.locator('.m-eil .ats.b').first().click(); await p.getByLabel('Pastaba').fill('Plyšys apie 3 mm');
  if (kiek > 1) { await p.click('.m-baigti'); await p.getByLabel('Jūsų išvada').fill('Pirmiausia sutvarkyti plyšį.'); }
};

export const EKRANAI = {
  meistras: ['#/meistras', false], meistras1: ['#/meistras', false, (p) => meistro(p, 1)], meistras2: ['#/meistras', false, (p) => meistro(p, 2)],
  kitam: ['#/b/ID/kitam', true, async (p) => { await p.fill('textarea', '1 gerai, 2 blogai dėmė kampe, 3 nemačiau'); }], vedlysK: ['#/b/ID/vedlys/visi/langai', true, async (p) => p.click('.kambarys'), 'langas'], vedlysM: ['#/b/ID/vedlys/visi/langai', true, async (p) => { await p.locator('.savininkas >> text=Taip').click(); await p.getByLabel('Kelintais metais').fill('2012'); }, 'langas'],
  prielaidos: ['#/b/ID/kaina', true, async (p) => p.click('text=Kiek čia mūsų prielaidų')], saltiniai: ['#/b/ID/apziura', true, async (p) => { await p.click('text=Ką jau keitė savininkas'); await p.click('text=Iš kur šie patarimai'); }],
  tuscia: ['#/', false], bustai: ['#/'], naujas: ['#/naujas', false, async (p) => p.fill('textarea', 'Skubiai parduodamas 2 kambarių butas Kaune, Eiguliuose. 51,3 m², 3/5 a., blokinis namas, statytas 1978 m. Šildymas: centrinis. Energinė klasė E. Reikalingas kosmetinis remontas. Kaina 89 000 €, derinama.')],
  duomenys: ['#/b/ID/duomenys'], kaina: ['#/b/ID/kaina'], paaiskinimas: ['#/b/ID/kaina', true, async (p) => p.click('.didelis'), 'langas'], greitai1: ['#/greitai', false, async (p) => { await p.getByLabel('Kaina').fill('89'); await p.getByLabel('Plotas').fill('51'); }, 'langas'], paaiskinimas2: ['#/b/ID/kaina', true, async (p) => p.click('text=Šildymas per 10 metų'), 'langas'],
  greitai: ['#/greitai', false, async (p) => { await p.getByLabel('Kaina').fill('89'); await p.getByLabel('Plotas').fill('51'); await p.getByLabel('1960–1992').check(); await p.getByLabel('Kosmetinis').check(); }],
  paskola: ['#/b/ID/paskola'], ikainiai: ['#/ikainiai/langai'], apziura: ['#/b/ID/apziura'], vedlys: ['#/b/ID/vedlys/visi/langai', true, null, 'langas'], klausimai: ['#/b/ID/klausimai'], derybos: ['#/b/ID/derybos'], repeticija: ['#/b/ID/repeticija'], repeticija2: ['#/b/ID/repeticija', true, async (p) => p.click('.ats-p >> nth=0')], repeticija3: ['#/b/ID/repeticija', true, async (p) => { for (let i = 0; i < 6; i++) { await p.click('.ats-p >> nth=0'); await p.click('.greta .pagr'); } }], po: ['#/b/ID/po', true, async (p) => { await p.fill('#sand', '2026-12-21'); await p.getByLabel('Užrašyti skaitiklių rodmenis').check(); }], dviese: ['#/dviese'], dviese2: ['#/dviese', true, async (p) => { await p.click('text=Pradėti: Pirmas'); }, 'langas'], dviese3: ['#/dviese', true, (p) => pora(p, 1)], dviese4: ['#/dviese', true, (p) => pora(p, 2)], nuoma: ['#/b/ID/nuoma'], ataskaita: ['#/b/ID/ataskaita'], daugiau: ['#/b/ID/daugiau'], palyginti: ['#/palyginti'], kopija: ['#/kopija'],
};
