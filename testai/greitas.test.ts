import { describe, expect, it } from 'vitest';
import { naujasBustas, TUSCI_FINANSAI as F } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { greitasAtsakymas, isTukst, type Greiti, type Laikas } from '../src/skaiciai/greitas';
import { jautrumas } from '../src/skaiciai/jautrumas';
import { jautrumoSakinys } from '../src/ekranai/Jautrumas';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas } from '../src/tipai';

const S = 2026, g = (p: Partial<Greiti> = {}): Greiti => ({ tipas: 'butas', kaina: 89000, plotas: 51, laikas: 'nezinau', bukle: 'nezinoma', ...p });

describe('Greitas atsakymas', () => {
  it('„89“ yra tūkstančiai, „89 000“ eurai', () => { expect(isTukst(89)).toBe(89000); expect(isTukst(89.5)).toBe(89500); expect(isTukst(89000)).toBe(89000); expect(isTukst(null)).toBeNull(); });
  it('be kainos ar ploto atsakymo nėra', () => { expect(greitasAtsakymas(g({ kaina: null }), F, ik, S)).toBeNull(); expect(greitasAtsakymas(g({ plotas: null }), F, ik, S)).toBeNull(); });
  it('laikotarpio ruožas apima kiekvienus jo metus, tikslus skaičiavimas niekada neišeina už jo', () => {
    const nuo: Record<Exclude<Laikas, 'nezinau'>, [number, number]> = { iki1960: [1900, 1959], nuo1960: [1960, 1992], nuo1993: [1993, 2013], nuo2014: [2014, S] };
    for (const tipas of ['butas', 'namas'] as const) for (const bukle of ['naujas', 'tvarkingas', 'kosmetinis', 'kapitalinis', 'daline', 'nezinoma'] as const) for (const [laikas, [a, z]] of Object.entries(nuo)) {
      const x = greitasAtsakymas(g({ tipas, bukle, laikas: laikas as Laikas }), F, ik, S)!;
      for (let m = a; m <= z; m += 4) {
        const s = suvestine(naujasBustas({ tipas, bukle, kaina: 89000, plotas: 51, metai: m }), F, ik, S);
        expect(x.viso.nuo).toBeLessThanOrEqual(s.tk.isKarto.nuo + 1e-6); expect(x.viso.iki).toBeGreaterThanOrEqual(s.tk.isKarto.iki - 1e-6); expect(x.menuo.iki).toBeGreaterThanOrEqual(s.imoka.iki + s.busto.iki - 1e-6);
      }
    }
  });
  it('kiekvienas atsakytas laukas ruožo neplečia', () => {
    const w = (p: Partial<Greiti>) => { const x = greitasAtsakymas(g(p), F, ik, S)!.viso; return x.iki - x.nuo; };
    expect(w({ bukle: 'kosmetinis' })).toBeLessThan(w({})); expect(w({ bukle: 'kosmetinis', laikas: 'nuo2014' })).toBeLessThan(w({ bukle: 'kosmetinis' }));
  });
  it('savi pinigai: įnašas ir pirkimo išlaidos; klausimų iki trijų', () => {
    const x = greitasAtsakymas(g({ laikas: 'nuo1960', bukle: 'kosmetinis' }), F, ik, S)!, s = suvestine(naujasBustas({ kaina: 89000, plotas: 51, metai: 1978, bukle: 'kosmetinis' }), F, ik, S);
    expect(x.savi.nuo).toBeCloseTo(s.pg.pradinis + s.tk.pirkimas.nuo); expect(x.klausti.length).toBe(3);
  });
});

describe('Jautrumas: Euribor +2, šildymas +30 %, parduoti po 5 metų', () => {
  const b = (p: Partial<Bustas> = {}) => naujasBustas({ kaina: 100000, plotas: 50, metai: 1980, bukle: 'tvarkingas', sildymas: 'centrinis', vieta: 'Kaunas', sildymasMetams: 600, ...p });
  const j = (x: Bustas, f = F) => jautrumas(x, f, ik, suvestine(x, f, ik, S));
  it('be paskolos lieka tik šildymas: 30 % nuo 10 metų sumos', () => {
    const f = { ...F, suPaskola: false }, x = j(b(), f), sil = suvestine(b(), f, ik, S).tk.laikotarpis[10].eilutes.eilutes.find((e) => e.id === 'sildymas')!;
    expect(x.brangiau.nuo).toBeCloseTo(sil.nuo * 0.3); expect(x.brangiau.iki).toBeCloseTo(sil.iki * 0.3); expect(jautrumoSakinys(x)).not.toContain('Euribor');
  });
  it('su paskola: patikrinta atskiru mėnesiniu skaičiavimu', () => {
    const f = { ...F, euribor: 2, marza: 2, pradinis: 20000 }, sil = 0.3;
    const pal = (proc: number) => { const r = proc / 1200, im = (80000 * r) / (1 - (1 + r) ** -360); let l = 80000, s = 0; for (let i = 0; i < 120; i++) { s += l * r; l -= im - l * r; } return s; };
    const x = j(b(), f), h = suvestine(b(), f, ik, S).tk.laikotarpis[10].eilutes.eilutes.find((e) => e.id === 'sildymas')!;
    expect(x.brangiau.nuo).toBeCloseTo(pal(6) - pal(4) + h.nuo * sil, 2);
  });
  it('pardavus po 5 metų: tikroji kaina minus tai, kas liktų', () => {
    const x = j(b()), i = suvestine(b(), F, ik, S).tk.isKarto; expect(x.parduoti.iki).toBeCloseTo(i.iki - 100000 * (1 - ik.pardavimo_islaidos.iki / 100)); expect(x.parduoti.nuo).toBeCloseTo(i.nuo - 100000 * (1 + ik.busto_augimas.iki / 100) ** 5 * (1 - ik.pardavimo_islaidos.nuo / 100));
  });
  it('visada vienas sakinys', () => { for (const p of [{}, { bukle: 'kapitalinis' as const }, { bukle: 'naujas' as const }]) { const t = jautrumoSakinys(j(b(p))); expect(t.match(/[.!?](\s|$)/g)).toHaveLength(1); expect(t).not.toMatch(/NaN|undefined|−/); } });
});
