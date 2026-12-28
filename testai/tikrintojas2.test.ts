import { describe, expect, it } from 'vitest';
import { apziurosPoveikis, rizika } from '../src/apziura/rizika';
import { klausimai } from '../src/apziura/klausimai';
import { naujasBustas, TUSCI_FINANSAI as F } from '../src/duomenys/saugykla';
import { pasiulymoZinute, specialistoZinute } from '../src/ekranai/Derybos';
import { miestas, NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { nuomosKaina } from '../src/skaiciai/nuoma';
import { eiliskumas } from '../src/skaiciai/po';
import { repeticija } from '../src/skaiciai/repeticija';
import { isnarstyti } from '../src/skaiciai/skelbimas';
import { priesSprendziant } from '../src/skaiciai/svarbiausia';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas } from '../src/tipai';

const S = (b: Bustas) => suvestine(b, F, ik, 2026);
const bl = (ids: string[], ap: 'viskas' | 'smulku' | undefined = 'viskas') => Object.fromEntries(ids.map((i) => [i, { atsakymas: 'blogai' as const, apimtis: ap }])) as Bustas['apziura'];
const N = (p: Partial<Bustas> = {}) => naujasBustas({ tipas: 'namas', kaina: 120000, plotas: 110, metai: 1985, bukle: 'tvarkingas', sildymas: 'dujos', ...p });
const r = (t: string) => { const x = isnarstyti(t, 2026); return { v: Object.fromEntries(x.radimai.map((y) => [y.laukas, y.reiksme])), s: x.signalai.map((y) => y.id), q: x.abejones.map((y) => y.laukas) }; };

