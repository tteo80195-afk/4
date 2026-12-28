import type { Bustas, Eilute, Elementas, Ikainiai, Intervalas } from '../tipai';
import type { Punktas } from '../apziura/punktai';
import { apimtis, darboEilute, ieinaIDidesni, klausiaApimties, rizika } from '../apziura/rizika';
import { euraiTiksliai, intervalas } from './formatas';
import { APIMA, remontas, elementoPav } from './kaina';

export interface Argumentas {
  id: string;
  /** Kas rasta */
  tekstas: string;
  punktai: Punktas[];
  /** null: kainos nežinome, reikia sąmatos arba specialisto */
  verte: Intervalas | null;
  kodelBe?: string;
  ikainiai: string[];
  eilute?: Eilute;
}
export interface Pasiulymas { argumentai: Argumentas[]; suma: Intervalas; pasiulymas: Eilute | null; panasus: { vidurkis: number; skirtumasProc: number } | null }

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
  for (const p of blogi) {
    const s = b.apziura[p.id]?.samata;
    if (s && !(p.elementas && APIMA[b.bukle]?.includes(p.elementas))) {
      const e: Eilute = { id: p.id, pav: p.radinys, vnt: '€', nuo: s, iki: s, formule: 'jūsų įrašyta meistro sąmata', zingsniai: [], ikainiai: [] };
      arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: { nuo: s, iki: s }, ikainiai: [], eilute: e });
    } else if (p.svoris === 3) arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: null, kodelBe: 'Sustokite: kainą gali pasakyti tik specialistas. Įrašykite jo sąmatą apžiūroje.', ikainiai: [] });
    else if (klausiaApimties(p) && p.darbas && apimtis(b, p) !== 'smulku') { const e = darboEilute(p, ik, apimtis(b, p)); arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: { nuo: e.nuo, iki: e.iki }, ikainiai: e.ikainiai, eilute: e }); }
    else if (p.elementas && p.darbas && !ieinaIDidesni(b, p, blogi) && !APIMA[b.bukle]?.includes(p.elementas!)) { const e = darboEilute(p, ik); arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: { nuo: e.nuo, iki: e.iki }, ikainiai: e.ikainiai, eilute: e }); }
    else if (p.elementas && suSamata.has(p.elementas)) arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: null, kodelBe: 'Įeina į sąmatą, kurią jau įrašėte tam pačiam darbui.', ikainiai: [] });
    else if (klausiaApimties(p) && apimtis(b, p) === 'smulku') arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: null, kodelBe: 'Pažymėjote, kad darbas smulkus. Tokio darbo kainos neturime, todėl nieko neatimame.', ikainiai: [] });
    else if (p.elementas) pagalEl.set(p.elementas, [...(pagalEl.get(p.elementas) ?? []), p]);
    else arg.push({ id: p.id, tekstas: p.radinys, punktai: [p], verte: null, kodelBe: 'Patikimos kainos neturime. Paprašykite meistro sąmatos ir įrašykite ją apžiūroje.', ikainiai: [] });
  }
  // Elemento kaina be bendro remonto, lygiai tokia, kokia būtų tikrojoje kainoje.
  const visos = remontas({ ...b, bukle: 'tvarkingas', elementai: {} }, ik, siemet, Object.fromEntries([...pagalEl].map(([e, p]) => [e, p.some((x) => apimtis(b, x) === 'viskas') ? 'sena' : 'gali']))).eilutes;
  for (const [el, punktai] of pagalEl) {
    const e = visos.find((x) => x.id === el);
    const jau = APIMA[b.bukle]?.includes(el);
    arg.push({
      id: el, tekstas: elementoPav(el), punktai, ikainiai: e?.ikainiai ?? [], eilute: jau ? undefined : e,
      verte: !e || jau ? null : { nuo: e.nuo, iki: e.iki },
      kodelBe: jau ? 'Jau įskaičiuota į bendrą remontą, kurį nurodėte duomenyse, todėl antrą kartą neatimame.' : e ? undefined : 'Šiam būstui netaikoma.',
    });
  }
  arg.sort((x, y) => (y.verte?.iki ?? -1) - (x.verte?.iki ?? -1));
  const s = arg.reduce((a, x) => ({ nuo: a.nuo + (x.verte?.nuo ?? 0), iki: a.iki + (x.verte?.iki ?? 0) }), { nuo: 0, iki: 0 });
  const v = b.panasus.length ? mediana(b.panasus) : null;
  return {
    argumentai: arg, suma: s,
    pasiulymas: s.iki > 0 ? {
      id: 'pasiulymas', pav: 'Kiek siūlyti', vnt: '€', nuo: Math.max(0, K - s.iki), iki: Math.max(0, K - s.nuo),
      formule: 'prašoma kaina − apžiūroje rastų trūkumų taisymo kaina',
      zingsniai: [{ pav: 'Prašoma kaina', reiksme: euraiTiksliai(K) }, { pav: 'Trūkumų suma', reiksme: intervalas(s) }],
      ikainiai: [...new Set(arg.flatMap((a) => (a.verte ? a.ikainiai : [])))],
      pastaba: 'Mažesnis skaičius, jei visi darbai kainuotų brangiausiai. Pardavėjas gali sakyti, kad kaina jau sumažinta dėl būklės.',
    } : null,
    panasus: v && P && K ? { vidurkis: v, skirtumasProc: ((K / P - v) / v) * 100 } : null,
  };
}
