import { describe, expect, it } from 'vitest';
import type { Bustas, Finansai } from '../src/tipai';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { suSavais } from '../src/skaiciai/ikainiai';
import { nuosprendis, saltiniuSakinys, naudotiIkainiai, tiesaTikJei } from '../src/skaiciai/nuosprendis';
import { kainosIstorija, kainosPokytis, siandien } from '../src/skaiciai/siandien';
import { suvestine } from '../src/skaiciai/viskas';
import { punktaiBustui } from '../src/apziura/punktai';
import { klausimai } from '../src/apziura/klausimai';
import { poPlanas } from '../src/skaiciai/po';

const ik = suSavais({}), F: Finansai = { ...TUSCI_FINANSAI, suPaskola: false };
const viskas = (b: Bustas, blogi: Record<string, object> = {}): Bustas => ({ ...b, apziura: Object.fromEntries(punktaiBustui(b).map((p) => [p.id, { atsakymas: 'gerai', ...(blogi[p.id] ? { atsakymas: 'blogai', ...blogi[p.id] } : {}) }])) as Bustas['apziura'] });
const blokinis = naujasBustas({ kaina: 89000, plotas: 51, metai: 1978, sienos: 'blokinis', bukle: 'tvarkingas', vieta: 'Kaunas' });
const N = (b: Bustas, f = F) => nuosprendis(b, f, ik, suvestine(b, f, ik));
const panasus = (m2: number) => [m2, m2, m2];

describe('vieno sakinio nuosprendis', () => {
  it('be apžiūros nieko nežada ir pasako, ką sužinoti', () => { const v = N(blokinis); expect(v.tipas).toBe('nezinau'); expect(v.suzinoti).toHaveLength(2); expect(v.kodel).toMatch(/\d/); });
  it('radus trūkumą su kaina siūlo tą pačią sumą kaip derybos', () => {
    const b = viskas(blokinis, { langai: { samata: 4000 } }), s = suvestine(b, F, ik), v = N(b);
    if (s.siulyti.pasiulymas) { expect(v.tipas).toBe('siulyti'); expect(v.kodel).toMatch(/4\s000/); } else expect(v.tipas).toBe('nezinau');
  });
  it('pavojingas radinys stabdo, net jei yra ir kitų su kaina', () => { const p = punktaiBustui(blokinis).find((x) => x.svoris === 3)!; expect(N(viskas(blokinis, { [p.id]: {}, langai: { samata: 4000 } })).tipas).toBe('stop'); });
  it('areštas skelbime stabdo, kol pardavėjas neatsakė', () => {
    const b = viskas({ ...blokinis, skelbimas: 'Parduodamas butas Kaune, 51 kv. m, kaina 89000 €. Turtui uždėtas areštas.' }); expect(N(b).tipas).toBe('stop'); expect(N(b).kodel).toMatch(/Skelbime/);
    expect(N({ ...b, klausimai: { s_arestas: { gauta: true } } }).tipas).not.toBe('stop');
  });
  it('neužbaigtas namas ir per mažas įnašas neleidžia siūlyti', () => {
    expect(N(viskas(naujasBustas({ tipas: 'namas', kaina: 90000, plotas: 120, metai: 2010, uzbaigta: 'ne' }))).tipas).toBe('stop');
    expect(N(viskas(blokinis), { ...F, suPaskola: true, pradinis: 1000 }).tipas).toBe('pinigai');
  });
  it('apie kainą palyginti su kitais kalba tik iš trijų paties žmogaus skelbimų', () => {
    const b = viskas({ ...blokinis, elementai: { langai: 'pakeista', elektra: 'pakeista', vamzdynai: 'pakeista', vonia: 'pakeista' } });
    expect(N(b).tipas).toBe('nezinau'); expect(N({ ...b, panasus: panasus(1500).slice(0, 2) }).tipas).toBe('nezinau');
    expect(N({ ...b, panasus: panasus(1500) }).tekstas).toMatch(/brangoka: 1\d %/); expect(N({ ...b, panasus: panasus(1745) }).tekstas).toMatch(/panaši/); expect(N({ ...b, panasus: panasus(2200) }).tekstas).toMatch(/mažesnė.*kodėl/);
  });
  it('niekur nesako „pirkite“ ir visada turi priežastį', () => { for (const b of [blokinis, viskas(blokinis), { ...blokinis, panasus: panasus(1500) }]) { const v = N(b); expect(`${v.tekstas} ${v.kodel}`).not.toMatch(/\bpirkit|nepirkit|rekomend/i); expect(v.kodel.length).toBeGreaterThan(20); } });
});

