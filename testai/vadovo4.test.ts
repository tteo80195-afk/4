import { describe, expect, it } from 'vitest';
import { klausimai } from '../src/apziura/klausimai';
import { TUSCI_FINANSAI, naujasBustas } from '../src/duomenys/saugykla';
import { suSavais } from '../src/skaiciai/ikainiai';
import { isnarstyti } from '../src/skaiciai/skelbimas';
import { suvestine } from '../src/skaiciai/viskas';

const ik = suSavais({}), b = (d = {}) => naujasBustas({ tipas: 'butas', kaina: 65000, plotas: 50, metai: 1975, ...d }), sv = (d = {}, m = 2027) => suvestine(b(d), TUSCI_FINANSAI, ik, m);

describe('29. kaupiamoji įmoka', () => {
  it('1975 m., 50 m²: iki 20,75 € per mėnesį, į sumą neįeina', () => {
    const s = sv(); expect(s.tk.kaupimas!.iki).toBeCloseTo(20.75, 1); expect(s.tk.kaupimas!.nuo).toBe(0);
    expect(s.tk.laikotarpis[10].eilutes.eilutes.some((e) => e.id === 'kaupimo_rizika')).toBe(false);
  });
  it('naujame name, name ir žinant mokestį nerodoma', () => { expect(sv({ metai: 2020 }).tk.kaupimas).toBeNull(); expect(sv({ tipas: 'namas' }).tk.kaupimas).toBeNull(); expect(sv({ bendrijosMokestis: 20 }).tk.kaupimas).toBeNull(); });
  it('2026 m. dar senoji įmoka', () => expect(sv({}, 2026).tk.kaupimas!.iki).toBeCloseTo(50 * 0.1281 * 3, 5));
  it('klausimas apie planą yra tik senam daugiabučiui', () => { const yra = (d: object) => JSON.stringify(klausimai(b(d))).includes('ilgalaikį darbų planą'); expect(yra({})).toBe(true); expect(yra({ metai: 2020 })).toBe(false); expect(yra({ tipas: 'namas' })).toBe(false); });
});

describe('30. aukcionas ir nutylėti dalykai', () => {
  const r = (t: string) => { const x = isnarstyti(t, 2026); return { ...Object.fromEntries(x.radimai.map((y) => [y.laukas, y.reiksme])), sig: x.signalai.map((y) => y.id) } as Record<string, unknown> & { sig: string[] }; };
  it('aukcionas', () => { const x = r('Butas aukcione. Pradinė pardavimo kaina 41 300 €. Vilnius, 45 m²'); expect(x.kaina).toBe(41300); expect(x.sig).toContain('aukcionas'); expect(r('Varžytynės: pradinė kaina 28 500 €. Namas 80 kv.m.').kaina).toBe(28500); });
  it('nuomojamas butas parduodamas', () => { const x = r('Nuomojamas butas (nuoma 420 €/mėn.) parduodamas už 72 000 €'); expect([x.kaina, x.nuoma]).toEqual([72000, 420]); expect(x.sig).toContain('nuomininkai'); expect(r('Šiuo metu butas išnuomotas, pajamos 400 € per mėnesį. 85 000 €, 40 m²').nuoma).toBe(400); });
  it('gyvenamasis plotas skliaustuose', () => { const x = r('Parduodu butą, bendras 71,20 (gyv. 44,1) m², namas 1968 m.'); expect([x.plotas, x.metai]).toEqual([71.2, 1968]); });
  it('bendrijos mokestis be „per mėnesį“', () => { expect(r('Butas 33 m2, 39000 eur, bendrijos mokestis 18 eur').bendrijosMokestis).toBe(18); expect(r('Butas 33 m2, 39000 eur, bendrijos mokestis 0,35 €/m²').bendrijosMokestis).toBeUndefined(); });
});
