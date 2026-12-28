import type { Bustas, Eilute, Elementas, Ikainiai, Intervalas } from '../tipai';
import { dokumentinis, neDarbas, type Punktas } from '../apziura/punktai';
import { apimtis, darboEilute, ieinaIDidesni, klausiaApimties, nebaigta, rizika } from '../apziura/rizika';
import { apvalinti, apvalintiZemyn, euraiTiksliai, intervalas } from './formatas';
import { APIMA, naujasButas, remontas, elementoPav } from './kaina';

export interface Argumentas {
  id: string;
  /** Kas rasta */
  tekstas: string;
  punktai: Punktas[];
  /** null: kainos nežinome, reikia sąmatos arba specialisto */
  verte: Intervalas | null;
  /** Radiniai, kurių apimties nežinome: kol neatsakyta, į pasiūlymą neįeina, o pardavėjui eina kaip klausimas */
  tikslinti?: Punktas[];
  /** Kiek tai galėtų kainuoti, jei reikėtų keisti viską. Tik ekranui, ne žinutei. */
  gali?: Intervalas;
  kodelBe?: string;
  ikainiai: string[];
  eilute?: Eilute;
}
export interface Pasiulymas { argumentai: Argumentas[]; suma: Intervalas; pasiulymas: Eilute | null; /** Darbai kainuotų beveik tiek, kiek prašoma, arba daugiau: sumos nesiūlome */ perDaug: boolean; panasus: { vidurkis: number; skirtumasProc: number } | null }

export const TAISO = 'Taiso statytojas nemokamai: įrašykite į perdavimo aktą su data, iki kada sutvarkys.';
const JAU = 'Jau įskaičiuota į bendrą remontą, kurį nurodėte duomenyse, todėl antrą kartą neatimame.';
const mediana = (x: number[]) => { const s = [...x].sort((a, b) => a - b), n = s.length >> 1; return s.length % 2 ? s[n] : (s[n - 1] + s[n]) / 2; };

/**
 * Pasiūlymas = prašoma kaina − apžiūroje rasti trūkumai, kurių kainą žinome.
 * Jokios „įprastos nuolaidos“ nepridedame: be radinių pagrindo nuolaidai nėra.
 */
export function kiekSiulyti(b: Bustas, ik: Ikainiai, siemet = new Date().getFullYear()): Pasiulymas {
  const K = b.kaina ?? 0, P = b.plotas ?? 0;
  const blogi = rizika(b).blogi;
  const arg: Argumentas[] = [];
  const pagalEl = new Map<Elementas, Punktas[]>();
  const suSamata = new Set(blogi.filter((p) => b.apziura[p.id]?.samata && p.elementas && !p.darbas).map((p) => p.elementas));
  const NEZINIA = 'Nežinia, ar tai smulkmena, ar reikės keisti viską. Kol neatsakyta, į pasiūlymą neįeina.';
  // Smulkus darbas įeina į didesnį tik tada, kai didesnis patvirtintas.
  const ieina = (p: Punktas) => ieinaIDidesni(b, p, blogi) && blogi.some((x) => x !== p && !x.darbas && x.elementas === p.elementas && (b.apziura[x.id]?.samata || apimtis(b, x) === 'viskas' || b.elementai[x.elementas!] === 'sena'));
  for (const p of blogi) {
    const s = b.apziura[p.id]?.samata;
    if (s && !(p.elementas && APIMA[b.bukle]?.includes(p.elementas)) && !(p.darbas && ieina(p))) {
      const e: Eilute = { id: p.id, pav: p.radinys, vnt: '€', nuo: s, iki: s, formule: 'jūsų įrašyta meistro sąmata', zingsniai: [], ikainiai: [] };
      arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: { nuo: s, iki: s }, ikainiai: [], eilute: e });
    } else if (p.svoris === 3) arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: null, kodelBe: dokumentinis(p) ? 'Sustokite: pirma dokumentai. Sužinoję, kiek kainuos sutvarkyti, įrašykite sumą apžiūroje.' : 'Sustokite: kainą gali pasakyti tik specialistas. Įrašykite jo sąmatą apžiūroje.', ikainiai: [] });
    else if (klausiaApimties(p) && p.darbas && apimtis(b, p) === 'nezinau') { const e = darboEilute(p, ik); arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: null, tikslinti: [p], gali: { nuo: e.nuo, iki: e.iki }, kodelBe: NEZINIA, ikainiai: e.ikainiai, eilute: e }); }
    else if (klausiaApimties(p) && p.darbas && apimtis(b, p) !== 'smulku') { const e = darboEilute(p, ik, apimtis(b, p)); arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: { nuo: e.nuo, iki: e.iki }, ikainiai: e.ikainiai, eilute: e }); }
    else if (p.elementas && p.darbas && !ieina(p) && !APIMA[b.bukle]?.includes(p.elementas!)) { const e = darboEilute(p, ik); arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: { nuo: e.nuo, iki: e.iki }, ikainiai: e.ikainiai, eilute: e }); }
    else if (p.elementas && suSamata.has(p.elementas)) arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: null, kodelBe: APIMA[b.bukle]?.includes(p.elementas) ? JAU : 'Įeina į sąmatą, kurią jau įrašėte tam pačiam darbui.', ikainiai: [] });
    // Danga keičiama visa, todėl smulki pralaida toje pačioje dangoje yra tas pats darbas.
    else if (klausiaApimties(p) && apimtis(b, p) === 'smulku' && !(p.elementas && blogi.some((x) => x !== p && !x.darbas && x.elementas === p.elementas && apimtis(b, x) === 'viskas'))) arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: null, kodelBe: 'Pažymėjote, kad darbas smulkus. Tokio darbo kainos neturime, todėl nieko neatimame.', ikainiai: [] });
    else if (p.elementas) pagalEl.set(p.elementas, [...(pagalEl.get(p.elementas) ?? []), p]);
    else arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: null, kodelBe: naujasButas(b, siemet) && !neDarbas(p) ? TAISO : 'Patikimos kainos neturime. Paprašykite meistro sąmatos ir įrašykite ją apžiūroje.', ikainiai: [] });
  }
  // Elemento kaina be bendro remonto, lygiai tokia, kokia būtų tikrojoje kainoje.
  const visos = remontas({ ...b, bukle: 'tvarkingas', elementai: {} }, ik, siemet, Object.fromEntries([...pagalEl.keys()].map((e) => [e, 'sena']))).eilutes;
  for (const [el, punktai] of pagalEl) {
    const e = visos.find((x) => x.id === el);
    const jau = APIMA[b.bukle]?.includes(el), tikslinti = jau || !e || b.elementai[el] === 'sena' || punktai.some((x) => apimtis(b, x) === 'viskas') ? undefined : punktai.filter((x) => klausiaApimties(x) && apimtis(b, x) === 'nezinau');
    if (tikslinti?.length) { arg.push({ id: el, tekstas: elementoPav(el), punktai, ikainiai: e!.ikainiai, eilute: e, verte: null, tikslinti, gali: { nuo: e!.nuo, iki: e!.iki }, kodelBe: NEZINIA }); continue; }
    arg.push({
      id: el, tekstas: elementoPav(el), punktai, ikainiai: e?.ikainiai ?? [], eilute: jau ? undefined : e,
      verte: !e || jau ? null : { nuo: e.nuo, iki: e.iki },
      kodelBe: jau ? JAU : e ? undefined : 'Šiam būstui netaikoma.',
    });
  }
  arg.sort((x, y) => (y.verte?.iki ?? (y.gali ? 0 : -1)) - (x.verte?.iki ?? (x.gali ? 0 : -1)));
  const s = arg.reduce((a, x) => ({ nuo: a.nuo + (x.verte?.nuo ?? 0), iki: a.iki + (x.verte?.iki ?? 0) }), { nuo: 0, iki: 0 });
  const v = b.panasus.length ? mediana(b.panasus) : null;
  const perDaug = K > 0 && s.iki >= 0.9 * K, zemyn = apvalinti(K - s.nuo) > K ? apvalintiZemyn : (x: number) => x;
  return {
    argumentai: arg, suma: s, perDaug,
    pasiulymas: s.iki > 0 && !perDaug ? {
      id: 'pasiulymas', pav: 'Kiek siūlyti', vnt: '€', nuo: zemyn(Math.max(0, K - s.iki)), iki: zemyn(Math.max(0, K - s.nuo)),
      formule: 'prašoma kaina − apžiūroje rastų ir patvirtintų trūkumų taisymo kaina',
      zingsniai: [{ pav: 'Prašoma kaina', reiksme: euraiTiksliai(K) }, { pav: 'Trūkumų suma', reiksme: intervalas(s) }],
      ikainiai: [...new Set(arg.flatMap((a) => (a.verte ? a.ikainiai : [])))],
      pastaba: 'Mažesnis skaičius, jei visi darbai kainuotų brangiausiai. Pardavėjas gali sakyti, kad kaina jau sumažinta dėl būklės.',
    } : null,
    panasus: v && P && K ? { vidurkis: v, skirtumasProc: ((K / P - v) / v) * 100 } : null,
  };
}

