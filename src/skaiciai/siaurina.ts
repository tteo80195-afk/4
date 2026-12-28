import type { Bustas, Elementas, Finansai, Ikainiai, Radinys } from '../tipai';
import { apziurosPoveikis, rizika } from '../apziura/rizika';
import { elementaiPagalTipa, elementoPav, truksta } from './kaina';
import { suvestine } from './viskas';

export interface Pokytis { bustas?: Partial<Bustas>; finansai?: Partial<Finansai>; radinys?: { id: string; p: Partial<Radinys> } }
export interface Atsakymas { pav: string; pokytis: Pokytis; /** Kiek eurų siauresnis taptų 10 metų ruožas (neigiamas: platesnis) */ siaurina: number }
export interface Siaurinimas {
  id: string; klausimas: string;
  /** Kur tai sužinoti */
  kur: string;
  atsakymai: Atsakymas[];
  /** Jei atsakymas yra skaičius */
  laukas?: { pav: string; vnt: string; pvz: string; nulis?: boolean; i: (n: number) => Pokytis };
  /** Kiek siaurėja mažiausiai ir daugiausiai */
  nuo: number; iki: number;
}

export function pritaikyti(b: Bustas, f: Finansai, p: Pokytis): { b: Bustas; f: Finansai } {
  const nb = { ...b, ...p.bustas };
  if (p.radinys) nb.apziura = { ...b.apziura, [p.radinys.id]: { ...b.apziura[p.radinys.id], ...p.radinys.p } };
  return { b: nb, f: { ...f, ...p.finansai } };
}

const KAS: Record<Elementas, [string, string]> = {
  langai: ['Ar langai keisti?', 'Metai dažnai įspausti ant metalinio rėmelio tarp stiklų.'],
  elektra: ['Ar pakeista visa elektros instaliacija?', 'Paklauskite pardavėjo ir pažiūrėkite į skydelį.'],
  vamzdynai: ['Ar pakeisti vandens ir nuotekų vamzdžiai?', 'Paklauskite pardavėjo ir pažiūrėkite po plautuve bei už klozeto.'],
  vonia: ['Ar vonios kambarys įrengtas iš naujo?', 'Pabelskite į plyteles ir paklauskite, kada daryta hidroizoliacija.'],
  stogas: ['Ar stogo danga keista?', 'Paklauskite, kelintais metais, ir paprašykite sąskaitos.'],
  katilas: ['Ar šildymo įrenginys naujas?', 'Metai yra lentelėje ant įrenginio.'],
  fasadas: ['Ar sienos apšiltintos?', 'Paklauskite pardavėjo.'],
  nuotekos: ['Ar valymo įrenginys tvarkingas?', 'Paprašykite priežiūros sutarties ir kvitų.'],
  vanduo: ['Ar gręžinys tvarkingas?', 'Paprašykite vandens tyrimo ir gręžinio paso.'],
};

