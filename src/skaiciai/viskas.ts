import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { apziurosPoveikis, rizika } from '../apziura/rizika';
import { sildymasMetams, tikrojiKaina } from './kaina';
import { bankoTestas, bustoMenuo, imokosEilute, liekaGyventi, pagrindas, palukanuEilute } from './paskola';
import { kiekSiulyti } from './derybos';

/** Visi vieno būsto rezultatai iš vienos vietos, kad ekranai, palyginimas ir PDF rodytų tą patį. */
export function suvestine(b: Bustas, f: Finansai, ik: Ikainiai, siemet = new Date().getFullYear()) {
  const pg = pagrindas(b, f, ik);
  const ap = apziurosPoveikis(b, ik);
  const tk = tikrojiKaina(b, ik, siemet, pg.suma, ap.elementai, ap.papildomi, (n) => palukanuEilute(pg, f, n), f.jaunaSeima && f.eile === 'pirmas');
  const riz = rizika(b);
  const imoka = imokosEilute(pg, f.budas, 0, f);
  const busto = bustoMenuo(b, ik, sildymasMetams(b, ik));
  return { pg, ap, riz, tk, imoka, busto, lieka: liekaGyventi(f, imoka, busto), siulyti: kiekSiulyti(b, ik, siemet), testas: bankoTestas(pg, f, ik) };
}
export type Suvestine = ReturnType<typeof suvestine>;
