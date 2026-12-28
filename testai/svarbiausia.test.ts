import { describe, expect, it } from 'vitest';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { suvestine } from '../src/skaiciai/viskas';
import { priesSprendziant } from '../src/skaiciai/svarbiausia';
import type { Bustas, Finansai } from '../src/tipai';
const P = (p: Partial<Bustas>, f: Partial<Finansai> = {}) => { const b = naujasBustas(p), g = { ...TUSCI_FINANSAI, ...f }; return priesSprendziant(b, g, ik, suvestine(b, g, ik, 2026), 2026); };

describe('Prieš sprendžiant (12 užduotis)', () => {
  const a = P({ kaina: 89000, plotas: 51, metai: 1978, bukle: 'kosmetinis', apziura: { balkonas: { atsakymas: 'blogai' } }, sienos: 'blokinis' }, { pajamos: 2500 });
  const c = P({ kaina: 214000, plotas: 58, metai: 2025, bukle: 'daline', sienos: 'monolitinis' }, { pajamos: 1500, pradinis: 10000 });
  const d = P({ tipas: 'namas', kaina: 39000, plotas: 74, metai: 1938, sienos: 'medinis', kelias: 'privatus' });
  it('ne daugiau kaip trys, kiekvienas turi kur spausti', () => { for (const x of [a, c, d]) { expect(x.length).toBeGreaterThan(0); expect(x.length).toBeLessThanOrEqual(3); for (const y of x) expect(!!y.nuoroda !== !!y.siaurinti).toBe(true); } });
  it('svarba: radinys, bankas ir įnašas, tada neaiškumas', () => { expect(a[0].id).toBe('r_balkonas'); expect(c.slice(0, 2).map((x) => x.id)).toEqual(['bankas', 'inasas']); expect(d[0].id).toBe('kelias'); expect(c[2].id).toMatch(/^n_/); });
  it('trys skirtingi būstai duoda skirtingus sąrašus', () => expect(new Set([a, c, d].map((x) => x.map((y) => y.tekstas).join('|'))).size).toBe(3));
  it('niekada nesako pirkti ar nepirkti', () => { for (const x of [a, c, d].flat()) expect(x.tekstas).not.toMatch(/(?:ne)?pirkite|rekomenduoj/i); });
});
