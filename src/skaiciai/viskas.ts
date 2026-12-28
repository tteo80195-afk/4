import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { apziurosPoveikis, rizika } from '../apziura/rizika';
import { sildymasMetams, tikrojiKaina } from './kaina';
import { bankoTestas, bustoMenuo, imokosEilute, liekaGyventi, pagrindas, palukanuEilute } from './paskola';
import { kitaKaina, pasenes, siandien, siandienosData } from './ikainiai';
import { kiekSiulyti } from './derybos';

/** Visi vieno būsto rezultatai iš vienos vietos, kad ekranai, palyginimas ir PDF rodytų tą patį. */
export function suvestine(b: Bustas, f: Finansai, ik: Ikainiai, siemet = new Date().getFullYear(), data = siandienosData()) {
  const pg = pagrindas(b, f, ik);
  const ap = apziurosPoveikis(b, ik);
  const tk = tikrojiKaina(b, ik, siemet, pg.suma, ap.elementai, ap.papildomi, (n) => palukanuEilute(pg, f, n), f.jaunaSeima && f.eile === 'pirmas');
  const riz = rizika(b);
  const imoka = imokosEilute(pg, f.budas, 0, f);
  // Mėnesio suma yra šios dienos, todėl imame šiandien galiojančią kuro kainą, o ne ilgo laikotarpio ruožą.
  const men = (d: string) => { const x = siandien(ik, d); return bustoMenuo(b, x, sildymasMetams(b, x)); };
  const busto = men(data), kuras = b.sildymasMetams ? null : b.sildymas === 'dujos' ? 'en_dujos' : b.sildymas === 'elektra' || b.sildymas === 'siurblys' ? 'en_elektra' : null;
  const nuo = kuras && kitaKaina(ik, kuras, data), energija = kuras ? { pav: kuras === 'en_dujos' ? 'dujų' : 'elektros', nuo, veliau: nuo ? men(nuo) : null, pasenes: pasenes(siandien(ik, data)[kuras], data) } : null;
  return { energija, pg, ap, riz, tk, imoka, busto, lieka: liekaGyventi(f, imoka, busto), siulyti: kiekSiulyti(b, ik, siemet), testas: bankoTestas(pg, f, ik) };
}
export type Suvestine = ReturnType<typeof suvestine>;
