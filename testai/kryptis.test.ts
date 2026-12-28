/** Kryptis: brangesnis remontas, prastesnė klasė, didesnės palūkanos ar daugiau trūkumų niekada neturi pagerinti rezultato. */
import { describe, expect, it } from 'vitest';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { nuomosPalyginimas } from '../src/skaiciai/nuoma';
import { suvestine } from '../src/skaiciai/viskas';
import { PUNKTAI, punktaiBustui } from '../src/apziura/punktai';
import type { Bustas, Finansai, Ikainiai, Intervalas } from '../src/tipai';

const B: [string, Partial<Bustas>][] = [
  ['mažas butas be būklės', { kaina: 48000, plotas: 18, metai: 1968, sienos: 'blokinis' }],
  ['blokinis Kaune', { kaina: 89000, plotas: 51, metai: 1978, klase: 'E', bukle: 'kosmetinis', vieta: 'Kaunas', sildymas: 'centrinis', bendrijosMokestis: 18 }],
  ['renovuotas Šiauliuose', { kaina: 62000, plotas: 47, metai: 1985, renovuotas: 'taip', renovImoka: 45, renovMetai: 14, klase: 'B', bukle: 'tvarkingas', vieta: 'Šiauliai' }],
  ['suplanuota renovacija', { kaina: 71000, plotas: 64, metai: 1981, renovacijaPlanuojama: 'taip', klase: 'F', vieta: 'Klaipėda', sildymas: 'centrinis' }],
  ['naujas Vilniuje', { kaina: 214000, plotas: 58, metai: 2025, klase: 'A++', bukle: 'daline', sienos: 'monolitinis', vieta: 'Vilnius' }],
  ['prieškarinis mūrinis', { kaina: 119900, plotas: 72, metai: 1936, sienos: 'murinis', bukle: 'vidutinis', sildymas: 'dujos' }],
  ['medinis namas', { tipas: 'namas', kaina: 39000, plotas: 74, metai: 1938, sienos: 'medinis', sildymas: 'kietas', aukstu: 1 }],
  ['mūrinis namas be duomenų', { tipas: 'namas', kaina: 125000, plotas: 160, metai: 1984, sienos: 'murinis' }],
  ['karkasinis namas', { tipas: 'namas', kaina: 189000, plotas: 118, metai: 2017, sienos: 'karkasinis', sildymas: 'siurblys', klase: 'A', bukle: 'tvarkingas', aukstu: 2 }],
  ['brangus namas', { tipas: 'namas', kaina: 420000, plotas: 240, metai: 2004, sienos: 'murinis', sildymas: 'dujos', klase: 'C', bukle: 'tvarkingas', aukstu: 2 }],
];
const F: Finansai = { ...TUSCI_FINANSAI, pajamos: 3000 };
type M = { b?: Partial<Bustas>; f?: Partial<Finansai>; ik?: Partial<Record<string, Intervalas>> };
const S = (p: Partial<Bustas>, m: M) => {
  const b = naujasBustas({ ...p, ...m.b }), f = { ...F, ...m.f }, k: Ikainiai = { ...ik }; for (const [i, v] of Object.entries(m.ik ?? {})) k[i] = { ...k[i], ...v! };
  const s = suvestine(b, f, k, 2026), n = nuomosPalyginimas(b, f, k, s.tk, 20);
  // Kiekvienas rodiklis surašytas taip, kad didesnis būtų blogesnis pirkėjui.
  return {
    'iš karto nuo': s.tk.isKarto.nuo, 'iš karto iki': s.tk.isKarto.iki, '10 m. nuo': s.tk.laikotarpis[10].viso.nuo, '10 m. iki': s.tk.laikotarpis[10].viso.iki, '20 m. nuo': s.tk.laikotarpis[20].viso.nuo, '20 m. iki': s.tk.laikotarpis[20].viso.iki,
    'mokesčiai iki': s.busto.iki, 'lieka nuo': -s.lieka!.nuo, 'lieka iki': -s.lieka!.iki, 'didžiausia paskola': -s.testas!.maks, 'nuoma palankiai': n.palankus.eile[9].nuomotis - n.palankus.eile[9].pirkti, 'nuoma blogai': n.blogas.eile[9].nuomotis - n.blogas.eile[9].pirkti,
  };
};
/** Variantai eina nuo geresnio prie blogesnio. */
function blogyn(vardas: string, variantai: M[], tik: (p: Partial<Bustas>) => boolean = () => true) {
  it(vardas, () => {
    for (const [v, p] of B.filter(([, x]) => tik(x))) variantai.slice(1).forEach((m, i) => {
      const a = S(p, variantai[i]), c = S(p, m);
      for (const k of Object.keys(a) as (keyof typeof a)[]) expect(c[k], `${v}: ${k}, ${JSON.stringify(variantai[i])} → ${JSON.stringify(m)}`).toBeGreaterThanOrEqual(a[k] - 1e-6);
    });
  });
}
describe('Kryptis: blogesnė sąlyga niekada negerina rezultato (10 būstų)', () => {
  blogyn('būklė', (['naujas', 'tvarkingas', 'kosmetinis', 'vidutinis', 'kapitalinis'] as const).map((bukle) => ({ b: { bukle } })));
  blogyn('būklė, kai visi elementai seni', (['tvarkingas', 'kosmetinis', 'vidutinis', 'kapitalinis'] as const).map((bukle) => ({ b: { bukle, elementai: { elektra: 'sena', vamzdynai: 'sena', vonia: 'sena', langai: 'sena' } } })));
  blogyn('energinė klasė', (['A++', 'A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G'] as const).map((klase) => ({ b: { klase } })));
  blogyn('šilumos poreikis iš sertifikato', [30, 60, 120, 240, 400].map((kwhM2) => ({ b: { kwhM2 } })));
  blogyn('šildymo sąskaitos', [100, 600, 1500, 4000].map((sildymasMetams) => ({ b: { sildymasMetams } })));
  for (const el of ['langai', 'elektra', 'vamzdynai', 'vonia', 'stogas', 'katilas', 'fasadas', 'nuotekos', 'vanduo'] as const) blogyn(`elementas: ${el}`, (['pakeista', 'nezinoma', 'sena'] as const).map((x) => ({ b: { elementai: { [el]: x } } })));
  const nam = (p: Partial<Bustas>) => p.tipas === 'namas';
  for (const v of ['grezinys', 'sulinys'] as const) blogyn(`vanduo: miesto → ${v}`, [{ b: { vanduo: 'miesto' } }, { b: { vanduo: v } }, { b: { vanduo: v, elementai: { vanduo: 'sena' } } }], nam);
  for (const v of ['valymo', 'septikas', 'duobe'] as const) blogyn(`nuotekos: miesto → ${v}`, [{ b: { nuoteku: 'miesto' } }, { b: { nuoteku: v } }, { b: { nuoteku: v, elementai: { nuotekos: 'sena' } } }], nam);
  blogyn('sklypo matavimai', [{ b: { matavimai: 'kadastriniai' } }, { b: { matavimai: 'nezinoma' } }, { b: { matavimai: 'preliminarus' } }], nam);
  blogyn('statybos užbaigimas', [{ b: { uzbaigta: 'taip' } }, { b: { uzbaigta: 'nezinoma' } }, { b: { uzbaigta: 'ne' } }], nam);
  blogyn('drėgnas rūsys', [{ b: { apziura: { rusys: { atsakymas: 'gerai' } } } }, ...(['smulku', 'nezinau', 'viskas'] as const).map((apimtis) => ({ b: { apziura: { rusys: { atsakymas: 'blogai' as const, apimtis } } } }))], nam);
  blogyn('banko marža', [0.8, 1.2, 1.9, 3, 5].map((marza) => ({ f: { marza } })));
  blogyn('Euribor', [0, 1, 3.156, 5, 8].map((euribor) => ({ f: { euribor } })));
  blogyn('linijinės paskolos palūkanos', [0.5, 2, 4].map((marza) => ({ f: { marza, budas: 'linijinis' } })));
  blogyn('bendrijos mokestis', [0, 10, 40, 90].map((bendrijosMokestis) => ({ b: { bendrijosMokestis } })), (p) => p.tipas !== 'namas');
  blogyn('bendrijos skola', [null, 300, 4000].map((bendrijosSkola) => ({ b: { bendrijosSkola } })), (p) => p.tipas !== 'namas');
  blogyn('renovacijos įmoka', [0, 20, 60, 150].map((renovImoka) => ({ b: { renovuotas: 'taip', renovImoka, renovMetai: 12 } })), (p) => p.tipas !== 'namas');
  blogyn('renovacijos likę metai', [0, 5, 12, 19].map((renovMetai) => ({ b: { renovuotas: 'taip', renovImoka: 40, renovMetai } })), (p) => p.tipas !== 'namas');
  blogyn('remonto sąmata', [1000, 9000, 40000].map((remontoSamata) => ({ b: { remontoSamata } })));
  blogyn('kainų brangimas', [0, 2, 5].map((iki) => ({ ik: { kainu_augimas: { nuo: 0, iki } } })));
  blogyn('kitų paskolų įmokos', [0, 200, 900].map((kitosImokos) => ({ f: { kitosImokos } })));
  for (const id of ['langai', 'skydelis', 'plyteles', 'karstas_vanduo'] as const) blogyn(`apimtis: ${id}`, [{ b: { apziura: { [id]: { atsakymas: 'gerai' } } } }, ...(['smulku', 'nezinau', 'viskas'] as const).map((apimtis) => ({ b: { apziura: { [id]: { atsakymas: 'blogai' as const, apimtis } } } }))]);
  it('kiekvienas pažymėtas trūkumas nepigina būsto, nemažina rizikos ir nedidina siūlomos kainos', () => {
    const L = ['maza', 'neaisku', 'vidutine', 'didele'];
    for (const [v, p] of B) for (const x of punktaiBustui(naujasBustas(p))) {
      const visi = (a: 'gerai' | 'blogai', samata?: number) => suvestine(naujasBustas({ ...p, apziura: { ...Object.fromEntries(PUNKTAI.map((q) => [q.id, { atsakymas: 'gerai' as const }])), [x.id]: { atsakymas: a, samata } } }), F, ik, 2026);
      const g = visi('gerai'), c = visi('blogai'), d = visi('blogai', 5000), e = visi('blogai', 9000), siulo = (s: typeof g) => s.siulyti.pasiulymas?.nuo ?? p.kaina!;
      expect(c.tk.isKarto.nuo, `${v} ${x.id}`).toBeGreaterThanOrEqual(g.tk.isKarto.nuo - 1e-6); expect(c.tk.isKarto.iki, `${v} ${x.id}`).toBeGreaterThanOrEqual(g.tk.isKarto.iki - 1e-6);
      expect(L.indexOf(c.riz.lygis), `${v} ${x.id}`).toBeGreaterThanOrEqual(L.indexOf(g.riz.lygis)); expect(siulo(c)).toBeLessThanOrEqual(siulo(g)); expect(siulo(e)).toBeLessThanOrEqual(siulo(d)); expect(e.tk.isKarto.iki).toBeGreaterThanOrEqual(d.tk.isKarto.iki);
    }
  });
});
