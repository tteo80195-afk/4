import type { Bustas, Elementas, ElementoBusena, Ikainiai, SavininkoZodis } from '../tipai';
import { NUMATYTIEJI } from './ikainiai';
import { elementaiPagalTipa } from './kaina';

/** Ko verta paklausti savininko vietoje: ar jau keista ir kada. */
export const KEISTA: Partial<Record<Elementas, { klausimas: string; trumpai: string; darbu: string }>> = {
  elektra: { klausimas: 'Ar elektros laidai jau keisti?', trumpai: 'elektros laidai', darbu: 'elektros' },
  vamzdynai: { klausimas: 'Ar vamzdžiai jau keisti?', trumpai: 'vamzdžiai', darbu: 'vamzdžių keitimo' },
  langai: { klausimas: 'Ar langai jau keisti?', trumpai: 'langai', darbu: 'langų keitimo' },
  vonia: { klausimas: 'Ar vonia jau remontuota?', trumpai: 'vonia', darbu: 'vonios' },
  stogas: { klausimas: 'Ar stogo danga jau keista?', trumpai: 'stogo danga', darbu: 'stogo' },
  katilas: { klausimas: 'Ar šildymo įrenginys jau keistas?', trumpai: 'šildymo įrenginys', darbu: 'šildymo įrenginio keitimo' },
};
/** Naujame name „ar jau keista“ neklausiame: klausimas prasmingas tik pasiekus trumpiausią to daikto tarnavimo laiką. Jau įrašytas atsakymas lieka. */
export const klausiaSavininko = (b: Bustas, siemet = new Date().getFullYear()): Elementas[] => elementaiPagalTipa(b.tipas).filter((e) => KEISTA[e] && !(e === 'katilas' && b.sildymas === 'centrinis')
  && (!b.metai || siemet - b.metai >= NUMATYTIEJI[`trukme_${e}`].nuo || !!b.savininkas?.[e]));

const tinka = (m: number | null | undefined, siemet: number): m is number => !!m && m >= 1900 && m <= siemet;
/** Savininko žodis pagal amžių virsta būsena. Be metų nežinome, ar pakeista vakar, ar prieš 40 metų, todėl nieko nekeičiame. */
export function savininkoBusena(el: Elementas, z: SavininkoZodis, b: Bustas, ik: Ikainiai, siemet = new Date().getFullYear()): ElementoBusena {
  const m = z.keista === 'taip' ? z.metai : z.keista === 'ne' ? b.metai : null, t = ik[`trukme_${el}`];
  if (!tinka(m, siemet)) return 'nezinoma';
  const a = siemet - m;
  return a >= t.iki ? 'sena' : z.keista === 'taip' && a < t.nuo ? 'pakeista' : 'nezinoma';
}
/** Ranka duomenyse įrašyta būsena lieka, kol savininko žodis nieko nepasako, ir grįžta, kai žodis atšaukiamas. */
export function irasytiZodi(b: Bustas, el: Elementas, z: SavininkoZodis | null, ik: Ikainiai, siemet?: number): Partial<Bustas> {
  const savininkas = { ...b.savininkas }, elementai = { ...b.elementai };
  const z0 = b.savininkas?.[el], buvo = z0 ? z0.buvo ?? null : b.elementai[el] ?? null;
  if (z) savininkas[el] = { ...z, buvo }; else delete savininkas[el];
  const s = z ? savininkoBusena(el, z, b, ik, siemet) : 'nezinoma';
  if (s !== 'nezinoma') elementai[el] = s; else if (buvo) elementai[el] = buvo; else delete elementai[el];
  return { savininkas, elementai };
}
/** Pataisius statybos metus, „nekeista“ reiškia kitą amžių. Ranka pakeistų būsenų neliečiame. */
export function poMetuPakeitimo(senas: Bustas, b: Bustas, ik: Ikainiai, siemet?: number): Bustas {
  if (senas.metai === b.metai || !b.savininkas) return b;
  for (const [el, z] of Object.entries(b.savininkas) as [Elementas, SavininkoZodis][]) {
    const s = savininkoBusena(el, z, senas, ik, siemet), dabar = s === 'nezinoma' ? z.buvo ?? undefined : s;
    if (z.keista === 'ne' && b.elementai[el] === dabar) b = { ...b, ...irasytiZodi(b, el, z, ik, siemet) };
  }
  return b;
}
const G: Partial<Record<Elementas, string>> = { elektra: 'keisti', vamzdynai: 'keisti', langai: 'keisti', vonia: 'remontuota', stogas: 'keista', katilas: 'keistas' };
/** „elektros laidai keisti 2019 m.“ */
export const zodziai = (b: Bustas): { el: Elementas; tekstas: string; darbu: string; metai: number | null }[] => klausiaSavininko(b).filter((e) => b.savininkas?.[e]?.keista === 'taip')
  .map((el) => { const m = tinka(b.savininkas![el]!.metai, new Date().getFullYear()) ? b.savininkas![el]!.metai! : null; return { el, metai: m, darbu: KEISTA[el]!.darbu, tekstas: `${KEISTA[el]!.trumpai} ${G[el]}${m ? ` ${m} m.` : ', metų nepasakė'}` }; });