describe('penki klaidingo saugumo atvejai matomi prieš siūlant', () => {
  const T = (b: Bustas) => tiesaTikJei(b, suvestine(b, F, ik), ik).map((x) => `${x.tekstas}: ${x.kiek}`).join(' | ');
  it('rajono namas: nuotekos pirmos sąraše', () => expect(T(naujasBustas({ tipas: 'namas', kaina: 60000, plotas: 90, metai: 1972, bukle: 'tvarkingas' }))).toMatch(/jau yra: nuotekos/));
  it('1960 m. blokinis: namo stovai, laiptinė ir renovacijos įmoka', () => expect(T(naujasBustas({ kaina: 60000, plotas: 45, metai: 1960, sienos: 'blokinis', bukle: 'tvarkingas' }))).toMatch(/laiptinės.*renovacijos įmoka/));
  it('nežinoma būklė: smulkūs darbai tik spėjimas', () => expect(T(naujasBustas({ kaina: 60000, plotas: 45, metai: 1985 }))).toMatch(/smulkių darbų: iki/));
  it('naujas butas: parkavimas į sumą neįtrauktas', () => expect(T(naujasBustas({ kaina: 145000, plotas: 48, metai: 2026, bukle: 'daline', vieta: 'Vilnius' }))).toMatch(/parkavimo vieta.*9\s000–40\s000.*neįtraukta/));
  it('nematytos konstrukcijos: kainos nežinome', () => expect(T(naujasBustas({ kaina: 60000, plotas: 45, metai: 1970, sienos: 'blokinis', bukle: 'tvarkingas' }))).toMatch(/sveika: .*kainos nežinome/));
});

describe('kelių dienų žmogus', () => {
  const D = 864e5, t = Date.UTC(2026, 11, 28);
  it('kainos istoriją įsimena vieną kartą, o tikslinimo per 10 minučių nelaiko pokyčiu', () => {
    const s = { ...blokinis, sukurta: t - 5 * D }, n = { ...s, kaina: 8 }, p = { ...n, ...kainosIstorija(s, n, t) }; expect(p.buvusiKaina).toEqual({ kaina: 89000, data: t });
    const n2 = { ...p, kaina: 85000 }, p2 = { ...n2, ...kainosIstorija(p, n2, t + 5000) }; expect(p2.buvusiKaina).toEqual({ kaina: 89000, data: t }); expect(kainosPokytis(p2, t)!.tekstas).toMatch(/nukrito 4.000/);
    const n3 = { ...p2, kaina: 89000 }; expect(kainosIstorija(p2, n3, t + 9000).buvusiKaina).toBeNull(); expect(kainosIstorija({ ...s, sukurta: t - 1000 }, n2, t)).toEqual({});
  });
  it('šeši butai: ne daugiau trijų darbų, nukritusi kaina pirma', () => {
    const b = [1, 2, 3, 4, 5].map((i) => ({ ...blokinis, id: `x${i}`, pakeista: t - i * D })), k = { ...blokinis, id: 'k', kaina: 85000, pakeista: t, buvusiKaina: { kaina: 89000, data: t - D } };
    const d = siandien([...b, k], F, ik, t); expect(d).toHaveLength(3); expect(d[0].id).toBe('k'); expect(siandien([{ ...b[0], pakeista: t - 9 * D }], F, ik, t)[0].tekstas).toMatch(/Nežiūrėjote 9/);
  });
});

describe('naujos statybos butas', () => {
  const n = naujasBustas({ kaina: 145000, plotas: 48, metai: 2026, bukle: 'daline', vieta: 'Vilnius', sildymas: 'centrinis' }), v = (b: Bustas) => suvestine(b, F, ik).tk;
  it('parkavimas ir sandėliukas eina į pirkimo išlaidas, virtuvė į remontą', () => {
    const p = { ...n, priedai: { parkavimas: { kas: 'reikia', suma: 15000 }, sandeliukas: { kas: 'reikia', suma: 4000 }, virtuve: { kas: 'reikia', suma: 6000 } } } as Bustas;
    expect(v(p).pirkimas.nuo - v(n).pirkimas.nuo).toBeCloseTo(19000); expect(v(p).remontas.nuo - v(n).remontas.nuo).toBeCloseTo(6000); expect(v(p).remontas.iki - v(n).remontas.iki).toBeCloseTo(-4000);
    expect(v({ ...n, metai: 1980, bukle: 'tvarkingas', priedai: p.priedai }).pirkimas.nuo).toBeCloseTo(v({ ...n, metai: 1980, bukle: 'tvarkingas' }).pirkimas.nuo);
  });
  it('klausia apie garantiją, užbaigtumą ir administratorių, o po pirkimo primena defektus', () => {
    const k = klausimai(n).map((x) => x.id); expect(k).toEqual(expect.arrayContaining(['ieina', 'uzbaigtas', 'garantija', 'uztikrinimas', 'administratorius'])); expect(new Set(k).size).toBe(k.length);
    const u = poPlanas(n, F, ik, '2027-01-10').etapai.flatMap((e) => e.uzduotys); expect(u.find((x) => x.id === 'garantija')!.kaip).toMatch(/5 metus.*10.*20.*perdavė statytojui/); expect(u.some((x) => x.id === 'defektai')).toBe(true);
    expect(poPlanas(blokinis, F, ik, '2027-01-10').etapai.flatMap((e) => e.uzduotys).some((x) => x.id === 'garantija')).toBe(false);
  });
});
it('šaltinių eilutė suskaičiuoja visus panaudotus įkainius', () => { const x = saltiniuSakinys(naudotiIkainiai(suvestine(blokinis, F, ik)), ik), sk = x.tekstas.match(/\d+/g)!.map(Number); expect(sk.slice(1).reduce((a, c) => a + c, 0)).toBe(sk[0]); expect(x.data).toMatch(/^2026-/); });