describe('Antro tikrintojo radiniai', () => {
  it('pigiam namui sumos nesiūlo, bet darbus išvardija', () => {
    const b = N({ kaina: 15000, plotas: 64, apziura: bl(['stogas_lauke', 'langai', 'plyteles']) }), s = S(b);
    expect(s.siulyti.suma.iki).toBeGreaterThan(13500); expect(s.siulyti.perDaug).toBe(true); expect(s.siulyti.pasiulymas).toBeNull();
    const z = pasiulymoZinute(b, s.siulyti, 0); expect(z).not.toMatch(/siūlome|undefined|NaN|(?<!\d)0 €/); expect(z).toContain('Kaip į tai atsižvelgėte');
    expect(JSON.stringify(repeticija(b, F, s))).not.toMatch(/(?<![\d\s])0 €|undefined|Arba , /);
  });
  it('brangesniam tas pats sąrašas sumą turi', () => expect(S(N({ apziura: bl(['stogas_lauke', 'langai']) })).siulyti.pasiulymas).not.toBeNull());
  it.each([['Vilniaus g. 45, Šiauliai', 'Šiauliai'], ['Kauno g. 12, Klaipėda', 'Klaipėda'], ['Klaipėdos gatvė 3, Vilnius', 'Vilnius'], ['Vilnius, Kauno g. 3', 'Vilnius'], ['Kaune, Eiguliuose', 'Kaunas'], ['Kauno pl. 5', null], ['Vilniaus r., Avižieniai', null]])('miestas iš „%s“', (v, m) => expect(miestas(v)).toBe(m));
  it('adresas neapima viso skelbimo', () => { const x = r('Adresas: Kaunas, Taikos pr. 12, 3 kambarių butas, 60 kv. m, kaina 95 000 €'); expect(x.v.vieta).toBe('Kaunas, Taikos pr. 12'); expect(x.v.kaina).toBe(95000); });
  it('neįrengtas liftas ar rūsys nėra dalinė apdaila', () => { expect(r('Tvarkingas butas. Name liftas neįrengtas, 60 000 €').v.bukle).toBe('tvarkingas'); expect(r('Parduodamas tvarkingas namas, rūsys neįrengtas, 60 000 €').v.bukle).toBe('tvarkingas'); expect(r('Butas neįrengtas, 60 000 €').v.bukle).toBe('daline'); });
  it('baigtumas 100 % nėra įspėjimas', () => { for (const t of ['baigtumas 100 %', 'baigtumas: 100%', '100 proc. baigtumas']) expect(r(`Parduodamas namas, ${t}, 90 000 €`).s).not.toContain('neiregistruota'); expect(r('Parduodamas namas, baigtumas 87 %, 90 000 €').s).toContain('neiregistruota'); });
  it('namui rūsio po butu nemini', () => { expect(r('Parduodamas namas, pirmame aukšte virtuvė, 90 000 €').s).not.toContain('pirmas'); expect(r('Butas pirmame aukšte, 90 000 €').s).toContain('pirmas'); });
  it('planuojamas balsavimas dar nėra sprendimas', () => { const x = r('Butas Kaune, dėl renovacijos balsavimas planuojamas pavasarį, 60 000 €'); expect(x.v.renovacijaPlanuojama).toBeUndefined(); expect(x.q).toContain('renovacijaPlanuojama'); });
  it('dokumentams prašo dokumentų, o ne specialisto', () => { const b = N({ apziura: bl(['uzbaigimas_n']) }), z = specialistoZinute(b, S(b).siulyti); expect(z).toContain('dokumentus'); expect(z).not.toContain('specialist'); expect(rizika(b).pav).toBe('Sustokite: pirma dokumentai'); });
  it('dokumentai ir pavojus kartu: prašo abiejų', () => { const b = N({ apziura: bl(['uzbaigimas_n', 'pamatas']) }), z = specialistoZinute(b, S(b).siulyti); expect(z).toContain('specialistas'); expect(z).toContain('dokumentus'); });
  it('neklausia to, kas jau įrašyta', () => { const t = (b: Bustas) => klausimai(b).map((x) => x.tekstas).join(' '); expect(t(N({ uzbaigta: 'ne', kelias: 'servitutas' }))).not.toMatch(/baigti 100|ar servitutas įregistruotas/); expect(t(N())).toMatch(/baigti 100/); });
  it('keičiant visą dangą smulki pralaida nebe atskira', () => { const b = N({ apziura: { ...bl(['stogas_lauke']), ...bl(['palepe'], 'smulku') } }); expect(apziurosPoveikis(b, ik).beKainos.map((x) => x.id)).not.toContain('palepe'); expect(S(b).siulyti.argumentai.filter((a) => a.punktai.some((p) => p.elementas === 'stogas'))).toHaveLength(1); });
  it('kapitalinis remontas nėra „apdaila“', () => expect(eiliskumas(N({ bukle: 'kapitalinis' }), S(N({ bukle: 'kapitalinis' }))).etapai.find((e) => e.eilutes.some((x) => /Kapitalinis/.test(x.pav)))!.id).toBe('bendras'));
  it('didelio buto nuoma auga su kaina, mažo nesikeičia', () => { const d = (k: number, K: number) => nuomosKaina(naujasBustas({ kaina: K, plotas: 200, kambariai: k, vieta: 'Vilnius' }), ik); expect(d(5, 900000).iki).toBeCloseTo(3000); expect(d(3, 900000).iki).toBe(2000); expect(d(5, 900000).nuo).toBe(560); });
});
describe('Dokumentai ir specialistas kartu', () => {
  const b = N({ apziura: bl(['ribos', 'kaminas'], undefined) });
  it('„Prieš sprendžiant“ sako, ko reikia kiekvienam', () => { const t = priesSprendziant(b, F, ik, S(b), 2026).map((x) => x.tekstas).join(' | '); expect(t).toContain('ribos: reikia dokumentų'); expect(t).toContain('kaminas: reikia specialisto'); });
  it('repeticijoje specialistą kviečia tik prie to, ką jis gali pamatyti', () => { const t = repeticija(b, F, S(b))[0].atsakymai[0].tekstas; expect(t).toContain('kaminas'); expect(t).not.toContain('ribos'); });
});
