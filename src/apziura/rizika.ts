import type { Bustas, Eilute, ElementoBusena, Elementas } from '../tipai';
import { APIMA, elementaiPagalTipa } from '../skaiciai/kaina';
import { punktaiBustui, type Punktas } from './punktai';

export type Lygis = 'neaisku' | 'maza' | 'vidutine' | 'didele';
export interface Rizika {
  lygis: Lygis; pav: string; kodel: string;
  /** Pamatyta (gerai arba blogai); „nematau“ nėra patikrinta */
  patikrinta: number; viso: number; butinu: number; butinuPatikrinta: number;
  blogi: Punktas[]; nematyti: Punktas[]; neatsakyti: Punktas[];
}

export function rizika(b: Bustas): Rizika {
  const p = punktaiBustui(b), at = (x: Punktas) => b.apziura[x.id]?.atsakymas;
  const pagal = (a: string | undefined) => p.filter((x) => at(x) === a).sort((c, d) => d.svoris - c.svoris);
  const matyta = (x: Punktas) => at(x) === 'gerai' || at(x) === 'blogai';
  const blogi = pagal('blogai'), but = p.filter((x) => x.butina);
  const r = {
    blogi, nematyti: pagal('nematau'), neatsakyti: pagal(undefined), viso: p.length, patikrinta: p.filter(matyta).length,
    butinu: but.length, butinuPatikrinta: but.filter(matyta).length,
  };
  const rimti = blogi.filter((x) => x.svoris === 3), taskai = blogi.reduce((a, x) => a + x.svoris, 0);
  // Rimtas radinys svarbus iš karto; gerą išvadą leidžiame tik pamačius daugumą būtiniausių vietų.
  if (rimti.length) return { ...r, lygis: 'didele', pav: 'Sustokite: reikia specialisto', kodel: `${rimti[0].radinys}. Avanso nemokėkite, kol specialistas neįvertino.` };
  if (taskai >= 10) return { ...r, lygis: 'didele', pav: 'Didelė rizika', kodel: 'Rimtų požymių nėra, bet trūkumų daug, kartu jie kainuos brangiai.' };
  if (r.butinuPatikrinta < r.butinu * 0.7) return { ...r, lygis: 'neaisku', pav: 'Dar per anksti spręsti', kodel: `Pamatėte ${r.butinuPatikrinta} iš ${r.butinu} būtiniausių vietų. Išvadai reikia bent ${Math.ceil(r.butinu * 0.7)}.` };
  if (taskai >= 3) return { ...r, lygis: 'vidutine', pav: 'Vidutinė rizika', kodel: 'Yra ką taisyti. Tai argumentai derybose.' };
  return { ...r, lygis: 'maza', pav: 'Maža rizika', kodel: 'Rimtų trūkumų nepastebėjote. Paslėptų dalykų apžiūra neparodo.' };
}

/** Kaip apžiūra pakeičia tikrąją kainą: seni elementai ir žmogaus įrašytos meistrų sąmatos. Savo kainų neišgalvojame. */
export function apziurosPoveikis(b: Bustas): { elementai: Partial<Record<Elementas, ElementoBusena>>; papildomi: Eilute[]; beKainos: Punktas[] } {
  const elementai: Partial<Record<Elementas, ElementoBusena>> = {};
  const papildomi: Eilute[] = [], beKainos: Punktas[] = [], gali = elementaiPagalTipa(b.tipas);
  for (const p of rizika(b).blogi) {
    const s = b.apziura[p.id]?.samata;
    if (s && p.elementas && APIMA[b.bukle]?.includes(p.elementas)) continue; // jau yra bendrame remonte
    if (s) {
      papildomi.push({ id: `samata_${p.id}`, pav: p.radinys, vnt: '€', nuo: s, iki: s, formule: 'jūsų įrašyta meistro sąmata', zingsniai: [{ pav: 'Iš apžiūros', reiksme: p.klausimas }], ikainiai: [] });
      if (p.elementas) elementai[p.elementas] = 'pakeista'; // sąmata pakeičia mūsų ruožą
    } else if (p.elementas && gali.includes(p.elementas)) elementai[p.elementas] ??= 'sena';
    else beKainos.push(p);
  }
  return { elementai, papildomi, beKainos };
}