/** Ką rodyti, kai sumos nėra: tas pats ekrane ir PDF. Kviesti tik tada, kai nėra nei specialisto reikalaujančių, nei tikslintinų radinių. */
export function beSumos(b: Bustas, d: Pasiulymas): { pav: string; tekstas: string } {
  const r = rizika(b), beKainos = 'Trūkumų radote, bet nė vieno kainos nežinome. Gavę sąmatas, įrašykite jas apžiūroje.';
  const seni = Object.entries(b.elementai).filter(([, v]) => v === 'sena').map(([k]) => elementoPav(k as Elementas).toLowerCase());
  if (!r.uztenka) return { pav: 'Suma bus po apžiūros', tekstas: `${nebaigta(r)} ${d.argumentai.length ? 'Kol kas rastų trūkumų kainos nežinome.' : 'Pažymėkite, ką radote, ir atsiras suma su įrodymais.'}` };
  if (d.argumentai.length && d.argumentai.every((a) => a.kodelBe === JAU)) return { pav: 'Atskirai siūlyti nėra ko', tekstas: 'Rasti trūkumai jau įskaičiuoti į bendrą remontą, kurį nurodėte. Derėtis galima dėl viso remonto: parodykite meistro sąmatą.' };
  if (d.argumentai.some((a) => a.kodelBe === TAISO)) return { pav: 'Pirma defektai, tada parašas', tekstas: 'Defektus taiso statytojas, todėl nuolaidos už juos neskaičiuojame. Prašykite ištaisyti iki perdavimo akto arba akte įrašykite datą.' };
  if (d.argumentai.length) return { pav: 'Sumos dar nėra', tekstas: beKainos };
  if (seni.length) return { pav: 'Sumos dar nėra', tekstas: `Apžiūroje trūkumų neradote, bet duomenyse pažymėjote, kad sena: ${seni.join(', ')}. Jei tai matyti ir vietoje, apžiūroje spauskite „Blogai“, ir atsiras suma.` };
  return { pav: 'Argumentų nuolaidai neradote', tekstas: 'Trūkumų su kaina apžiūroje nepažymėjote. Derėtis galima ir dėl kainos: palyginkite su panašiais skelbimais tame pačiame rajone.' };
}
