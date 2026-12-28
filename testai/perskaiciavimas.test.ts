// Nepriklausomo perskaičiavimo (Python, 2 000 būstų) rastos klaidos: kad negrįžtų.
import { describe, expect, it } from 'vitest';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { nuomosPalyginimas } from '../src/skaiciai/nuoma';
import { pagrindas } from '../src/skaiciai/paskola';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas, Finansai } from '../src/tipai';

const B = (p: Partial<Bustas> = {}) => naujasBustas({ kaina: 60000, plotas: 50, metai: 1978, sienos: 'blokinis', bukle: 'tvarkingas', ...p });
const F = (p: Partial<Finansai> = {}): Finansai => ({ ...TUSCI_FINANSAI, ...p });
const R = (p: Partial<Bustas>) => suvestine(B(p), F(), ik).tk.remontas;
const blogai = (samata?: number, apimtis: 'viskas' | 'smulku' | 'nezinau' = 'viskas') => ({ atsakymas: 'blogai' as const, apimtis, samata });

describe('nepriklausomas perskaičiavimas', () => {
  it('30 % įnašas lygiai, be vieno euro paklaidos', () => {
    for (let k = 20000; k <= 500000; k += 500) expect(pagrindas(B({ kaina: k }), F({ eile: 'antra' }), ik).minimalus).toBe(Math.ceil((k * 3) / 10));
  });
  it('punktas, kurio šiam būstui nerodome, sumos nekeičia', () => {
    const m = { sienos: 'medinis' as const, bukle: 'nezinoma' as const, elementai: { elektra: 'sena' as const } };
    expect(R({ ...m, apziura: { aliuminis: blogai(300) } }).nuo).toBe(R(m).nuo);
  });
  it('vonios sąmata: sunkesnis remontas ne pigesnis, o maža sąmata sumažina blogą galą', () => {
    const v = (bukle: Bustas['bukle'], s?: number, plotas = 50) => R({ plotas, bukle, apziura: s ? { plyteles: blogai(s) } : {} });
    expect(v('vidutinis', 6000).nuo).toBeGreaterThanOrEqual(v('kosmetinis', 6000).nuo);
    expect(v('kapitalinis', 6000).nuo).toBeGreaterThanOrEqual(v('vidutinis', 6000).nuo);
    expect(v('vidutinis', 60, 12).iki).toBeLessThan(v('vidutinis', undefined, 12).iki);
  });
  it('relė prie visos elektros antrą kartą nepridedama', () => {
    const be = R({ elementai: { elektra: 'sena' } }), su = R({ elementai: { elektra: 'sena' }, apziura: { nuotekio_rele: blogai(90) } });
    expect([su.nuo, su.iki]).toEqual([be.nuo, be.iki]);
  });
  it('bendrijos skola nuomos palyginime vienkartinė, kad ir kiek metų gyventumėte', () => {
    for (const n of [1, 10, 25]) {
      const g = (skola: number | null) => { const b = B({ bendrijosSkola: skola }), f = F({ suPaskola: false, metai: n }); return nuomosPalyginimas(b, f, ik, suvestine(b, f, ik).tk, n).prielaidos.vidutinis; };
      expect(g(9000).pradzia - g(null).pradzia).toBeCloseTo(9000); expect(g(9000).savininko).toBeCloseTo(g(null).savininko);
    }
  });
  it('bendra meistro sąmata skaičiuojama vienodai, ar būklė nurodyta, ar ne', () => {
    const p = { remontoSamata: 5000, elementai: { elektra: 'sena' as const, vamzdynai: 'pakeista' as const, vonia: 'pakeista' as const, langai: 'pakeista' as const } };
    expect(R({ ...p, bukle: 'nezinoma' }).nuo).toBe(R({ ...p, bukle: 'kosmetinis' }).nuo);
    expect(R({ ...p, bukle: 'nezinoma' }).nuo).toBeGreaterThan(5000);
  });
  it('naujas medinis namas šildomas kaip naujas', () => {
    const s = (metai: number) => suvestine(B({ tipas: 'namas', sienos: 'medinis', metai, sildymas: 'dujos' }), F(), ik).tk.laikotarpis[10].eilutes.eilutes.find((e) => e.id === 'sildymas')!.iki;
    expect(s(2022)).toBeLessThan(s(1980) / 2);
  });
});
