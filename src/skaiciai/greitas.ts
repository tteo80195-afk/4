import type { Bustas, Eilute, Finansai, Ikainiai, Intervalas } from '../tipai';
import { naujasBustas } from '../duomenys/saugykla';
import { euraiTiksliai, intervalas, tikslus } from './formatas';
import { naudotiIkainiai } from './nuosprendis';
import { siaurinimai } from './siaurina';
import { suvestine } from './viskas';

export type Laikas = 'iki1960' | 'nuo1960' | 'nuo1993' | 'nuo2014' | 'nezinau';
export interface Greiti { tipas: Bustas['tipas']; kaina: number | null; plotas: number | null; laikas: Laikas; bukle: Bustas['bukle'] }
export const LAIKAI: [Laikas, string][] = [['iki1960', 'Iki 1959'], ['nuo1960', '1960–1992'], ['nuo1993', '1993–2013'], ['nuo2014', 'Nuo 2014'], ['nezinau', 'Nežinau']];

/** Tikslių metų nežinome, todėl skaičiuojame su abiem laikotarpio galais ir paliekame platesnį ruožą. */
const galai = (l: Laikas, siemet: number): (number | null)[] => ({ iki1960: [1900, 1959], nuo1960: [1960, 1992], nuo1993: [1993, 2013], nuo2014: [2014, siemet], nezinau: [null] } as const)[l].slice();
/** „89“ ir „89,5“ yra tūkstančiai, „89 000“ jau eurai. */
export const isTukst = (n: number | null) => (n === null ? null : n >= 3000 ? n : Math.round(n * 1000));

const apimti = (x: Intervalas[]) => ({ nuo: Math.min(...x.map((i) => i.nuo)), iki: Math.max(...x.map((i) => i.iki)) });

export function greitasAtsakymas(g: Greiti, f: Finansai, ik: Ikainiai, siemet = new Date().getFullYear()) {
  if (!g.kaina || !g.plotas) return null;
  const b = galai(g.laikas, siemet).map((metai) => naujasBustas({ tipas: g.tipas, kaina: g.kaina, plotas: g.plotas, bukle: g.bukle, metai }));
  const s = b.map((x) => suvestine(x, f, ik, siemet)), pg = s[0].pg;
  const pirkimas = apimti(s.map((x) => x.tk.pirkimas)), remontas = apimti(s.map((x) => x.tk.remontas)), sklypas = s[0].tk.sklypas ? apimti(s.map((x) => x.tk.sklypas!)) : null;
  const viso = apimti(s.map((x) => x.tk.isKarto)), men = apimti(s.map((x) => ({ nuo: x.imoka.nuo + x.busto.nuo, iki: x.imoka.iki + x.busto.iki })));
  const savi = f.suPaskola ? pg.pradinis : pg.kaina, imoka = apimti(s.map((x) => x.imoka)), busto = apimti(s.map((x) => x.busto));
  const metuZ = { pav: 'Statybos metai', reiksme: LAIKAI.find(([k]) => k === g.laikas)![1] };
  const ids = (id: 'pirkimas' | 'remontas') => [...new Set(s.flatMap((x) => x.tk[id].eilutes.flatMap((e) => e.ikainiai)))];
  const eil = (id: string, pav: string, i: Intervalas, formule: string, zingsniai: Eilute['zingsniai'], ikainiai: string[] = [], vnt = '€', pastaba?: string): Eilute => ({ id, pav, vnt, ...i, formule, zingsniai, ikainiai, pastaba });
  return {
    viso: eil('g_viso', 'Tikroji pirkimo kaina', viso, `skelbimo kaina + pirkimo išlaidos + remontas${sklypas ? ' + namo ir sklypo išlaidos' : ''}`,
      [{ pav: 'Skelbimo kaina', reiksme: euraiTiksliai(g.kaina) }, { pav: 'Pirkimo išlaidos', reiksme: intervalas(pirkimas) }, { pav: 'Remontas', reiksme: intervalas(remontas) }, ...(sklypas ? [{ pav: 'Namas ir sklypas', reiksme: intervalas(sklypas) }] : []), metuZ], [], '€', 'Žinome tik penkis dalykus, todėl ruožas platus. Pridėję būstą, jį susiaurinsite.'),
    menuo: eil('g_menuo', 'Mėnesio išlaidos', men, 'paskolos įmoka + būsto mokesčiai', [{ pav: 'Paskolos įmoka', reiksme: intervalas(imoka) }, { pav: 'Šildymas ir kiti mokesčiai', reiksme: intervalas(busto) }], [...new Set(s.flatMap((x) => [...x.imoka.ikainiai, ...x.busto.ikainiai]))], '€/mėn.', 'Žiemą šildymo sąskaita bus kelis kartus didesnė už metų vidurkį.'),
    savi: eil('g_savi', 'Savų pinigų sandoriui', { nuo: savi + pirkimas.nuo, iki: savi + pirkimas.iki }, f.suPaskola ? 'įnašas + pirkimo išlaidos' : 'visa kaina + pirkimo išlaidos', [{ pav: f.suPaskola ? 'Įnašas' : 'Kaina', reiksme: euraiTiksliai(savi) }, ...(f.suPaskola && pg.pradinisNumatytas ? [{ pav: 'Mažiausias banko leidžiamas įnašas', reiksme: `${tikslus(pg.minProc)} %` }] : []), { pav: 'Pirkimo išlaidos', reiksme: intervalas(pirkimas) }], ids('pirkimas'), '€', 'Remontas čia neįskaičiuotas: jam pinigų reikės papildomai.'),
    remontas: eil('g_remontas', 'Remontas', remontas, 'eilučių suma', [...new Map(s.flatMap((x) => x.tk.remontas.eilutes).map((e) => [e.id, e.pav]))].map(([id, pav]) => ({ pav, reiksme: intervalas(apimti(s.map((x) => x.tk.remontas.eilutes.find((y) => y.id === id) ?? { nuo: 0, iki: 0 }))) })), ids('remontas')),
    testas: s[0].testas, ikainiai: s.flatMap(naudotiIkainiai),
    klausti: [...(g.laikas === 'nezinau' ? ['Kelintais metais pastatytas namas?'] : []), ...siaurinimai(b[0], f, ik, siemet).filter((x) => !['marza', 'bukle', 'remontas'].includes(x.id)).map((x) => x.klausimas)].slice(0, 3),
  };
}
