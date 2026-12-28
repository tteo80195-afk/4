import type { Bustas, Intervalas } from '../tipai';
import type { Suvestine } from './viskas';

/** Ko nežinome apie būstą ir kas dėl to platina ruožą. Svarbiausi pirmi. */
export function neaiskumai(b: Bustas, s: Suvestine): string[] {
  const n: string[] = [];
  if (b.bukle === 'nezinoma') n.push('kokia būklė');
  if (!b.metai) n.push('statybos metai');
  if (!s.riz.uztenka) n.push('apžiūros rezultatai');
  if (s.riz.patikrinta) for (const p of s.riz.nematyti) n.push(p.klausimas[0].toLowerCase() + p.klausimas.slice(1).replace(/\?$/, ''));
  if (!b.sildymasMetams && !b.kwhM2 && b.klase === 'nezinoma') n.push('šildymo sąskaitos');
  if (b.tipas === 'butas') {
    if (b.bendrijosSkola === null) n.push('bendrijos skolos');
    if (b.bendrijosMokestis === null) n.push('mokestis bendrijai');
    if (b.renovuotas === 'nezinoma' && !!b.metai && b.metai < 1993) n.push('ar namas renovuotas');
  }
  if (b.tipas === 'namas') {
    if (b.nuoteku === 'nezinoma') n.push('kur teka nuotekos');
    if (b.vanduo === 'nezinoma') n.push('iš kur vanduo');
    if (b.uzbaigta === 'nezinoma') n.push('ar statyba registre baigta');
    if (b.kelias === 'nezinoma') n.push('kam priklauso kelias iki sklypo');
    if (b.matavimai === 'nezinoma') n.push('ar sklypo matavimai kadastriniai');
  }
  for (const p of s.ap.beKainos) n.push(`sąmata: ${p.radinys.toLowerCase()}`);
  return n;
}

export interface Isvada { aisku: boolean; pigiausias: number | null; persidengia: number[] }
/** Pigiausią skelbiame tik tada, kai jo blogas atvejis pigesnis už visų kitų palankų atvejį. */
export function palyginti(x: Intervalas[]): Isvada {
  if (x.length < 2) return { aisku: false, pigiausias: null, persidengia: [] };
  let m = 0;
  x.forEach((i, k) => { if (i.nuo + i.iki < x[m].nuo + x[m].iki) m = k; });
  const persidengia = x.map((_, k) => k).filter((k) => k !== m && x[k].nuo <= x[m].iki);
  return { aisku: persidengia.length === 0, pigiausias: m, persidengia };
}
