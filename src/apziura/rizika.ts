import type { Apimtis, Bustas, Eilute, ElementoBusena, Elementas, Ikainiai } from '../tipai';
import { APIMA, elementaiPagalTipa } from '../skaiciai/kaina';
import { daiktas } from './vardai';
import { dokumentinis, neDarbas, punktaiBustui, visiPunktai, type Punktas } from './punktai';

/** Darbo apimtis svarbi tik ten, kur turime viso elemento kainą. */
export const apimtis = (b: Bustas, p: Punktas): Apimtis => b.apziura[p.id]?.apimtis ?? 'nezinau';
export const klausiaApimties = (p: Punktas) => !!p.elementas !== !!p.darbas && p.svoris < 3;
/** Smulkus darbas (nuotėkio relė) atskirai neskaičiuojamas, jei vis tiek keisime visą elementą. */
export const ieinaIDidesni = (b: Bustas, p: Punktas, blogi: Punktas[]) => blogi.some((x) => x !== p && !x.darbas && x.elementas === p.elementas && (b.apziura[x.id]?.samata || apimtis(b, x) !== 'smulku'));

export type Lygis = 'neaisku' | 'maza' | 'vidutine' | 'didele';
export interface Rizika {
  lygis: Lygis; pav: string; kodel: string;
  /** Ar pamatyta tiek, kad apie būstą jau galima daryti išvadą: ta pati riba visuose ekranuose ir PDF */
  uztenka: boolean;
  /** Žalia tik pamačius visas būtiniausias vietas */
  spalva: 'gerai' | 'blogai' | '';
  /** Pamatyta (gerai arba blogai); „nematau“ nėra patikrinta */
  patikrinta: number; viso: number; butinu: number; butinuPatikrinta: number;
  blogi: Punktas[]; nematyti: Punktas[]; neatsakyti: Punktas[];
}

const maz = (t: string) => t[0].toLowerCase() + t.slice(1);
/** Ko apžiūra neparodo ir ko savininkas dar nepasakė: seno namo elektra ir vamzdžiai. */
function koNezinome(b: Bustas): string {
  const el = ([['elektra', 'elektra'], ['vamzdynai', 'vamzdžiai']] as const).filter(([e]) => (b.elementai[e] ?? 'nezinoma') === 'nezinoma' && !['taip', 'ne'].includes(b.savininkas?.[e]?.keista ?? '') && (!b.metai || b.metai < 1996)).map(([, x]) => x);
  return el.length ? ` Iš savininko dar nežinome, ar keista: ${el.join(', ')}.` : '';
}
/** „Apžiūra dar nebaigta: būtiniausių vietų pamatėte 1 iš 11.“ */
export const nebaigta = (r: Rizika) => `Apžiūra dar nebaigta: būtiniausių vietų pamatėte ${r.butinuPatikrinta} iš ${r.butinu}.`;

/** Kiek būtiniausių vietų reikia pamatyti išvadai. Bent trijų: iš pažymėtų „Čia to nėra“ išvados nedarome. */
const reikia = (butinu: number) => Math.max(3, Math.ceil(butinu * 0.7));

export function rizika(b: Bustas): Rizika {
  const r = vertinti(b);
  return { ...r, uztenka: r.butinuPatikrinta >= reikia(r.butinu), spalva: r.lygis === 'didele' ? 'blogai' : r.lygis === 'maza' && r.butinuPatikrinta === r.butinu ? 'gerai' : '' };
}
function vertinti(b: Bustas): Omit<Rizika, 'uztenka' | 'spalva'> {
  const p = punktaiBustui(b), at = (x: Punktas) => b.apziura[x.id]?.atsakymas;
  const pagal = (a: string | undefined) => p.filter((x) => at(x) === a).sort((c, d) => d.svoris - c.svoris);
  const matyta = (x: Punktas) => at(x) === 'gerai' || at(x) === 'blogai';
  // Duomenyse parašyta, kad servituto nėra: tai tas pats radinys, nors apžiūroje dar neatsakyta.
  const isDuomenu = p.filter((x) => x.id === 'kelias_t' && b.kelias === 'privatus' && !['gerai', 'blogai'].includes(at(x)!));
  const blogi = [...isDuomenu, ...pagal('blogai')], but = p.filter((x) => x.butina);
  const r = {
    blogi, nematyti: pagal('nematau').filter((x) => !isDuomenu.includes(x)), neatsakyti: pagal(undefined).filter((x) => !isDuomenu.includes(x)), viso: p.length, patikrinta: p.filter(matyta).length,
    butinu: but.length, butinuPatikrinta: but.filter(matyta).length,
  };
  const rimti = blogi.filter((x) => x.svoris === 3), taskai = blogi.reduce((a, x) => a + (klausiaApimties(x) && apimtis(b, x) === 'smulku' ? 1 : x.svoris), 0);
  // Rimtas radinys svarbus iš karto; gerą išvadą leidžiame tik pamačius daugumą būtiniausių vietų.
  if (rimti.length && rimti.every(dokumentinis)) return { ...r, lygis: 'didele', pav: 'Sustokite: pirma dokumentai', kodel: `${rimti[0].radinys}. Avanso nemokėkite, kol tai nesutvarkyta.` };
  if (rimti.length) return { ...r, lygis: 'didele', pav: 'Sustokite: reikia specialisto', kodel: `${rimti[0].radinys}. Avanso nemokėkite, kol specialistas neįvertino.` };
  if (taskai >= 10) return { ...r, lygis: 'didele', pav: 'Didelė rizika', kodel: 'Rimtų požymių nėra, bet trūkumų daug, kartu jie kainuos brangiai.' };
  if (r.butinuPatikrinta < reikia(r.butinu)) return { ...r, lygis: 'neaisku', pav: 'Dar per anksti spręsti', kodel: `Būtiniausių vietų pamatėte ${r.butinuPatikrinta} iš ${r.butinu}. Išvadai reikia bent ${reikia(r.butinu)}.` };
  if (taskai >= 3) return { ...r, lygis: 'vidutine', pav: 'Vidutinė rizika', kodel: 'Yra ką taisyti. Tai argumentai derybose.' };
  const liko = but.filter((x) => !matyta(x)).map((x) => maz(daiktas(x, b.tipas === 'namas').split(':')[0]));
  return { ...r, lygis: 'maza', pav: 'Rimtų trūkumų nematėte', kodel: `${liko.length ? `Dar nematėte: ${liko.slice(0, 3).join(', ')}${liko.length > 3 ? ` ir dar ${liko.length - 3}` : ''}.` : 'Pamatėte visas būtiniausias vietas, bet paslėptų dalykų apžiūra neparodo.'}${koNezinome(b)}` };
}

