// Atsitiktiniai būstai per visą grandinę: greitas atsakymas, pilna suvestinė, derybos, nuoma, ataskaita, tikras PDF ir 90 dienų.
// Įprastai 60 būstų (iki 5 s); visi 5 000 (apie 5 min.): BUSTU=5000 npx vitest run testai/grandine.test.ts (SEKLA=7 pakeičia sėklą).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dokumentai, klausimai } from '../src/apziura/klausimai';
import { PUNKTAI, punktaiBustui } from '../src/apziura/punktai';
import { klientoAtaskaita, kRadiniai } from '../src/ataskaita/klientui';
import { ataskaita, type Ataskaita } from '../src/ataskaita/modelis';
import { pdf } from '../src/ataskaita/pdf';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { pasiulymoZinute, reikiaSpecialisto, specialistoZinute, tikslintini } from '../src/ekranai/Derybos';
import { jautrumoSakinys } from '../src/ekranai/Jautrumas';
import { isKartoEilute, laikotarpioEilute, menesioEilute } from '../src/ekranai/Kaina';
import { zinute } from '../src/ekranai/Klausimai';
import { MAKS, nuomosIsvada } from '../src/ekranai/Nuoma';
import { skirtingiVardai } from '../src/ekranai/Palyginti';
import { beSumos } from '../src/skaiciai/derybos';
import { apvalinti, euraiTiksliai, intervalas } from '../src/skaiciai/formatas';
import { greitasAtsakymas, type Laikas } from '../src/skaiciai/greitas';
import { NUMATYTIEJI, suSavais } from '../src/skaiciai/ikainiai';
import { jautrumas } from '../src/skaiciai/jautrumas';
import { kitamPunktai, zinuteKitam } from '../src/skaiciai/kitam';
import { luzioEilute, luzioNuoma, luzioSakinys, nuomosEilute, nuomosPalyginimas, skirtumoEilute } from '../src/skaiciai/nuoma';
import { neaiskumai, palyginti } from '../src/skaiciai/palyginimas';
import { leistina, nuosprendis, tiesaTikJei } from '../src/skaiciai/nuosprendis';
import { siandien } from '../src/skaiciai/siandien';
import { eiliskumas, kalendorius, poPlanas } from '../src/skaiciai/po';
import { kortele, repeticija } from '../src/skaiciai/repeticija';
import { siaurinimai } from '../src/skaiciai/siaurina';
import { priesSprendziant } from '../src/skaiciai/svarbiausia';
import { arUzteks, kasPlatina, saviSandoriui, suvestine, type Suvestine } from '../src/skaiciai/viskas';
import type { Bustas, Elementas, Eilute, Finansai, Ikainiai, Meistras, Radinys } from '../src/tipai';

const KIEK = Number(process.env.BUSTU ?? 60), SEKLA = Number(process.env.SEKLA ?? 20261228), SIEMET = 2026;
type Savi = Record<string, { nuo: number; iki: number }>;
interface Atvejis { b: Bustas; f: Finansai; savi: Savi; sandoris: string; laikas: Laikas }

// ---------- Atsitiktinumas su sėkla ----------
function kauliukas(s: number) {
  const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const is = <T,>(x: readonly T[]) => x[Math.floor(r() * x.length)], tarp = (a: number, z: number, po = 0) => +(a + r() * (z - a)).toFixed(po);
  /** Tolygu pagal didumo eilę: ir maži, ir milijoniniai skaičiai pasitaiko vienodai dažnai. */
  const eile = (a: number, z: number, po = 0) => +Math.exp(Math.log(a) + r() * (Math.log(z) - Math.log(a))).toFixed(po);
  const gal = <T,>(p: number, x: () => T): T | null => (r() < p ? x() : null);
  return { r, is, tarp, eile, gal };
}
const LAIKU: Record<Laikas, [number, number] | null> = { iki1960: [1900, 1959], nuo1960: [1960, 1992], nuo1993: [1993, 2013], nuo2014: [2014, SIEMET], nezinau: null };
const VIETA = ['', '', 'Vilnius, Žirmūnų g. 3', 'Kaunas', 'Klaipėda, Taikos pr. 5', 'Šiauliai', 'Panevėžys', 'Utena', 'Kauno r., Garliava'], TNN = ['taip', 'ne', 'nezinoma'] as const;
const SKELBIMAI = ['', '', 'Parduodamas 2 kambarių butas, 48 m², 41 300 €. Areštuotas, parduodama 1/2 dalis.', 'Antstolis parduoda iš varžytynių butą, 48 m². Pradinė kaina 41 300 €', 'Sodo namas, 60 m², neįregistruotas, servitutas, tik grynais.'];

