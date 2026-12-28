import { describe, expect, it } from 'vitest';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { luzioNuoma, luzioSakinys, nuomosPalyginimas } from '../src/skaiciai/nuoma';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas, Finansai } from '../src/tipai';

const BUSTAI: [string, Partial<Bustas>, Partial<Finansai>][] = [['butas Kaune', { kaina: 89000, plotas: 51, metai: 1978, vieta: 'Kaunas', bukle: 'kosmetinis', renovuotas: 'ne' }, {}], ['naujas Vilniuje', { kaina: 210000, plotas: 60, metai: 2024, vieta: 'Vilnius', bukle: 'tvarkingas' }, { terminas: 25, budas: 'linijinis' }], ['namas grynais', { tipas: 'namas', kaina: 95000, plotas: 82, metai: 1938, bukle: 'kapitalinis' }, { suPaskola: false }], ['spėjimai', { kaina: 120000, plotas: 70, metai: 1990, bukle: 'vidutinis' }, { spejimai: { bustoAug: 0, nuomosAug: 5, graza: 7 } }]];
const p = (b: Partial<Bustas>, f: Partial<Finansai>) => { const x = naujasBustas(b), y = { ...TUSCI_FINANSAI, ...f }; return nuomosPalyginimas(x, y, ik, suvestine(x, y, ik, 2026).tk, 25); };
const vid = (q: ReturnType<typeof p>, n: number) => q.vidutinis.eile[n - 1].pirkti - q.vidutinis.eile[n - 1].nuomotis;

describe('Lūžio nuoma (vadovo 18)', () => {
  it.each(BUSTAI)('%s: įrašius lūžio nuomą vidurinis rezultatas 0 ± 500 €, brangesnė nuoma visada gerina pirkimą', (_, b, f) => {
    for (const n of [5, 10, 20]) {
      const l = luzioNuoma(p(b, f), n); expect(l.nuo).toBeLessThanOrEqual(l.vidurys + 1e-6); expect(l.vidurys).toBeLessThanOrEqual(l.iki + 1e-6); if (!l.vidurys) continue;
      expect(Math.abs(vid(p({ ...b, nuoma: Math.round(l.vidurys) }, f), n))).toBeLessThan(500);
      const e = [0.5, 0.9, 1.1, 1.5, 3].map((k) => vid(p({ ...b, nuoma: l.vidurys * k }, f), n)); expect(e).toEqual([...e].sort((x, y) => x - y)); expect(e[1]).toBeLessThan(0); expect(e[2]).toBeGreaterThan(0);
    }
  });
  it('spėjimai keičia lūžį teisinga kryptimi, o ruožas juos apima', () => {
    const [, b] = BUSTAI[0], l = (s: Finansai['spejimai']) => luzioNuoma(p(b, { spejimai: s }), 10).vidurys, x = p(b, { spejimai: { bustoAug: 7, graza: 9 } });
    expect(l({ bustoAug: 4 })).toBeLessThan(l({ bustoAug: 1 })); expect(l({ nuomosAug: 5 })).toBeLessThan(l({ nuomosAug: 1 })); expect(l({ graza: 7 })).toBeGreaterThan(l({ graza: 2 }));
    for (let i = 0; i < 25; i++) { const d = (k: 'palankus' | 'vidutinis' | 'blogas') => x[k].eile[i].pirkti - x[k].eile[i].nuomotis; expect(d('palankus')).toBeGreaterThanOrEqual(d('vidutinis')); expect(d('vidutinis')).toBeGreaterThanOrEqual(d('blogas')); }
  });
  it('sakinys su skaičiumi ir be pažado', () => { const t = luzioSakinys(p(BUSTAI[0][1], {}), 10); expect(t).toMatch(/brangiau nei [\d\s–]+€ per mėnesį\.$/); expect(luzioSakinys(p(BUSTAI[0][1], { spejimai: { bustoAug: 15 } }), 10)).toContain('kad ir kokia būtų nuoma'); });
});
