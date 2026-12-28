/**
 * Kiekvienas laukiamas skaičius suskaičiuotas ranka (veiksmai komentaruose), ne nukopijuotas iš programos.
 * Įkainiai čia fiksuoti, kad testai nelūžtų atnaujinus data/ikainiai.json.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NUMATYTIEJI, TIK_ZINIAI } from '../src/skaiciai/ikainiai';
import { augantiSuma, anuitetas, bendrija, galiPrisideti, ntKitas, ntMokestis, pirkimoIslaidos, remontas, renovacija, renovacijosRizika, sildymas, sildymasMetams, tikrojiKaina } from '../src/skaiciai/kaina';
import { bankoTestas, bustoMenuo, imokosEilute, liekaGyventi, likutis, linijinis, maksPaskola, pagrindas, palukanosPer } from '../src/skaiciai/paskola';
import { apziurosPoveikis } from '../src/apziura/rizika';
import { skaityti, zemyn } from '../src/skaiciai/formatas';
import { kiekSiulyti } from '../src/skaiciai/derybos';
import { nuomaPriesPirkima } from '../src/skaiciai/nuoma';
import { suvestine } from '../src/skaiciai/viskas';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import type { Bustas, Finansai, Ikainiai } from '../src/tipai';

const F: Record<string, [number, number]> = {
  notaras_pirkimas: [0.37, 0.4477], notaras_pirkimas_min: [76, 91.96], notaras_pirkimas_maks: [5000, 6050],
  notaras_hipoteka: [0.25, 0.3025], notaras_hipoteka_min: [54, 65.34], notaras_hipoteka_maks: [190, 229.9], notaras_hipoteka_maks_brangus: [360, 435.6],
  notaras_prasymas: [5, 6.05], notaras_projektas: [0, 72.6], rc_nuosavybe: [17.19, 17.19], rc_hipoteka: [8.6, 8.6],
  banko_mokestis: [0, 0.4], banko_mokestis_min: [0, 200], vertinimas_butas: [110, 350], draudimas_butas: [70, 250],
  remontas_tvarkingas: [10, 60], remontas_kosmetinis: [150, 350], remontas_kapitalinis: [430, 1200], elektra_m2: [28, 70], vamzdynai: [1500, 3500], vonia: [2500, 9000],
  langu_plotas: [12, 18], langai: [150, 280], kwh_senas: [85, 150], kwh_naujas: [40, 67], siluma_kaunas: [10.33, 13.03], siluma_salis: [9.52, 12.02],
  kainu_augimas: [0, 4], bendrija_men: [0.2, 0.75], renovacija_imoka: [2.27, 3.5], renovacija_terminas: [20, 20], renovacija_pradzia: [1, 3],
  euribor6_siandien: [3.1, 3.2], marza: [1.2, 1.8], dsti: [50, 50], dsti_norma: [6, 6], inasas_pirmas: [10, 10], inasas_nepirmas: [15, 15], inasas_antra: [30, 30],
};
const ik: Ikainiai = { ...NUMATYTIEJI };
for (const [k, [nuo, iki]] of Object.entries(F)) ik[k] = { ...ik[k], nuo, iki };
const S = 2026;
const butas = (p: Partial<Bustas> = {}) => naujasBustas({ kaina: 120000, plotas: 50, metai: 1978, sienos: 'blokinis', sildymas: 'centrinis', klase: 'E', bukle: 'tvarkingas', vieta: 'Kaunas', ...p });
const fin = (p: Partial<Finansai> = {}): Finansai => ({ ...TUSCI_FINANSAI, ...p });
const eil = <T extends { id: string }>(e: T[], id: string) => e.find((x) => x.id === id)!;
const lygu = (i: { nuo: number; iki: number }, nuo: number, iki: number) => { expect(i.nuo).toBeCloseTo(nuo, 1); expect(i.iki).toBeCloseTo(iki, 1); };

describe('Pirkimo išlaidos', () => {
  const g = pirkimoIslaidos(butas(), ik, 102000).eilutes;
  it('1. notaras už 120 000 €: 0,37 % = 444,00; su PVM 537,24', () => lygu(eil(g, 'notaras'), 444, 537.24));
  it('2. hipoteka: 0,25 % = 300 viršija ribą, lieka 190 … 229,90 ir 8,60 registrui', () => lygu(eil(g, 'hipoteka'), 198.6, 238.5));
  it('3. registras: 17,19 + 5 = 22,19 … 17,19 + 6,05 = 23,24', () => lygu(eil(g, 'registras'), 22.19, 23.24));
  it('4. bankas: 0 … 0,4 % nuo 102 000 = 408', () => lygu(eil(g, 'bankas'), 0, 408));
  it('5. pigus būstas: 0,37 % nuo 15 000 = 55,50, bet ne mažiau 76 … 91,96', () => lygu(eil(pirkimoIslaidos(butas({ kaina: 15000 }), ik, 0).eilutes, 'notaras'), 76, 91.96));
  it('6. brangus būstas 2 000 000: 7 400 viršija ribą, lieka 5 000 … 6 050', () => lygu(eil(pirkimoIslaidos(butas({ kaina: 2e6 }), ik, 0).eilutes, 'notaras'), 5000, 6050));
  it('7. per pusę: 444 ÷ 2 = 222 … 268,62', () => lygu(eil(pirkimoIslaidos(butas({ notaras: 'per_puse' }), ik, 0).eilutes, 'notaras'), 222, 268.62));
  it('8. trys objektai: 3 × 17,19 = 51,57 + 5 … + 6,05', () => lygu(eil(pirkimoIslaidos(butas({ objektai: 3 }), ik, 0).eilutes, 'registras'), 56.57, 57.62));
  it('9. be paskolos nėra banko, hipotekos, vertinimo', () => expect(pirkimoIslaidos(butas(), ik, 0).eilutes.map((e) => e.id)).toEqual(['notaras', 'registras']));
  it('10. hipoteka 250 000 € būstui: 625 viršija 360; 360 + 8,60 … 435,60 + 8,60', () => lygu(eil(pirkimoIslaidos(butas({ kaina: 250000 }), ik, 1000).eilutes, 'hipoteka'), 368.6, 444.2));
});

describe('Remontas', () => {
  it('11. kosmetinis 50 m²: 7 500 … 17 500', () => lygu(eil(remontas(butas({ bukle: 'kosmetinis' }), ik, S).eilutes, 'bukle'), 7500, 17500));
  it('12. seni langai: 50 × 12 % × 150 = 900 … 50 × 18 % × 280 = 2 520', () => lygu(eil(remontas(butas({ elementai: { langai: 'sena' } }), ik, S).eilutes, 'langai'), 900, 2520));
  it('13. nežinoma elektra 48 m. name: 0 … 50 × 70 = 3 500', () => lygu(eil(remontas(butas(), ik, S).eilutes, 'elektra'), 0, 3500));
  it('14. kapitalinis jau apima elektrą, vamzdžius, vonią: antrą kartą nėra', () => {
    const e = remontas(butas({ bukle: 'kapitalinis', elementai: { elektra: 'sena', vonia: 'sena', langai: 'pakeista' } }), ik, S);
    expect(e.eilutes.map((x) => x.id)).toEqual(['bukle']); lygu(e, 21500, 60000);
  });
  it('15. naujas namas: senų dalių nėra', () => expect(remontas(butas({ metai: 2024, bukle: 'naujas' }), ik, S).eilutes).toHaveLength(1));
});

describe('Šildymas', () => {
  it('16. metai: 50 × 85 × 0,1033 = 439,03 … 50 × 150 × 0,1303 = 977,25', () => lygu(sildymasMetams(butas(), ik), 439.03, 977.25));
  it('17. augimas: 1 000 €, 10 %, 3 m. = 1 000 + 1 100 + 1 210 = 3 310; 0 % = 3 000', () => { expect(augantiSuma(1000, 0.1, 3)).toBeCloseTo(3310, 6); expect(augantiSuma(1000, 0, 3)).toBe(3000); });
  it('18. per 10 m.: 4 390,25 … 977,25 × 12,006107 = 11 732,97', () => lygu(sildymas(butas(), ik, 10), 4390.25, 11732.97));
  it('19. pagal sąskaitas 800 €: abiejuose galuose 800, per 10 m. 8 000 … 800 × 12,006107 = 9 604,89', () => { lygu(sildymasMetams(butas({ sildymasMetams: 800 }), ik), 800, 800); lygu(sildymas(butas({ sildymasMetams: 800 }), ik, 10), 8000, 9604.89); });
  it('20. sertifikate 100 kWh/m²: 50 × 100 × 0,1033 = 516,50 … 651,50', () => lygu(sildymasMetams(butas({ kwhM2: 100 }), ik), 516.5, 651.5));
});

describe('Renovacija ir bendrija', () => {
  it('21. mokama 45 €/mėn., liko 7 m.: 45 × 12 × 7 = 3 780 abiem atvejais', () => lygu(renovacija(butas({ renovuotas: 'taip', renovImoka: 45, renovMetai: 7 }), ik, 10)!, 3780, 3780));
  it('22. liko 15 m., žiūrime 10: 45 × 120 = 5 400', () => lygu(renovacija(butas({ renovuotas: 'taip', renovImoka: 45, renovMetai: 15 }), ik, 10)!, 5400, 5400));
  it('23. suplanuota: 50 × 2,27 × 12 × 7 = 9 534 … 50 × 3,5 × 12 × 9 = 18 900', () => lygu(renovacija(butas({ renovacijaPlanuojama: 'taip' }), ik, 10)!, 9534, 18900));
  it('24. suplanuotos šildymas palankiai: kaip ir įmokos, po 3 m.: 3 × 439,025 + 7 × 206,60 = 2 763,28', () => expect(sildymas(butas({ renovacijaPlanuojama: 'taip' }), ik, 10).nuo).toBeCloseTo(2763.28, 1));
  it('25. nesuplanuota: į sumą neįeina, rizika atskirai 113,50 … 175 €/mėn.', () => { expect(renovacija(butas(), ik, 10)).toBeNull(); lygu(renovacijosRizika(butas(), ik)!, 113.5, 175); });
  it('26. bendrija: 50 × 0,2 × 12 × 10 = 1 200 … 450 × 12,006107 = 5 402,75', () => lygu(bendrija(butas(), ik, 10)[0], 1200, 5402.75));
});

describe('Paskola', () => {
  it('27. 100 000 €, 30 m., 6 %: 599,55', () => expect(anuitetas(100000, 6, 360)).toBeCloseTo(599.55, 2));
  it('28. 0 % palūkanų: 120 000 ÷ 240 = 500', () => expect(anuitetas(120000, 0, 240)).toBe(500));
  it('29. linijinis 120 000, 20 m., 6 %: pirma 500 + 600 = 1 100, paskutinė 502,50, palūkanos 0,005 × 120 000 × 241 ÷ 2 = 72 300', () => {
    const l = linijinis(120000, 6, 240); expect(l.pirma).toBeCloseTo(1100, 6); expect(l.paskutine).toBeCloseTo(502.5, 6); expect(l.palukanos).toBeCloseTo(72300, 4);
  });
  it('30. didžiausia įmoka 800, 6 %, 30 m.: 133 433 €', () => expect(maksPaskola(800, 6, 360)).toBeCloseTo(133433.29, 0));
  it('31. banko testas: pajamos 2 000, kitos 200: 1 000 − 200 = 800', () => {
    const f = fin({ pajamos: 2000, kitosImokos: 200, terminas: 30 });
    const t = bankoTestas(pagrindas(butas(), f, ik), f, ik)!;
    expect(t.proc).toBe(6); expect(t.maksImoka).toBe(800); expect(Math.round(t.maks)).toBe(133433);
  });
  it('32. likutis po 2 mėn.: 12 000, 12 %, 12 mėn., įmoka 1 066,19: 11 053,81 → 10 098,16', () => expect(likutis(12000, 12, 12, 2, 'anuitetas')).toBeCloseTo(10098.16, 1));
  it('33. palūkanos per 2 mėn.: 120 + 110,54 = 230,54', () => expect(palukanosPer(12000, 12, 12, 2, 'anuitetas')).toBeCloseTo(230.54, 1));
  it('34. linijinio palūkanos per 2 mėn.: 120 + 110 = 230', () => expect(palukanosPer(12000, 12, 12, 2, 'linijinis')).toBeCloseTo(230, 6));
  it('35. įnašas nuo mažesnės: kaina 120 000, vertė 110 000: paskola iki 99 000, įnašas 21 000', () => expect(pagrindas(butas({ vertinimas: 110000 }), fin(), ik).pradinis).toBe(21000));
  it('36. įnašas 15 % = 18 000 ir 30 % = 36 000', () => { expect(pagrindas(butas(), fin({ eile: 'turi' }), ik).pradinis).toBe(18000); expect(pagrindas(butas(), fin({ eile: 'antra' }), ik).pradinis).toBe(36000); });
  it('37. Euribor +2: palūkanos 3,1 + 1,2 + 2 = 6,3 %; 108 000 €, 30 m. = 668,49', () => expect(imokosEilute(pagrindas(butas(), fin(), ik), 'anuitetas', 2, fin()).nuo).toBeCloseTo(668.49, 1));
  it('38. lieka gyventi: 2 000 − (500…600) − 100 − (150…250) = 1 050 … 1 250', () => {
    const e = (nuo: number, iki: number) => ({ id: '', pav: '', vnt: '', nuo, iki, formule: '', zingsniai: [], ikainiai: [] });
    lygu(liekaGyventi(fin({ pajamos: 2000, kitosImokos: 100 }), e(500, 600), e(150, 250))!, 1050, 1250);
  });
});

describe('Viskas kartu', () => {
  it('39. suma lygi eilučių sumai, paskolos kūnas nepridedamas', () => {
    const s = suvestine(butas(), fin({ euribor: 3, marza: 1 }), ik, S);
    for (const n of [10, 20] as const) for (const g of ['nuo', 'iki'] as const) {
      const e = [...s.tk.pirkimas.eilutes, ...s.tk.remontas.eilutes, ...s.tk.laikotarpis[n].eilutes.eilutes];
      expect(s.tk.laikotarpis[n].viso[g]).toBeCloseTo(120000 + e.reduce((a, x) => a + x[g], 0), 6);
    }
    // 108 000, 4 %, 30 m.: įmoka 515,61; po 10 m. likutis 85 086; palūkanos = 61 873 − 22 914 = 38 959
    expect(eil(s.tk.laikotarpis[10].eilutes.eilutes, 'palukanos').nuo / 100).toBeCloseTo(389.59, 0);
  });
  it('40. be paskolos palūkanų eilutės nėra', () => expect(suvestine(butas(), fin({ suPaskola: false }), ik, S).tk.laikotarpis[10].eilutes.eilutes.some((e) => e.id === 'palukanos')).toBe(false));
  it('41. intervalas niekada neapsiverčia (nuo ≤ iki) įvairiems būstams', () => {
    for (const tipas of ['butas', 'namas'] as const) for (const sildymas of ['centrinis', 'dujos', 'elektra', 'siurblys', 'kietas', 'nezinoma'] as const)
      for (const klase of ['A++', 'C', 'G', 'nezinoma'] as const) for (const metai of [1935, 1978, 2000, 2025, null]) for (const renovacijaPlanuojama of ['taip', 'nezinoma'] as const) {
        const t = tikrojiKaina(butas({ tipas, sildymas, klase, metai, renovacijaPlanuojama, bukle: 'nezinoma' }), NUMATYTIEJI, S, 90000);
        for (const e of [...t.pirkimas.eilutes, ...t.remontas.eilutes, ...t.laikotarpis[10].eilutes.eilutes, ...t.laikotarpis[20].eilutes.eilutes]) {
          expect(Number.isFinite(e.nuo + e.iki)).toBe(true); expect(e.nuo, `${e.id} ${tipas} ${sildymas} ${klase} ${metai}`).toBeLessThanOrEqual(e.iki + 1e-9);
        }
      }
  });
});

describe('Kiek siūlyti', () => {
  const blogai = (...id: string[]) => Object.fromEntries(id.map((i) => [i, { atsakymas: 'blogai' as const, apimtis: 'viskas' as const }]));
  it('42. be radinių pasiūlymo nėra', () => expect(kiekSiulyti(butas(), ik, S).pasiulymas).toBeNull());
  it('43. langai, vonia ir elektra: 900+2 500+1 400 = 4 800 … 2 520+9 000+3 500 = 15 020', () => {
    const p = kiekSiulyti(butas({ apziura: blogai('langai', 'plyteles', 'skydelis') }), ik, S);
    lygu(p.suma, 4800, 15020); lygu(p.pasiulymas!, 104980, 115200);
  });
  it('44. rimtas radinys nevirsta suma, kol nėra sąmatos', () => {
    expect(kiekSiulyti(butas({ apziura: blogai('balkonas') }), ik, S).pasiulymas).toBeNull();
    lygu(kiekSiulyti(butas({ apziura: { balkonas: { atsakymas: 'blogai', samata: 3000 } } }), ik, S).suma, 3000, 3000);
  });
  it('45. dvi žymės apie tą pačią elektrą skaičiuojamos vieną kartą', () => lygu(kiekSiulyti(butas({ apziura: blogai('skydelis', 'nuotekio_rele') }), ik, S).suma, 1400, 3500));
  it('45a. vien nuotėkio relė: 40–150 €, ne visa instaliacija', () => { const x = butas({ apziura: { nuotekio_rele: { atsakymas: 'blogai' } } }); lygu(kiekSiulyti(x, ik, S).suma, 40, 150); expect(apziurosPoveikis(x, ik).elementai.elektra).toBeUndefined(); expect(apziurosPoveikis(x, ik).papildomi[0]).toMatchObject({ nuo: 40, iki: 150 }); });
  it('45b. langai „smulku“: 0 € ir „be kainos“, tikrojoje kainoje langų keitimo nebėra', () => {
    const x = butas({ apziura: { langai: { atsakymas: 'blogai', apimtis: 'smulku' } } }), d = kiekSiulyti(x, ik, S), p = apziurosPoveikis(x, ik);
    expect(d.pasiulymas).toBeNull(); expect(d.argumentai[0].verte).toBeNull(); expect(p.beKainos.map((q) => q.id)).toEqual(['langai']); expect(remontas(x, ik, S, p.elementai).eilutes.map((e) => e.id)).not.toContain('langai');
  });
  it('45c. apimtis nežinoma: į pasiūlymą neįeina, lieka tik patvirtinta relė (vadovo 16)', () => {
    lygu(kiekSiulyti(butas({ apziura: { langai: { atsakymas: 'blogai' } } }), ik, S).suma, 0, 0);
    lygu(kiekSiulyti(butas({ apziura: { skydelis: { atsakymas: 'blogai', apimtis: 'nezinau' }, nuotekio_rele: { atsakymas: 'blogai' } } }), ik, S).suma, 40, 150);
  });
  it('46. kapitalinis remontas nurodytas: elektros antrą kartą neatimame', () => expect(kiekSiulyti(butas({ bukle: 'kapitalinis', apziura: blogai('skydelis') }), ik, S).pasiulymas).toBeNull());
});

describe('Nuoma prieš pirkimą', () => {
  it('47. be palūkanų, grąžos ir augimo: 100 000 grynais, nuoma 500: po 1 m. perkant 100 000 + 6 000, nuomojantis 100 000', () => {
    const r = nuomaPriesPirkima(100000, 0, 360, 'anuitetas', { nuoma: 500, nuomosAug: 0, bustoAug: 0, graza: 0, proc: 4, pradzia: 100000, savininko: 0, pardavimas: 0 }, 2);
    expect(r.eile[0].pirkti).toBeCloseTo(106000, 4); expect(r.eile[0].nuomotis).toBeCloseTo(100000, 4); expect(r.luzis).toBe(1);
  });
  it('48. išlaidos 10 000 prarandamos: su 500 € nuoma atsiperka po 20 mėn., tai yra 2 metais', () => {
    const r = nuomaPriesPirkima(100000, 0, 360, 'anuitetas', { nuoma: 500, nuomosAug: 0, bustoAug: 0, graza: 0, proc: 4, pradzia: 110000, savininko: 0, pardavimas: 0 }, 5);
    expect(r.luzis).toBe(2);
  });
});

describe('Nežinomi dalykai ir tai, kas į sumą neįeina', () => {
  it('49. būklė nežinoma: blogas galas yra vienas kapitalinis (50 × 1 200 = 60 000), elektra, vamzdžiai, vonia antrą kartą nepridedami', () => {
    const e = remontas(butas({ bukle: 'nezinoma', elementai: { langai: 'pakeista' } }), ik, S); expect(e.eilutes.map((x) => x.id)).toEqual(['bukle']); lygu(e, 500, 60000);
    lygu(remontas(butas({ bukle: 'nezinoma', elementai: { langai: 'pakeista', elektra: 'sena' } }), ik, S), 500 + 1400, 60000);
  });
  it('50. nieko nežinoti niekada nepigiau blogu atveju nei žinoti, kad reikia kapitalinio', () => {
    for (const tipas of ['butas', 'namas'] as const) expect(remontas(butas({ tipas, bukle: 'nezinoma' }), NUMATYTIEJI, S).iki).toBeCloseTo(remontas(butas({ tipas, bukle: 'kapitalinis' }), NUMATYTIEJI, S).iki, 6);
  });
  it('51. metai ir klasė nežinomi: 50 × 40 × 0,1033 = 206,60 … 50 × 150 × 0,1303 = 977,25', () => lygu(sildymasMetams(butas({ metai: null, klase: 'nezinoma' }), ik), 206.6, 977.25));
  it('52. jauna šeima: iki 120 000 € lieka tik 8,60 registrui, brangesniam būstui lengvatos nėra', () => {
    lygu(eil(pirkimoIslaidos(butas(), ik, 1000, true).eilutes, 'hipoteka'), 8.6, 8.6); lygu(eil(pirkimoIslaidos(butas({ kaina: 120001 }), ik, 1000, true).eilutes, 'hipoteka'), 198.6, 238.5);
  });
  it('53. draudimas per 20 m.: 70 × 20 = 1 400 … 250 × 20 = 5 000, ir tik su paskola', () => {
    lygu(eil(galiPrisideti(butas(), ik, S, 1000, 20).eilutes, 'draudimas'), 1400, 5000); expect(galiPrisideti(butas(), ik, S, 0, 20).eilutes.some((e) => e.id === 'draudimas')).toBe(false);
  });
  it('54. 10 metų namo šilumos siurblys per 20 m. bus keičiamas, o į būtiną remontą dar neįeina', () => {
    const b = butas({ tipas: 'namas', metai: 2016, sildymas: 'siurblys', klase: 'A+' }), k = NUMATYTIEJI.katilas_siurblys;
    expect(remontas(b, NUMATYTIEJI, S).eilutes.some((e) => e.id === 'katilas')).toBe(false);
    const e = eil(galiPrisideti(b, NUMATYTIEJI, S, 0, 20).eilutes, 'keitimai'); expect(e.zingsniai.some((z) => z.pav.startsWith('Šildymo įrenginys'))).toBe(true); expect(e.nuo).toBeGreaterThanOrEqual(k.nuo);
  });
  it('55. suplanuota renovacija matoma mėnesio mokesčiuose: 0 … 50 × 3,5 = 175 daugiau', () => {
    const a = bustoMenuo(butas(), ik, { nuo: 0, iki: 0 }), c = bustoMenuo(butas({ renovacijaPlanuojama: 'taip' }), ik, { nuo: 0, iki: 0 }); lygu({ nuo: c.nuo - a.nuo, iki: c.iki - a.iki }, 0, 175);
  });
});

/** Trys projekto vadovo pavyzdžiai (DUOMENYS/05-skaiciavimo-taisykles.md) su tikrais įkainiais. Remontas ten duotas atskirai, todėl jo nelyginame. */
describe('Vadovo pavyzdžiai centų tikslumu', () => {
  const v: [string, Partial<Bustas>, Partial<Finansai>, Record<string, number[]>][] = [
    ['B01', { kaina: 95000, plotas: 50, vieta: 'Kaunas', klase: 'E', bendrijosMokestis: 20 }, {}, { sandoris: [682.29, 1379.06, 682.29, 1379.06], sildymas: [4390.25, 11203.08, 8780.5, 26259.07], bendrija: [2400, 2751.33, 4800, 6448.89], palukanos: [33771.35, 39594.15, 58097.88, 68796.77] }],
    ['B02', { kaina: 210000, plotas: 62, vieta: 'Vilnius', klase: 'A', bendrijosMokestis: 45, objektai: 3 }, { eile: 'turi', terminas: 25 }, { sandoris: [1142.17, 2300.29, 1142.17, 2300.29], sildymas: [2232, 5404.98, 4464, 12668.82], bendrija: [5400, 6190.49, 10800, 14510], palukanos: [67848.83, 79623.55, 108754.67, 128867.07] }],
    ['B03', { kaina: 60000, plotas: 48, vieta: 'Šiauliai', klase: 'B', bendrijosMokestis: 15, renovuotas: 'taip', renovImoka: 62, renovMetai: 12 }, { suPaskola: false }, { sandoris: [244.19, 291.86, 244.19, 291.86], sildymas: [1482.24, 3590.93, 2964.48, 8416.83], bendrija: [1800, 2063.5, 3600, 4836.67], renovacija: [7440, 7440, 8928, 8928] }],
  ];
  // Vadovas skaičiavo, kai naujo namo šiluma buvo 40–67 kWh/m². Po 12-28 audito įkainis 35–60, o čia tikriname formulę, todėl paliekame jo ruožą.
  const V: Ikainiai = { ...NUMATYTIEJI, kwh_naujas: { ...NUMATYTIEJI.kwh_naujas, nuo: 40, iki: 67 } };
  for (const [vardas, b, f, laukiama] of v) it(vardas, () => {
    const s = suvestine(butas(b), fin(f), V, S), l = s.tk.laikotarpis;
    for (const [id, x] of Object.entries(laukiama)) {
      const a = id === 'sandoris' ? s.tk.pirkimas : eil(l[10].eilutes.eilutes, id), c = id === 'sandoris' ? s.tk.pirkimas : eil(l[20].eilutes.eilutes, id);
      [a.nuo, a.iki, c.nuo, c.iki].forEach((y, i) => expect(y, `${id} ${i}`).toBeCloseTo(x[i], 1));
    }
    const rem = s.tk.remontas; expect(l[10].viso.nuo - rem.nuo - b.kaina!).toBeCloseTo(Object.values(laukiama).reduce((a, x) => a + x[0], 0), 1); expect(l[20].viso.iki - rem.iki - b.kaina!).toBeCloseTo(Object.values(laukiama).reduce((a, x) => a + x[3], 0), 1);
  });
});