function sugalvoti(nr: number): Atvejis {
  const { r, is, tarp, eile, gal } = kauliukas(SEKLA + nr * 7919);
  const tipas = is(['butas', 'namas'] as const), kaina = r() < 0.15 ? is([1000, 2999, 3000, 60000, 99900, 129900, 220000, 450000, 5000000]) : eile(1000, 5000000, r() < 0.1 ? 2 : 0);
  const eur = (a: number, z: number) => () => eile(a, z), plotas = r() < 0.1 ? is([8, 20, 33, 44, 54, 66, 900]) : eile(8, 900, is([0, 1, 2]));
  const b = naujasBustas({
    id: `b${nr}`, sukurta: 1, pakeista: 1, pavadinimas: is(['', '', 'Butas prie parko']), tipas, kaina, plotas, metai: gal(0.85, () => tarp(1880, 2030)), kambariai: gal(0.6, () => tarp(1, 9)), aukstas: gal(0.5, () => tarp(1, 12)), aukstu: gal(0.5, () => tarp(1, 12)),
    sienos: is(['blokinis', 'murinis', 'monolitinis', 'karkasinis', 'medinis', 'nezinoma'] as const), sildymas: is(['centrinis', 'dujos', 'elektra', 'siurblys', 'kietas', 'nezinoma'] as const), klase: is(['A++', 'A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'nezinoma'] as const),
    bukle: is(['naujas', 'tvarkingas', 'kosmetinis', 'vidutinis', 'kapitalinis', 'daline', 'nezinoma'] as const), vieta: is(VIETA), renovuotas: is(TNN), renovacijaPlanuojama: is(TNN), renovImoka: gal(0.25, () => (r() < 0.2 ? 0 : tarp(1, 200))), renovMetai: gal(0.25, () => tarp(0, 25)),
    bendrijosSkola: gal(0.4, () => (r() < 0.3 ? 0 : eile(10, 20000))), bendrijosMokestis: gal(0.4, () => tarp(0, 150)), sildymasMetams: gal(0.25, eur(50, 6000)), kwhM2: gal(0.25, () => tarp(5, 500)), objektai: gal(0.3, () => tarp(1, 5)),
    sklypas: tipas === 'namas' ? gal(0.7, () => eile(1, 300, 1)) : null, dalis: tipas === 'namas' ? is(['', '', '1/2', '37/100']) : '', vanduo: is(['miesto', 'grezinys', 'sulinys', 'nezinoma'] as const), nuoteku: is(['miesto', 'valymo', 'septikas', 'duobe', 'nezinoma'] as const),
    matavimai: is(['kadastriniai', 'preliminarus', 'nezinoma'] as const), kelias: is(['bendras', 'servitutas', 'privatus', 'nezinoma'] as const), uzbaigta: is(TNN), rusys: is(TNN), remontoSamata: gal(0.2, eur(100, 200000)), vertinimas: gal(0.3, () => Math.max(1, Math.round(kaina * tarp(0.4, 1.4, 2)))),
    notaras: is(['per_puse', 'pirkejas'] as const), gyvens: is(TNN), mokestineVerte: gal(0.3, eur(500, 3000000)), skelbimas: is(SKELBIMAI), apziurosTipas: gal(0.2, () => is(['blokinis', 'murinis', 'karkasinis', 'medinis', 'naujas'] as const)),
    panasus: Array.from({ length: is([0, 0, 1, 3, 6]) }, () => eile(100, 6000)), nuoma: gal(0.3, eur(50, 5000)),
  });
  for (const e of ['langai', 'elektra', 'vamzdynai', 'vonia', 'stogas', 'katilas', 'fasadas', 'nuotekos', 'vanduo'] as Elementas[]) {
    if (r() < 0.5) b.elementai[e] = is(['pakeista', 'sena', 'nezinoma'] as const);
    if (r() < 0.15) (b.savininkas ??= {})[e] = { keista: is(['taip', 'ne', 'nezino'] as const), metai: gal(0.5, () => tarp(1950, 2026)) };
  }
  // Nuo visai neapžiūrėto iki apžiūrėto iki galo; kartais lieka ir kitam pastato tipui skirtų atsakymų.
  const kiek = is([0, 0.3, 0.9, 1]), blogu = is([0.05, 0.3, 0.9]), rimtu = is([0, 0, 1]);
  for (const p of r() < 0.1 ? PUNKTAI : punktaiBustui(b)) {
    if (r() >= kiek) continue;
    const x: Radinys = { atsakymas: r() < blogu * (p.svoris === 3 ? rimtu : 1) ? 'blogai' : r() < 0.8 ? 'gerai' : 'nematau' };
    if (x.atsakymas === 'blogai') { if (r() < 0.7) x.apimtis = is(['smulku', 'viskas', 'nezinau'] as const); if (r() < 0.3) x.samata = eile(10, 60000, r() < 0.2 ? 2 : 0); if (r() < 0.3) x.pastaba = 'Dėmė prie lango, ~2 m²'; if (r() < 0.2) x.svarba = is([1, 2, 3] as const); }
    b.apziura[p.id] = x;
  }
  for (const k of klausimai(b)) if (r() < 0.1) b.klausimai[k.id] = { gauta: true, atsakymas: is(['', 'Taip, 2019 m.']) };
  const f: Finansai = {
    ...TUSCI_FINANSAI, pradinis: gal(0.5, () => (r() < 0.1 ? 0 : eile(500, 2000000))), terminas: tarp(1, 30), euribor: gal(0.3, () => tarp(0, r() < 0.2 ? 20 : 6, 2)), marza: gal(0.3, () => tarp(0, r() < 0.2 ? 20 : 4, 2)), budas: is(['anuitetas', 'linijinis'] as const), eile: is(['pirmas', 'turi', 'antra'] as const), jaunaSeima: r() < 0.3,
    pajamos: gal(0.6, eur(300, 20000)), kitosImokos: gal(0.4, () => tarp(0, 2500)), turiu: gal(0.5, () => (r() < 0.1 ? 0 : eile(100, 3000000))), gyvenimas: gal(0.3, eur(100, 5000)), asmenys: tarp(1, 12), suPaskola: r() < 0.75, metai: tarp(1, 25),
    spejimai: { ...(r() < 0.2 ? { bustoAug: tarp(-8, 32) / 4 } : {}), ...(r() < 0.2 ? { nuomosAug: tarp(0, 32) / 4 } : {}), ...(r() < 0.2 ? { graza: tarp(0, 40) / 4 } : {}) },
  };
  // Trys iš penkių – tvarkingi būstai iki galo išsiaiškinusio pirkėjo: kitaip „Galite siūlyti“ pasitaikytų tik kelis kartus iš tūkstančio.
  if (nr % 5 < 3) {
    const K = b.kaina = tarp(25000, 400000), P = b.plotas = tarp(25, 180), m2 = K / P;
    Object.assign(b, { skelbimas: is(['', '', '', 'Bute gyvena nuomininkai.', 'Uzufruktas močiutei.', 'Turtas areštuotas.']), uzbaigta: 'taip', kelias: is(['bendras', 'servitutas'] as const), dalis: tipas === 'namas' ? is(['', '', '1/2']) : '', remontoSamata: gal(0.2, () => tarp(500, 15000)), vertinimas: gal(0.3, () => Math.round(K * tarp(0.6, 1.2, 2))), panasus: r() < 0.7 ? Array.from({ length: 3 }, () => Math.round(m2 * tarp(0.8, 1.4, 2) * tarp(0.95, 1.05, 2))) : [] });
    if (r() < 0.3) b.metai = tarp(2023, 2027); if (tipas === 'butas') for (const k of ['virtuve', 'parkavimas', 'sandeliukas'] as const) if (r() < 0.4) b.priedai[k] = { kas: is(['yra', 'reikia', 'nereikia'] as const), suma: gal(0.5, () => tarp(1000, 25000)) };
    b.apziura = {};
    for (const p of punktaiBustui(b)) {
      const q = r(); b.apziura[p.id] = { atsakymas: q < (p.svoris === 3 ? 0.02 : 0.12) ? 'blogai' : q < 0.16 ? 'nematau' : q < 0.19 && p.galiNebuti ? 'nera' : 'gerai' };
      if (b.apziura[p.id].atsakymas === 'blogai') Object.assign(b.apziura[p.id], { apimtis: is(['viskas', 'viskas', 'smulku', 'nezinau'] as const), ...(r() < 0.6 && { samata: tarp(100, 6000) }), ...(p.svoris === 3 && r() < 0.6 && { saugu: true }) });
    }
    for (const k of klausimai(b)) if (r() < 0.8) b.klausimai[k.id] = { gauta: true, atsakymas: '', ...(r() < 0.8 && { isvada: is(['taip', 'taip', 'ne', 'hipoteka'] as const) }) };
    for (const k of ['d_ntr', 'd_dalis_d', 'd_bankas_d']) if (r() < 0.8) b.klausimai[k] = { gauta: true };
    Object.assign(f, { euribor: null, marza: null, pradinis: Math.round(K * tarp(0.2, 0.5, 2)), pajamos: gal(0.7, () => tarp(3000, 15000)), kitosImokos: 0, turiu: gal(0.7, () => tarp(Math.round(K * 0.6), K * 2)), terminas: 25 });
  }
  const savi: Savi = {}; if (r() < 0.1) for (let i = 0; i < 4; i++) { const id = is(Object.keys(NUMATYTIEJI)), k = tarp(0.5, 2, 2); savi[id] = { nuo: NUMATYTIEJI[id].nuo * k, iki: NUMATYTIEJI[id].iki * k }; }
  const d = new Date(Date.UTC(2024, 0, 1 + tarp(0, 1500))).toISOString().slice(0, 10);
  return { b, f, savi, sandoris: d, laikas: is(Object.keys(LAIKU) as Laikas[]) };
}

// ---------- Tikrinimai ----------
/** Šių eilučių suma gali būti neigiama iš esmės: likutis, skirtumas nuo nuomos, uždarbis pardavus. */
const GALI_NEIGIAMAS = /^(lieka|skirtumas\d+|j_parduoti)$/;
const BLOGAS = /NaN|Infinity|undefined|\bnull\b|\[object|\bfunction\b/;
const SKAICIUS = String.raw`(−?\d{1,3}(?:\u00a0\d{3})+|−?\d+)(,\d+)?`, RUOZAS = new RegExp(`(?<![\\d−/–-])${SKAICIUS}–${SKAICIUS}(?![\\d/])|nuo ${SKAICIUS} iki ${SKAICIUS}\u00a0€`, 'g');
const sk = (a?: string, d?: string) => Number(`${a ?? ''}${d ?? ''}`.replace(/\u00a0/g, '').replace('−', '-').replace(',', '.'));

type Pranesti = (tipas: string, kas: string) => void;
function tekstas(kur: string, t: string, P: Pranesti, neigiamas = false) {
  if (BLOGAS.test(t)) P(`${kur}: tekste NaN, undefined ar null`, t);
  if (!neigiamas && /−\d(?![\d\u00a0,]*\s%)/.test(t)) P(`${kur}: tekste neigiama suma`, t);
  for (const m of t.matchAll(RUOZAS)) { const [a, z] = m[1] !== undefined ? [sk(m[1], m[2]), sk(m[3], m[4])] : [sk(m[5], m[6]), sk(m[7], m[8])]; if (a > z) P(`${kur}: tekste apverstas ruožas`, m[0]); }
}
/** Pereina visą rezultatą: skaičiai baigtiniai, tekstai švarūs, kiekvienas ruožas nuo ≤ iki ir ne neigiamas. */
function eiti(kur: string, x: unknown, P: Pranesti, neigiamas = false): void {
  if (typeof x === 'number') { if (!Number.isFinite(x)) P(`${kur}: skaičius ne baigtinis`, String(x)); return; }
  if (typeof x === 'string') return tekstas(kur, x, P, neigiamas);
  if (Array.isArray(x)) { x.forEach((y) => (y === undefined ? P(`${kur}: tuščias masyvo narys`, '') : eiti(kur, y, P, neigiamas))); return; }
  if (!x || typeof x !== 'object') return;
  const o = x as Partial<Eilute>, vardas = o.id && typeof o.nuo === 'number' ? `${kur} › ${o.id.replace(/\d+$/, '')}` : kur, n = neigiamas || GALI_NEIGIAMAS.test(o.id ?? '');
  if (typeof o.nuo === 'number' && typeof o.iki === 'number') {
    if (o.nuo > o.iki + 1e-6) P(`${vardas}: nuo > iki`, `${o.nuo} > ${o.iki}`);
    if (!n && o.nuo < -1e-6) P(`${vardas}: neigiama`, `${o.nuo}`);
  }
  for (const [k, y] of Object.entries(x)) if (!Number.isNaN(y as number) || typeof y === 'number') eiti(vardas, y, P, n || k === 'siaurina' || k === 'siaurinti');
}
const artima = (a: number, z: number) => Math.abs(a - z) <= 0.01 + Math.abs(z) * 1e-9;
const laukas = (a: Ataskaita, pav: string) => { for (const x of a.blokai) { if (x.t === 'didelis' && x.pav === pav) return x.tekstas; if (x.t === 'poros') { const p = x.is.find(([k]) => k === pav); if (p) return p[1]; } } return null; };
const MEISTRAS: Meistras = { vardas: 'Jonas Jonaitis', kontaktai: '+370 600 00000', kvalifikacija: '' };

function grandine({ b, f, savi, sandoris, laikas }: Atvejis, P: Pranesti): { s: Suvestine; ats: Ataskaita[] } {
  const ik: Ikainiai = suSavais(savi), K = b.kaina!, zingsnis = <T,>(kur: string, d: () => T): T => { try { const r = d(); eiti(kur, r, P); return r; } catch (e) { P(`${kur}: throw`, String(e)); throw e; } };
  const lygu = (tipas: string, a: unknown, z: unknown) => { if (a !== z) P(tipas, `${a} ≠ ${z}`); };
  const s = zingsnis('suvestinė', () => suvestine(b, f, ik)), viso = s.tk.isKarto, savi$ = zingsnis('savi pinigai', () => saviSandoriui(s)), ekr = zingsnis('kaina', () => [isKartoEilute(s), laikotarpioEilute(s, 10), laikotarpioEilute(s, 20), menesioEilute(s)]);

  // Sumos susideda iš savo eilučių, o tikroji kaina niekada nemažesnė už skelbimo.
  for (const g of [s.tk.pirkimas, s.tk.remontas, s.tk.sklypas, s.tk.laikotarpis[10].eilutes, s.tk.laikotarpis[20].eilutes]) if (g) for (const k of ['nuo', 'iki'] as const) if (!artima(g[k], g.eilutes.reduce((a, e) => a + e[k], 0))) P(`suma: ${g.id} nelygi eilučių sumai`, `${g[k]}`);
  for (const k of ['nuo', 'iki'] as const) if (!artima(viso[k], K + s.tk.pirkimas[k] + s.tk.remontas[k] + (s.tk.sklypas?.[k] ?? 0))) P('suma: tikroji kaina nelygi dalių sumai', `${viso[k]}`);
  if (viso.nuo < K) P('suma: tikroji kaina mažesnė už skelbimo', `${viso.nuo} < ${K}`);
  if (s.tk.laikotarpis[20].viso.nuo < s.tk.laikotarpis[10].viso.nuo - 0.01 || s.tk.laikotarpis[20].viso.iki < s.tk.laikotarpis[10].viso.iki - 0.01) P('suma: 20 metų pigiau nei 10', '');
  zingsnis('ar užteks', () => arUzteks(s, f.turiu)); zingsnis('kas platina', () => kasPlatina(s)); zingsnis('prieš sprendžiant', () => priesSprendziant(b, f, ik, s));
  for (const x of siaurinimai(b, f, ik)) eiti('siaurinimai', { ...x, nuo: 0 }, P, true);

  // Greitas atsakymas: be metų turi sutapti su pilnu, o su laikotarpiu jį apimti.
  const g = zingsnis('greitas', () => greitasAtsakymas({ tipas: b.tipas, kaina: K, plotas: b.plotas, laikas, bukle: b.bukle }, f, ik))!, r = LAIKU[laikas];
  for (const metai of r ? [r[0], b.metai && b.metai > r[0] && b.metai < r[1] ? b.metai : Math.round((r[0] + r[1]) / 2), r[1]] : [null]) {
    const p = suvestine(naujasBustas({ tipas: b.tipas, kaina: K, plotas: b.plotas, bukle: b.bukle, metai }), f, ik);
    for (const [kas, a, z] of [['tikroji kaina', g.viso, p.tk.isKarto], ['mėnuo', g.menuo, menesioEilute(p)], ['savi pinigai', g.savi, saviSandoriui(p)]] as const) {
      if (a.nuo > z.nuo + 0.01 || a.iki < z.iki - 0.01) P(`greitas: ${kas} neapima pilno skaičiavimo`, `${laikas}, ${metai} m.: greitas ${intervalas(a)}, pilnas ${intervalas(z)}`);
      if (!r && !(artima(a.nuo, z.nuo) && artima(a.iki, z.iki))) P(`greitas: ${kas} nesutampa su pilnu`, `${intervalas(a)} ≠ ${intervalas(z)}`);
    }
  }

  // Derybos: ekranas, žinutė ir repeticija.
  const L = zingsnis('leistina', () => leistina(b, f, ik, s, SIEMET)), nv = zingsnis('nuosprendis', () => nuosprendis(b, f, ik, s, SIEMET)), d = L.siulyti, stop = reikiaSpecialisto(d);
  zingsnis('sąlygos', () => tiesaTikJei(b, s, ik, SIEMET)); zingsnis('šiandien', () => siandien([b], f, ik));
  // Sakinys viršuje ir kiti ekranai negali prieštarauti.
  if (nv.kol && d.pasiulymas) P('nuosprendis: draudžia siūlyti, o derybos rodo sumą', nv.tekstas);
  if (nv.tipas === 'siulyti' && !d.pasiulymas) P('nuosprendis: siūlo, o derybos sumos nerodo', nv.tekstas);
  if (nv.tipas === 'siulyti') { const x = [...nv.tekstas.matchAll(/\d[\d\u00a0]*(?=\u00a0€|–)/g)].map((q) => sk(q[0])); if (!x.length || Math.max(...x) > K || Math.max(...x) !== apvalinti(d.pasiulymas!.iki)) P('nuosprendis: suma nesutampa su derybomis arba viršija prašomą', `${nv.tekstas} / ${intervalas(d.pasiulymas!)}`); if (stop.length) P('nuosprendis: siūlo su pavojingu radiniu be kainos', nv.tekstas); }
  if (nv.tipas === 'stop' && !nv.suzinoti.length && !/statytojas/.test(nv.kodel)) P('nuosprendis: aklavietė be kito žingsnio', nv.kodel);
  if (/drąsiai/.test(nv.tekstas) && /Bet /.test(nv.kodel)) P('nuosprendis: „drąsiai“ su išlyga', nv.kodel);
  const rep = zingsnis('repeticija', () => repeticija(b, f, L)), m = rep[0].atsakymai[0].tekstas.match(/pasiūlymas ([\d\u00a0]+)\u00a0€ galioja/), siulau = m ? sk(m[1]) : 0;
  zingsnis('be sumos', () => beSumos(b, d)); zingsnis('kortelė', () => kortele(rep));
  const zin = zingsnis('žinutė', () => (stop.length ? specialistoZinute(b, d) : d.pasiulymas || d.perDaug || tikslintini(d).length ? pasiulymoZinute(b, d, siulau) : zinute(b)));
  if (d.pasiulymas && !stop.length) {
    if (siulau > K) P('derybos: siūloma suma didesnė už prašomą', `prašo ${euraiTiksliai(K)}, siūlome ${euraiTiksliai(siulau)}`);
    if (apvalinti(d.pasiulymas.iki) > K) P('derybos: rodomas siūlymo ruožas viršija prašomą kainą', `prašo ${euraiTiksliai(K)}, ekrane ir PDF ${intervalas(d.pasiulymas)}`);
    if (d.pasiulymas.iki > K || d.pasiulymas.nuo < 0) P('derybos: siūlymas už ribų', intervalas(d.pasiulymas));
    if (d.pasiulymas.nuo > 0 && siulau <= 0) P('derybos: siūloma 0 €', '');
    if (!zin.includes(`siūlome ${euraiTiksliai(siulau)}`)) P('derybos: žinutės ir repeticijos sumos skiriasi', zin);
    if (Math.abs(siulau - d.pasiulymas.nuo) > 1000) P('derybos: siūloma suma nutolusi nuo ruožo', `${siulau}`);
  }
  zingsnis('klausimai', () => [zinute(b), klausimai(b), dokumentai(b), zinuteKitam(b, kitamPunktai(b)), neaiskumai(b, s)]);

  // Nuoma, lūžio nuoma, jautrumas.
  const n = Math.min(MAKS, Math.max(1, f.metai)), np = nuomosPalyginimas(b, f, ik, s.tk, MAKS), l = zingsnis('lūžio nuoma', () => luzioNuoma(np, n)); eiti('nuomos palyginimas', np, P, true);
  if (l.vidurys < l.nuo - 0.01 || l.vidurys > l.iki + 0.01) P('lūžio nuoma: vidurys už ruožo', JSON.stringify(l));
  zingsnis('nuoma', () => [nuomosEilute(b, ik), luzioEilute(np, n), luzioSakinys(np, n)]); zingsnis('nuomos skirtumas', () => [1, n, MAKS].map((k) => [skirtumoEilute(np, k), nuomosIsvada(np, k)]));
  const j = zingsnis('jautrumas', () => jautrumas(b, f, ik, s)); zingsnis('jautrumo sakinys', () => jautrumoSakinys(j));

  // Ataskaita: ta pati suma kaip ekrane.
  const pinigu = (a: Ataskaita): Ataskaita => ({ ...a, blokai: a.blokai.map((x) => (x.t === 'poros' ? { ...x, is: x.is.filter(([k]) => k !== 'Lieka išlaidoms') } : x)) });
  const at = (kam: 'seimai' | 'meistrui', paj: boolean) => { try { const a = ataskaita(b, f, s, ik, kam, paj); eiti(`ataskaita ${kam}`, pinigu(a), P); eiti(`ataskaita ${kam}`, a, P, true); return a; } catch (e) { P(`ataskaita ${kam}: throw`, String(e)); throw e; } };
  const seimai = at('seimai', f.asmenys % 2 === 0), meistrui = at('meistrui', false);
  lygu('ataskaita ≠ ekranas: tikroji kaina', laukas(seimai, 'Tikroji pirkimo kaina'), intervalas(ekr[0]));
  if (s.pg.suma > 0) { lygu('ataskaita ≠ ekranas: savi pinigai', laukas(seimai, 'Savų pinigų sandoriui, be remonto'), intervalas(savi$)); lygu('ataskaita ≠ ekranas: mėnuo', laukas(seimai, 'Iš viso per mėnesį'), intervalas(ekr[3])); }
  lygu('ataskaita ≠ ekranas: siūlymas', laukas(seimai, d.pasiulymas?.pav.startsWith('Riba') ? d.pasiulymas.pav : 'Prašoma kaina be rastų trūkumų taisymo'), d.pasiulymas && !stop.length ? intervalas(d.pasiulymas) : null);
  lygu('ataskaita ≠ ekranas: sustabdyta', seimai.blokai.some((x) => x.t === 'didelis' && x.tekstas === 'Kainos dar nesiūlykite'), stop.length > 0 || nv.tekstas === 'Kainos dar nesiūlykite.');
  if (/€/.test(meistrui.blokai.filter((x) => x.t !== 'radinys').map((x) => JSON.stringify(x)).join('').replace(/(nuo|iki), €/g, ''))) P('ataskaita meistrui: rodo pinigus', '');
  const uz: Bustas = { ...b, uzsakymas: { klientas: 'Ona', data: '2026-12-28', isvada: '', savi: [{ id: 'sav_1', pav: 'Skilusi palangė' }] }, apziura: { ...b.apziura, sav_1: { atsakymas: 'blogai', samata: 120 } } };
  const kl = zingsnis('kliento ataskaita', () => klientoAtaskaita(uz, MEISTRAS)), sam = kl.blokai.find((x) => x.t === 'lentele'), isv = kRadiniai(uz).reduce((a, x) => a + (x.samata ?? 0), 0);
  if (sam?.t !== 'lentele' || Math.abs(sk(sam.suma![2].split(',')[0], sam.suma![2].includes(',') ? `,${sam.suma![2].split(',')[1]}` : '') - isv) > 0.006) P('kliento ataskaita: sąmatų suma', `${isv}`);

  // 90 dienų ir darbų eilė.
  const plan = zingsnis('90 dienų', () => poPlanas(b, f, ik, sandoris)), u = plan.etapai.flatMap((x) => x.uzduotys), dd = zingsnis('darbų eilė', () => eiliskumas(b, s));
  if (u.some((x) => !/^\d{4}-\d\d-\d\d$/.test(x.data) || x.data < sandoris || x.diena < 0) || new Set(u.map((x) => x.id)).size !== u.length) P('90 dienų: data prieš sandorį arba kartojasi', sandoris);
  if (u.some((x, i) => i > 0 && x.diena < u[i - 1].diena)) P('90 dienų: ne iš eilės', sandoris);
  const ics = zingsnis('kalendorius', () => kalendorius(plan, {}, 'Butas, Vilnius', b.id)); if (ics.split('\r\n').some((x) => new TextEncoder().encode(x).length > 75)) P('kalendorius: eilutė ilgesnė nei 75 baitai', '');
  const patikros = s.tk.sklypas?.eilutes.find((x) => x.id === 'patikros')?.iki ?? 0;
  if (!artima(dd.nuo, s.tk.remontas.nuo + (s.tk.sklypas?.nuo ?? 0)) || !artima(dd.iki, s.tk.remontas.iki + (s.tk.sklypas?.iki ?? 0) - patikros)) P('darbų eilė: suma nesutampa su tikrąja kaina', `${dd.nuo}–${dd.iki}`);
  return { s, ats: [seimai, meistrui, kl] };
}

/** Pažeidimai pagal tipą; `throw` grandinę nutraukia, bet kitus būstus tikriname toliau. */
function tikrinti(a: Atvejis): Map<string, string> { const r = new Map<string, string>(); try { grandine(a, (t, k) => void (r.has(t) || r.set(t, k))); } catch (e) { if (![...r.keys()].some((k) => k.endsWith('throw'))) r.set('grandinė: throw', String((e as Error).stack).slice(0, 400)); } return r; }

/** Mažiausias pavyzdys: po vieną grąžiname laukus į pradines reikšmes, kol pažeidimas dar lieka. */
function mazinti(a: Atvejis, tipas: string): { ivestis: object; kas: string } {
  const lieka = (x: Atvejis) => tikrinti(x).has(tipas), tb = naujasBustas({ id: a.b.id, sukurta: 1, pakeista: 1, kaina: 100000, plotas: 50 }) as unknown as Record<string, unknown>, tf = TUSCI_FINANSAI as unknown as Record<string, unknown>;
  const bandyti = (x: Atvejis) => { if (lieka(x)) { a = x; return true; } return false; };
  for (let k = 0; k < 2; k++) {
    if (Object.keys(a.savi).length) bandyti({ ...a, savi: {} });
    bandyti({ ...a, sandoris: '2026-12-28' }); bandyti({ ...a, laikas: 'nezinau' });
    for (const l of Object.keys(tb)) if (JSON.stringify(a.b[l as keyof Bustas]) !== JSON.stringify(tb[l])) bandyti({ ...a, b: { ...a.b, [l]: tb[l] } });
    if (a.b.savininkas) bandyti({ ...a, b: { ...a.b, savininkas: undefined } });
    for (const l of Object.keys(tf)) if (JSON.stringify(a.f[l as keyof Finansai]) !== JSON.stringify(tf[l])) bandyti({ ...a, f: { ...a.f, [l]: tf[l] } });
    for (const id of Object.keys(a.b.elementai)) { const e = { ...a.b.elementai }; delete e[id as Elementas]; bandyti({ ...a, b: { ...a.b, elementai: e } }); }
    for (const id of Object.keys(a.b.apziura)) { const z = { ...a.b.apziura }; delete z[id]; if (bandyti({ ...a, b: { ...a.b, apziura: z } })) continue; for (const q of ['pastaba', 'svarba', 'samata', 'apimtis'] as const) if (a.b.apziura[id][q] !== undefined) { const y = { ...a.b.apziura[id] }; delete y[q]; bandyti({ ...a, b: { ...a.b, apziura: { ...a.b.apziura, [id]: y } } }); } }
  }
  const skirt = (x: object, t: Record<string, unknown>) => Object.fromEntries(Object.entries(x).filter(([k, v]) => ['kaina', 'plotas'].includes(k) || JSON.stringify(v) !== JSON.stringify(t[k])));
  return { ivestis: { bustas: skirt(a.b, tb), finansai: skirt(a.f, tf), ...(Object.keys(a.savi).length ? { savi: a.savi } : {}), ...(a.sandoris !== '2026-12-28' ? { sandoris: a.sandoris } : {}), ...(a.laikas !== 'nezinau' ? { laikas: a.laikas } : {}) }, kas: tikrinti(a).get(tipas)! };
}
/** Ar programa tokios įvesties neperspėja: kaina nuo 3 000 €, plotas 8–2 000 m², metai iki penkerių į priekį. */
const tikroviskas = ({ b }: Atvejis) => b.kaina! >= 3000 && b.plotas! >= 8 && b.plotas! <= 2000 && (!b.metai || b.metai <= SIEMET + 5);

/** Ką radome paleidę 5 000: tikriname visada, kad ir kiek būstų leistume. */
const rastas = (b: Partial<Bustas>): Atvejis => ({ b: naujasBustas({ id: `r${b.kaina}`, sukurta: 1, pakeista: 1, plotas: 50, ...b }), f: TUSCI_FINANSAI, savi: {}, sandoris: '2026-12-28', laikas: 'nezinau' });
const RASTI = [rastas({ kaina: 129900, apziura: { radiatoriai: { atsakymas: 'blogai', samata: 200 } } }), rastas({ kaina: 40000, nuoma: 1500 })];

describe(`${KIEK} sugalvotų būstų per visą grandinę (sėkla ${SEKLA})`, () => {
  const visi = [...RASTI, ...Array.from({ length: KIEK }, (_, i) => sugalvoti(i))];

  it('jokių NaN, neigiamų sumų, apverstų ruožų, skirtingų sumų ar klaidų', () => {
    const r = new Map<string, { n: number; tikri: number; pirmas: Atvejis }>();
    for (const a of visi) for (const t of tikrinti(a).keys()) { const x = r.get(t) ?? { n: 0, tikri: 0, pirmas: a }; if (tikroviskas(a) && !x.tikri++) x.pirmas = a; x.n++; r.set(t, x); }
    const eil = [...r].sort((x, y) => y[1].n - x[1].n).map(([t, x]) => { const m = mazinti(x.pirmas, t); return `${t}: ${x.n} (tikroviškų ${x.tikri})\n   ${m.kas}\n   ${JSON.stringify(m.ivestis)}`; });
    expect(eil, `\n${eil.join('\n')}\n`).toEqual([]);
  }, 600000);

  it('palyginimas: grupės po 2–5', () => {
    const bl: string[] = [], P: Pranesti = (t, k) => void bl.push(`${t}: ${k}`);
    for (let i = 0; i + 5 <= visi.length; i += 5) {
      const gr = visi.slice(i, i + 2 + ((i / 5) % 4)), f = gr[0].f, s = gr.map((a) => suvestine(a.b, f, NUMATYTIEJI)), v = skirtingiVardai(gr.map((a) => a.b));
      for (const e of [s.map(isKartoEilute), s.map((x) => laikotarpioEilute(x, 10)), s.map((x) => laikotarpioEilute(x, 20))]) {
        const p = palyginti(e); eiti('palyginimas', [p, e], P);
        if (p.aisku !== e.every((x, k) => k === p.pigiausias || x.nuo > e[p.pigiausias!].iki)) P('palyginimas: pigiausias skelbiamas be pagrindo', JSON.stringify(p));
      }
      eiti('palyginimo vardai', [...v.values()], P); if (v.size !== gr.length) P('palyginimas: dingo būstas', '');
    }
    expect(bl).toEqual([]);
  }, 600000);

  it('neįrašyta kaina ar plotas: nieko neskaičiuoja ir nelūžta', () => {
    for (const { b, f } of visi.slice(0, 50)) for (const x of [{ ...b, kaina: null }, { ...b, plotas: null }]) {
      expect(greitasAtsakymas({ tipas: x.tipas, kaina: x.kaina, plotas: x.plotas, laikas: 'nezinau', bukle: x.bukle }, f, NUMATYTIEJI)).toBeNull(); expect(siaurinimai(x, f, NUMATYTIEJI)).toEqual([]);
      const bl: string[] = []; eiti('be duomenų', [zinute(x), klausimai(x), poPlanas(x, f, NUMATYTIEJI, '2026-12-28')], (t, k) => void bl.push(`${t}: ${k}`)); expect(bl).toEqual([]);
    }
  });

  it('bandymas tikrai pasiekia visus nuosprendžio tipus', () => {
    const c: Record<string, number> = {}; for (const { b, f } of visi) { const v = nuosprendis(b, f, NUMATYTIEJI, suvestine(b, f, NUMATYTIEJI), SIEMET); c[v.tipas] = (c[v.tipas] ?? 0) + 1; }
    for (const t of ['stop', 'pinigai', 'nezinau', 'siulyti']) expect(c[t] ?? 0, JSON.stringify(c)).toBeGreaterThan(0); if (KIEK >= 1000) console.log(JSON.stringify(c));
  });

  it('tikras PDF: tos pačios sumos, be NaN', async () => {
    const b64 = (k: string) => readFileSync(k).toString('base64'), sriftai: [string, string] = [b64('public/sriftai/barlow-400.ttf'), b64('public/sriftai/barlow-600.ttf')], kat = mkdtempSync(join(tmpdir(), 'grandine-'));
    const lyg = (t: string) => t.replace(/\s+/g, ' ');
    for (const a of visi.slice(0, KIEK >= 5000 ? 40 : 3)) {
      const { ats } = grandine(a, () => {});
      for (const x of ats) {
        const k = join(kat, 'a.pdf'); writeFileSync(k, Buffer.from((await pdf(x, { sriftai, nuotrauka: async () => undefined })).output('arraybuffer')));
        const t = lyg(execFileSync('pdftotext', ['-layout', k, '-']).toString()); expect(t, a.b.id).not.toMatch(BLOGAS);
        for (const y of x.blokai) if (y.t === 'didelis') expect(t, a.b.id).toContain(lyg(y.tekstas).split(' ')[0]);
        const v = laukas(x, 'Tikroji pirkimo kaina'); if (v) expect(t, a.b.id).toContain(lyg(v));
      }
    }
  }, 600000);
});
