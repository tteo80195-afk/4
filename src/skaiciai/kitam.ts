import type { Atsakymas, Bustas } from '../tipai';
import { punktaiBustui, type Punktas } from '../apziura/punktai';
import { suvienodinti } from './skelbimas';

/** Ko prašyti žmogaus, kuris apžiūrės vietoje mūsų: būtiniausios vietos tokia tvarka, kokia einama per namą. */
export const kitamPunktai = (b: Bustas): Punktas[] => punktaiBustui(b).filter((p) => p.butina);

/** Žinutė, kuriai atsakyti nereikia programos: užtenka parašyti numerį ir žodį. */
export const zinuteKitam = (b: Bustas, p: Punktas[]): string => [
  `Labas! Ar galėtum už mane apžiūrėti ${b.tipas === 'namas' ? 'namą' : 'butą'}${b.vieta ? ` (${b.vieta})` : ''}?`,
  `Prie kiekvieno numerio parašyk vieną žodį: gerai, blogai arba nemačiau. Jei blogai, trumpai kas, ir nufotografuok.`,
  '',
  ...p.map((x, i) => `${i + 1}. ${x.klausimas} ${x.kaip}`),
  '',
  PAVYZDYS,
].join('\n');

const PAVYZDYS = 'Atsakyk taip: 1 gerai, 2 blogai dėmė kampe, 3 nemačiau';
export interface Atsake { nr: number; atsakymas: Atsakymas; pastaba: string }
/** Klausimai sudaryti taip, kad „taip“ reiškia gerai, todėl suprantame ir „taip“ / „ne“. */
const ZODIS: [RegExp, Atsakymas][] = [[/^(?:nema[ct]|nezin|nepat|neaisk|\?)/, 'nematau'], [/^(?:blog|ne$|b$)/, 'blogai'], [/^(?:ger|taip|ok|g$)/, 'gerai']];

export function skaitytiAtsakyma(t: string, kiek: number): Atsake[] {
  // Atsakydami žmonės dažnai palieka visą gautą žinutę: mūsų pavyzdys joje nėra atsakymas.
  t = t.replace(PAVYZDYS, '');
  const f = suvienodinti(t), r = new Map<number, Atsake>();
  const m = [...f.matchAll(/(?:^|[\s,;.])(\d{1,2})\s*[.):\-]*\s*(?:ar\b[^\n?]{0,200}\?\s*[:\-]?\s*)?(gerai|geras|gera|ger|taip|ok|blogai|blogas|bloga|blog|nemaciau|nematau|nemat\w*|nezinau|nezin\w*|nepatikrin\w*|neaisku|ne|g|b|\?)(?![\w])/g)];
  m.forEach((x, i) => {
    const nr = +x[1], g = x.index + x[0].length; if (nr < 1 || nr > kiek) return;
    const galas = Math.min(m[i + 1]?.index ?? t.length, (f.indexOf('\n', g) + 1 || t.length + 1) - 1);
    r.set(nr, { nr, atsakymas: ZODIS.find(([z]) => z.test(x[2]))![1], pastaba: t.slice(g, galas).replace(/^[\s,;:.\-–(]+|[\s,;(]+$/g, '').slice(0, 500) });
  });
  return [...r.values()].sort((a, b) => a.nr - b.nr);
}