/** Klausimai, kurių atsakymas labiausiai sumažintų 10 metų ruožą. Kiekvieną atsakymą tikrai suskaičiuojame, o ne spėjame. */
export function siaurinimai(b: Bustas, f: Finansai, ik: Ikainiai, siemet = new Date().getFullYear()): Siaurinimas[] {
  if (truksta(b).length) return [];
  const dabar = suvestine(b, f, ik, siemet), plotis = (s: typeof dabar) => s.tk.laikotarpis[10].viso.iki - s.tk.laikotarpis[10].viso.nuo, w0 = plotis(dabar);
  const kiek = (p: Pokytis) => { const x = pritaikyti(b, f, p); return w0 - plotis(suvestine(x.b, x.f, ik, siemet)); };
  const r: Siaurinimas[] = [];
  const rinktis = (id: string, klausimas: string, kur: string, a: [string, Pokytis][]) => {
    const atsakymai = a.map(([pav, pokytis]) => ({ pav, pokytis, siaurina: kiek(pokytis) }));
    r.push({ id, klausimas, kur, atsakymai, nuo: Math.min(...atsakymai.map((x) => x.siaurina)), iki: Math.max(...atsakymai.map((x) => x.siaurina)) });
  };
  /** Skaičiaus iš anksto nežinome, todėl bandome kelis iš mūsų ruožo. */
  const skaicius = (id: string, klausimas: string, kur: string, bandyti: number[], laukas: NonNullable<Siaurinimas['laukas']>) => {
    const v = bandyti.map((n) => kiek(laukas.i(n))); r.push({ id, klausimas, kur, atsakymai: [], laukas, nuo: Math.min(...v), iki: Math.max(...v) });
  };
  const eil = (id: string) => [...dabar.tk.remontas.eilutes, ...(dabar.tk.sklypas?.eilutes ?? [])].find((e) => e.id === id);

  if (b.bukle === 'nezinoma') rinktis('bukle', 'Kokia būsto būklė?', 'Pažiūrėkite nuotraukas skelbime arba nuvažiuokite.', [['Naujai įrengtas', 'naujas'], ['Galima gyventi', 'tvarkingas'], ['Reikia kosmetinio remonto', 'kosmetinis'], ['Reikia vidutinio remonto', 'vidutinis'], ['Reikia kapitalinio remonto', 'kapitalinis']].map(([p, bukle]) => [p, { bustas: { bukle: bukle as Bustas['bukle'] } }]));
  else {
    const e = eil('bukle')!;
    if (!b.remontoSamata && e.iki - e.nuo > 0) skaicius('remontas', b.bukle === 'daline' ? 'Kiek meistras prašytų už buto įrengimą?' : 'Kiek meistras prašytų už bendrą remontą?', 'Nusiųskite meistrui PDF su nuotraukomis ir paprašykite sąmatos.', [e.nuo, (e.nuo + e.iki) / 2, e.iki], { pav: 'Meistro sąmata', vnt: '€', pvz: '12 000', i: (n) => ({ bustas: { remontoSamata: n } }) });
  }
  const ap = apziurosPoveikis(b, ik), blogi = rizika(b).blogi;
  for (const el of elementaiPagalTipa(b.tipas)) {
    const e = eil(el); if (!e) continue;
    if ((el === 'vanduo' && b.vanduo === 'nezinoma') || (el === 'nuotekos' && b.nuoteku === 'nezinoma')) if (!ap.elementai[el]) continue; // apie tai klausiame žemiau
    const p = blogi.find((x) => x.elementas === el && !b.apziura[x.id]?.samata);
    if ((ap.elementai[el] === 'sena' || ap.elementai[el] === 'gali') && p) skaicius(`samata_${el}`, `Kiek kainuotų sutvarkyti: ${elementoPav(el).toLowerCase()}?`, 'Trūkumą jau radote. Paprašykite meistro sąmatos.', [e.nuo, (e.nuo + e.iki) / 2, e.iki], { pav: 'Meistro sąmata', vnt: '€', pvz: '2 000', i: (n) => ({ radinys: { id: p.id, p: { samata: n } } }) });
    else if ((b.elementai[el] ?? 'nezinoma') === 'nezinoma' && !ap.elementai[el]) rinktis(el, KAS[el][0], KAS[el][1], [['Taip', { bustas: { elementai: { ...b.elementai, [el]: 'pakeista' } } }], ['Ne', { bustas: { elementai: { ...b.elementai, [el]: 'sena' } } }]]);
  }
  const sil = dabar.tk.laikotarpis[10].eilutes.eilutes.find((e) => e.id === 'sildymas')!;
  if (!b.sildymasMetams && !b.kwhM2) {
    const g = ik.kainu_augimas.nuo ? 10 : 10, a = sil.nuo / g, z = sil.iki / 12;
    skaicius('sildymas', 'Kiek per metus kainavo šildymas?', 'Paprašykite pardavėjo sąskaitų už praėjusią žiemą ir sudėkite.', [a, (a + z) / 2, z], { pav: 'Šildymas per metus', vnt: '€', pvz: '700', i: (n) => ({ bustas: { sildymasMetams: n } }) });
  }
  if (b.tipas === 'namas') {
    const tv = (el: Elementas): Partial<Bustas> => ({ elementai: { ...b.elementai, [el]: 'pakeista' } });
    if (b.nuoteku === 'nezinoma') rinktis('nuoteku', 'Kur teka nuotekos?', 'Paklauskite pardavėjo ir paprašykite sutarties ar kvitų.', [['Miesto tinklai', { bustas: { nuoteku: 'miesto' } }], ['Tvarkingas valymo įrenginys', { bustas: { nuoteku: 'valymo', ...tv('nuotekos') } }], ['Septikas', { bustas: { nuoteku: 'septikas' } }], ['Duobė, kurią išveža', { bustas: { nuoteku: 'duobe' } }]]);
    if (b.vanduo === 'nezinoma') rinktis('vandens', 'Iš kur namas gauna vandenį?', 'Paklauskite pardavėjo. Gręžiniui paprašykite paso ir vandens tyrimo.', [['Miesto vandentiekis', { bustas: { vanduo: 'miesto' } }], ['Tvarkingas gręžinys', { bustas: { vanduo: 'grezinys', ...tv('vanduo') } }], ['Šulinys', { bustas: { vanduo: 'sulinys' } }]]);
    if (b.uzbaigta === 'nezinoma') rinktis('uzbaigta', 'Ar registre baigtumas 100 %?', 'Matosi registro išraše, jį už kelis eurus užsisakysite patys.', [['Taip', { bustas: { uzbaigta: 'taip' } }], ['Ne', { bustas: { uzbaigta: 'ne' } }]]);
    if (b.matavimai === 'nezinoma') rinktis('matavimai', 'Ar sklypo matavimai kadastriniai?', 'Parašyta registro išraše prie sklypo.', [['Kadastriniai', { bustas: { matavimai: 'kadastriniai' } }], ['Preliminarūs', { bustas: { matavimai: 'preliminarus' } }]]);
  }
  if (b.tipas === 'butas') {
    if (b.bendrijosMokestis === null) { const P = b.plotas!, m = ik.bendrija_men; skaicius('bendrija', 'Koks mėnesio mokestis bendrijai ar administratoriui?', 'Yra mėnesio sąskaitoje: administravimas, priežiūra ir kaupimas.', [P * m.nuo, (P * (m.nuo + m.iki)) / 2, P * m.iki], { pav: 'Mokestis per mėnesį', vnt: '€/mėn.', pvz: '18', nulis: true, i: (n) => ({ bustas: { bendrijosMokestis: n } }) }); }
    if (b.renovuotas === 'taip' && b.renovImoka === null) { const x = b.plotas! * ik.renovacija_imoka.iki; skaicius('renov', 'Kokia renovacijos įmoka per mėnesį?', 'Pasako bendrija arba administratorius. Jei viskas sumokėta, įrašykite 0.', [0, x / 2, x], { pav: 'Renovacijos įmoka', vnt: '€/mėn.', pvz: '45', nulis: true, i: (n) => ({ bustas: { renovImoka: n } }) }); }
    else if (b.renovuotas === 'taip' && b.renovImoka && b.renovMetai === null) skaicius('renov_metai', 'Kiek metų dar liko mokėti už renovaciją?', 'Pasako bendrija arba administratorius.', [3, 10, 18], { pav: 'Liko mokėti', vnt: 'm.', pvz: '12', nulis: true, i: (n) => ({ bustas: { renovMetai: n } }) });
  }
  if (dabar.pg.suma > 0 && f.marza === null) skaicius('marza', 'Kokią maržą jums siūlo bankas?', 'Paprašykite kelių bankų pasiūlymų. Galios visiems jūsų būstams.', [ik.marza.nuo, ik.marza.iki], { pav: 'Banko marža', vnt: '%', pvz: '1,4', nulis: true, i: (n) => ({ finansai: { marza: n } }) });
  if (b.sildymas === 'nezinoma' && !b.sildymasMetams) rinktis('sildymo_budas', 'Kuo šildomas būstas?', 'Paklauskite pardavėjo.', [['Centrinis', 'centrinis'], ['Dujos', 'dujos'], ['Elektra', 'elektra'], ['Šilumos siurblys', 'siurblys'], ['Malkos, granulės', 'kietas']].map(([p, s]) => [p, { bustas: { sildymas: s as Bustas['sildymas'] } }]));
  // Pagal tai, kiek siaurėja vidutiniškai; tuos, kurie nieko neduoda, atmetame.
  const vid = (x: Siaurinimas) => (x.atsakymai.length ? x.atsakymai.reduce((a, y) => a + y.siaurina, 0) / x.atsakymai.length : (x.nuo + x.iki) / 2);
  return r.filter((x) => x.iki >= 100 && vid(x) > 0).sort((x, y) => vid(y) - vid(x));
}
