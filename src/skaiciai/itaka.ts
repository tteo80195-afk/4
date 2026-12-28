import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { TIK_ZINIAI } from './ikainiai';
import { truksta } from './kaina';
import { nuomosPalyginimas, skirtumoEilute } from './nuoma';
import { suvestine } from './viskas';

/** Kiek eurų siauresni būtų 10 metų ir nuomos palyginimo ruožai, jei įkainis būtų tiksliai žinomas (imame jo vidurį). */
export interface Itaka { id: string; kaina: number; nuoma: number }

export function itaka(b: Bustas, f: Finansai, ik: Ikainiai, ids = Object.keys(ik), siemet = new Date().getFullYear()): Itaka[] {
  if (truksta(b).length) return [];
  const plotis = (i: { nuo: number; iki: number }) => i.iki - i.nuo;
  const abu = (x: Ikainiai) => { const s = suvestine(b, f, x, siemet); return { k: plotis(s.tk.laikotarpis[10].viso), n: plotis(skirtumoEilute(nuomosPalyginimas(b, f, x, s.tk, 10), 10)) }; };
  const w = abu(ik);
  return ids.filter((id) => ik[id].iki > ik[id].nuo && !TIK_ZINIAI.has(id)).map((id) => {
    const v = (ik[id].nuo + ik[id].iki) / 2, x = abu({ ...ik, [id]: { ...ik[id], nuo: v, iki: v } });
    return { id, kaina: w.k - x.k, nuoma: w.n - x.n };
  }).filter((x) => Math.abs(x.kaina) >= 1 || Math.abs(x.nuoma) >= 1).sort((p, q) => Math.abs(q.kaina) - Math.abs(p.kaina) || Math.abs(q.nuoma) - Math.abs(p.nuoma));
}