describe('Įkainių lentelė', () => {
  const kodas = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && !f.endsWith('skaiciai/ikainiai.ts')).map((f) => readFileSync(`src/${f}`, 'utf8')).join('\n');
  const naudojamas = (id: string) => new RegExp(`(ik\\.|')${id}\\b`).test(kodas) || (id.startsWith('trukme_') && kodas.includes('trukme_${'));
  it('kiekvienas keičiamas įkainis tikrai naudojamas', () => expect(Object.keys(NUMATYTIEJI).filter((i) => !TIK_ZINIAI.has(i) && !naudojamas(NUMATYTIEJI[i].vietoj ?? i))).toEqual([]));
  it('kiekvienas turi datą, tvarkingą ruožą ir šaltinį arba žymą „prielaida“', () => {
    for (const [id, x] of Object.entries(NUMATYTIEJI)) { expect(x.patikrinta, id).toMatch(/^20\d\d-\d\d-\d\d$/); expect(x.nuo, id).toBeLessThanOrEqual(x.iki); expect(x.prielaida || x.saltiniai.length > 0, id).toBe(true); }
  });
});

describe('NT mokestis (vadovo 14 užduotis) ir banko ribos (15)', () => {
  const nt = (p: Partial<Bustas>) => ntMokestis(butas(p), ik);
  it('120 000 nedeklaruota 140; 300 000 nedeklaruota 700; 500 000 deklaruota nuo 50', () => {
    lygu(nt({ kaina: 120000, gyvens: 'ne' }), 140, 140); lygu(nt({ kaina: 300000, gyvens: 'ne' }), 700, 700); lygu(nt({ kaina: 500000, gyvens: 'taip' }), 50, 500); lygu(nt({ kaina: 400000, gyvens: 'taip' }), 0, 0);
    lygu(nt({ kaina: 120000 }), 0, 140); lygu(nt({ kaina: 300000, mokestineVerte: 120000, gyvens: 'ne' }), 140, 140);
  });
  it('virš milijono: 300 + 800 + 1 200 + 3 200 + 1 % dalies virš', () => expect(ntKitas(1100000)).toBeCloseTo(300 + 800 + 1200 + 3200 + 1000, 6));
  it('pajamos 2 000, kitos 200, 30 m.: rodome 133 000, tikslus 133 433', () => {
    const f: Finansai = { ...TUSCI_FINANSAI, pajamos: 2000, kitosImokos: 200 }, t = bankoTestas(pagrindas(butas(), f, ik), f, ik)!;
    expect(Math.floor(t.maks)).toBe(133433); expect(zemyn(t.maks)).toBe(133000); expect(t.maksKaina).toBeCloseTo(t.maks / 0.9, 6);
    const g = { ...f, pradinis: 10000 }; expect(bankoTestas(pagrindas(butas(), g, ik), g, ik)!.maksKaina).toBeCloseTo(100000, 6);
  });
});
describe('Skaičių skaitymas', () => {
  it.each([['2.400', true, 2400], ['20.000', true, 20000], ['89.000,50', true, 89000.5], ['89 000 Eur', true, 89000], ['89,000', true, 89000], ['1.234.567', true, 1234567], ['12,5', true, 12.5], ['51,3 m²', false, 51.3], ['3,16 %', false, 3.16], ['3.156', false, 3.156], ['51.3', false, 51.3], ['abc', true, null], ['', true, null]] as const)('„%s“ (pinigai: %s) → %s', (a, p, n) => expect(skaityti(a, p)).toBe(n));
});
