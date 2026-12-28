import type { Bustas, Eilute, Finansai, Ikainiai } from '../tipai';
import { apziurosPoveikis, rizika } from '../apziura/rizika';
import { sildymasMetams, tikrojiKaina } from './kaina';
import { bankoTestas, bustoMenuo, imokosEilute, liekaGyventi, pagrindas, palukanuEilute } from './paskola';
import { kitaKaina, pasenes, siandien, siandienosData } from './ikainiai';
import { euraiTiksliai, intervalas } from './formatas';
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
/** Kiek savų pinigų reikia iki sandorio: įnašas ir pirkimo išlaidos. Remontas ateina vėliau, todėl jis atskirai. */
export const saviSandoriui = (s: Suvestine): Eilute => ({ id: 'savi', pav: 'Savų pinigų sandoriui', vnt: '€', nuo: s.tk.kaina - s.pg.suma + s.tk.pirkimas.nuo, iki: s.tk.kaina - s.pg.suma + s.tk.pirkimas.iki, formule: s.pg.suma ? 'įnašas + pirkimo išlaidos' : 'visa kaina + pirkimo išlaidos',
  zingsniai: [{ pav: s.pg.suma ? 'Įnašas' : 'Kaina', reiksme: euraiTiksliai(s.tk.kaina - s.pg.suma) }, { pav: 'Pirkimo išlaidos', reiksme: intervalas(s.tk.pirkimas) }], ikainiai: [...new Set(s.tk.pirkimas.eilutes.flatMap((e) => e.ikainiai))], pastaba: `Remontas čia neįskaičiuotas: jam dar ${intervalas(s.tk.remontas)}.` });
/** Ar užteks savų pinigų. „Telpa į banko ribą“ dar nereiškia, kad liks remontui. */
export function arUzteks(s: Suvestine, turiu: number | null): { lygis: 'gerai' | 'blogai' | 'pilk'; tekstas: string; trumpai: string } | null {
  if (turiu === null) return null;
  const sv = saviSandoriui(s), viso = { nuo: s.tk.isKarto.nuo - s.pg.suma, iki: s.tk.isKarto.iki - s.pg.suma }, T = euraiTiksliai(turiu), po = { nuo: Math.max(0, turiu - sv.iki), iki: Math.max(0, turiu - sv.nuo) }, reikes = { nuo: viso.nuo - sv.nuo, iki: viso.iki - sv.iki };
  const kam = s.tk.sklypas && s.tk.sklypas.iki > 0 ? 'remontui ir sklypui' : 'remontui';
  if (turiu < sv.nuo) return { lygis: 'blogai', trumpai: `Sandoriui trūksta ${intervalas({ nuo: sv.nuo - turiu, iki: sv.iki - turiu })} savų pinigų`, tekstas: `Turite ${T}, o vien sandoriui reikia ${intervalas(sv)}. Dar ${kam} gali reikėti ${intervalas(reikes)}.` };
  if (turiu >= viso.iki) return { lygis: 'gerai', trumpai: 'Savų pinigų užtenka', tekstas: `Turite ${T}: užtenka sandoriui ir ${kam} net blogu atveju.` };
  const l = turiu < sv.iki ? 'sandoriui užteks tik palankiu atveju' : `po sandorio liks ${intervalas(po)}`;
  return { lygis: turiu < viso.nuo ? 'blogai' : 'pilk', trumpai: turiu < viso.nuo ? `Savų pinigų ${kam} neužteks: trūks ${intervalas({ nuo: viso.nuo - turiu, iki: viso.iki - turiu })}` : `Savų pinigų ${kam} blogu atveju trūktų ${euraiTiksliai(Math.ceil((viso.iki - turiu) / 500) * 500)}`, tekstas: `Turite ${T}: ${l}, o ${kam} gali reikėti ${intervalas(reikes)}.` };
}
/** Kas labiausiai platina ruožą: iki dviejų didžiausių eilučių, kai jų tikrai daug. */
export function kasPlatina(s: Suvestine): Eilute[] {
  const pl = (e: { nuo: number; iki: number }) => e.iki - e.nuo, e = [...s.tk.remontas.eilutes, ...(s.tk.sklypas?.eilutes ?? [])].sort((x, y) => pl(y) - pl(x));
  return pl(s.tk.isKarto) < s.tk.kaina * 0.08 ? [] : e.slice(0, 2).filter((x) => pl(x) >= pl(s.tk.isKarto) * 0.15);
}
export type Suvestine = ReturnType<typeof suvestine>;