/** Kaip apžiūra pakeičia tikrąją kainą: seni elementai ir žmogaus įrašytos meistrų sąmatos. Savo kainų neišgalvojame. */
export function apziurosPoveikis(b: Bustas, ik: Ikainiai): { elementai: Partial<Record<Elementas, ElementoBusena>>; papildomi: Eilute[]; beKainos: Punktas[] } {
  const elementai: Partial<Record<Elementas, ElementoBusena>> = {};
  const papildomi: Eilute[] = [], beKainos: Punktas[] = [], gali = elementaiPagalTipa(b.tipas), sum = new Set<Elementas>();
  const { blogi } = rizika(b);
  for (const p of blogi) {
    const s = b.apziura[p.id]?.samata, el = p.elementas;
    if (s && el && APIMA[b.bukle]?.includes(el)) continue; // jau yra bendrame remonte
    if (s && el && b.bukle === 'nezinoma' && !b.remontoSamata && APIMA.kapitalinis!.includes(el)) continue; // blogame gale jau yra, palankų pakelia remontas()
    if (s && p.darbas && el && ieinaIDidesni(b, p, blogi) && blogi.some((x) => x !== p && !x.darbas && x.elementas === el && b.apziura[x.id]?.samata)) continue; // relė jau įeina į visos elektros sąmatą
    if (s) {
      papildomi.push({ id: `samata_${p.id}`, pav: p.radinys, vnt: '€', nuo: s, iki: s, formule: 'jūsų įrašyta meistro sąmata', zingsniai: [{ pav: 'Iš apžiūros', reiksme: p.klausimas }], ikainiai: [] });
      if (el && !p.darbas) sum.add(el); // sąmata pakeičia mūsų ruožą
    } else if (p.darbas && !p.elementas) { const a = apimtis(b, p); if (a === 'smulku') beKainos.push(p); else papildomi.push(darboEilute(p, ik, a)); }
    else if (p.darbas) { if ((b.bukle !== 'nezinoma' || b.remontoSamata) && !APIMA[b.bukle]?.includes(el!) && !ieinaIDidesni(b, p, blogi)) papildomi.push(darboEilute(p, ik)); }
    else if (el && gali.includes(el)) {
      const a = apimtis(b, p);
      if (a === 'smulku') { if (!blogi.some((x) => x !== p && !x.darbas && x.elementas === el && (b.apziura[x.id]?.samata || apimtis(b, x) === 'viskas'))) beKainos.push(p); }
      else if (a === 'viskas') elementai[el] = 'sena';
      else elementai[el] ??= b.elementai[el] === 'sena' ? 'sena' : 'gali'; // radinys negali atpiginti to, ką pats pavadinote senu
    } else if (!neDarbas(p)) beKainos.push(p);
  }
  for (const el of sum) elementai[el] = 'pakeista';
  // Patys pamatėte, kad tvarkinga: keisti dabar nereikia. Žmogaus įrašas duomenyse svarbiau.
  for (const el of gali) {
    // Visas sąrašas: be palėpės stogo iš vidaus nematėte, todėl vien „Čia to nėra“ jo tvarkingu nepadaro.
    const p = visiPunktai(b).filter((x) => x.elementas === el && x.irodo);
    if (p.length && !elementai[el] && (b.elementai[el] ?? 'nezinoma') === 'nezinoma' && p.every((x) => { const r = b.apziura[x.id]; return r?.atsakymas === 'gerai' || (r?.atsakymas === 'blogai' && r.apimtis === 'smulku'); })) elementai[el] = 'tvarkinga';
  }
  return { elementai, papildomi, beKainos };
}
export const darboEilute = (p: Punktas, ik: Ikainiai, a: Apimtis = 'viskas'): Eilute => ({ id: `darbas_${p.id}`, pav: p.radinys, vnt: '€', nuo: a === 'nezinau' ? 0 : ik[p.darbas!].nuo, iki: ik[p.darbas!].iki, formule: 'viena suma už darbą su medžiagomis', zingsniai: [{ pav: 'Iš apžiūros', reiksme: p.klausimas }, { pav: 'Darbas', reiksme: ik[p.darbas!].pavadinimas }, ...(a === 'nezinau' ? [{ pav: 'Kiek darbo', reiksme: 'nežinoma: palankiu atveju 0 €' }] : [])], ikainiai: [p.darbas!] });
