import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { TIK_ZINIAI } from './ikainiai';
import { truksta } from './kaina';
import { nuomosPalyginimas, skirtumoEilute } from './nuoma';
import { suvestine } from './viskas';

/** Kiek eurų siauresni būtų 10 metų ir nuomos palyginimo ruožai, jei įkainis būtų tiksliai žinomas (imame jo vidurį). */
export interface Itaka { id: string; kaina: number; nuoma: number }

type Raktas = 'kaina' | 'nuoma';
const plotis = (i: { nuo: number; iki: number }) => i.iki - i.nuo;
const ruozai = (b: Bustas, f: Finansai, x: Ikainiai, siemet: number) => { const s = suvestine(b, f, x, siemet); return { kaina: plotis(s.tk.laikotarpis[10].viso), nuoma: plotis(skirtumoEilute(nuomosPalyginimas(b, f, x, s.tk, 10), 10)) }; };
const vidurys = (ik: Ikainiai, ids: string[]): Ikainiai => { const k = { ...ik }; for (const id of ids) { const v = (ik[id].nuo + ik[id].iki) / 2; k[id] = { ...ik[id], nuo: v, iki: v }; } return k; };
const svyruoja = (ik: Ikainiai, id: string) => ik[id].iki > ik[id].nuo && !TIK_ZINIAI.has(id);

export function itaka(b: Bustas, f: Finansai, ik: Ikainiai, ids = Object.keys(ik), siemet = new Date().getFullYear()): Itaka[] {
  if (truksta(b).length) return [];
  const w = ruozai(b, f, ik, siemet);
  return ids.filter((id) => svyruoja(ik, id)).map((id) => { const x = ruozai(b, f, vidurys(ik, [id]), siemet); return { id, kaina: w.kaina - x.kaina, nuoma: w.nuoma - x.nuoma }; })
    .filter((x) => Math.abs(x.kaina) >= 1 || Math.abs(x.nuoma) >= 1).sort((p, q) => Math.abs(q.kaina) - Math.abs(p.kaina) || Math.abs(q.nuoma) - Math.abs(p.nuoma));
}

/** Kiek viso skirtumo tarp palankaus ir blogo atvejo ateina iš mūsų prielaidų, o ne iš šaltinių ar būsto nežinomybių. */
export function prielaiduDalis(b: Bustas, f: Finansai, ik: Ikainiai, kas: Raktas, siemet = new Date().getFullYear()) {
  const ids = Object.keys(ik).filter((id) => ik[id].prielaida && svyruoja(ik, id)), viso = ruozai(b, f, ik, siemet)[kas];
  return { viso, prielaidos: Math.max(0, viso - ruozai(b, f, vidurys(ik, ids), siemet)[kas]), sarasas: itaka(b, f, ik, ids, siemet).map((x) => ({ id: x.id, eur: x[kas] })).filter((x) => x.eur >= 50).sort((p, q) => q.eur - p.eur) };
}
