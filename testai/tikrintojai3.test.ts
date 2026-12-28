import { describe, expect, it } from 'vitest';
import { klientoAtaskaita } from '../src/ataskaita/klientui';
import { pakeistiZenklus } from '../src/ataskaita/pdf';
import { NUMATYTIEJI as IKAINIAI } from '../src/skaiciai/ikainiai';
import { irasytiZodi, poMetuPakeitimo } from '../src/skaiciai/savininkas';
import { isnarstyti } from '../src/skaiciai/skelbimas';
import { pagrindas } from '../src/skaiciai/paskola';
import { poPlanas } from '../src/skaiciai/po';
import { naujasBustas, TUSCI_FINANSAI, TUSCIAS_MEISTRAS } from '../src/duomenys/saugykla';

const k = (t: string) => { const r = isnarstyti(t, 2026); return { kaina: r.radimai.find((x) => x.laukas === 'kaina')?.reiksme, klausia: r.abejones.find((x) => x.laukas === 'kaina')?.variantai.map((x) => x.reiksme), atskirai: r.signalai.some((x) => x.id === 'kaina_atskirai') }; };
describe('skelbimas: parama, bankas ir priklausiniai nėra buto kaina', () => {
  it.each([
    ['Butas 60 m² Kaune, 95 000 €, jauna šeima gali gauti paramą iki 18 000 €.', 95000], ['Butas 60 m² Kaune, 95 000 €. Tinka programai, kompensacija iki 30 000 €.', 95000], ['Butas 60 m², kaina 119 000 €. Bankas finansuoja iki 107 000 €.', 119000],
    ['Parduodamas 2 kambarių butas su sandėliuku 74 500 €', 74500], ['Parduodamas butas su parkavimo vieta 132 000 €', 132000], ['Butas su sandėliuku ir garažu 98 000 €', 98000], ['Garažas 12 000 €, butas 74 000 €', 74000],
    ['Butas 50 m². Kaina sumažinta nuo 99 000 € iki 92 000 €', 92000], ['Butas 50 m², kaina nupiginta iki 92 000 €, buvo 99 000 €', 92000],
  ])('%s', (t, v) => { expect(k(t)).toMatchObject({ kaina: v, klausia: undefined }); });
  it.each([
    ['Kaina 119 000 €, galima derėtis iki 112 000 €.', [112000, 119000]], ['Butas 142 000 €. Perkant su sandėliuku ir parkavimo vieta – 155 000 €', [142000, 155000]], ['Butas 79.000 EUR, butas+garažas 87.000 EUR', [79000, 87000]],
    ['Butas parduodamas už 62 tūkst. eurų, su sandėliuku ir garažu 70 tūkst. eurų', [62000, 70000]], ['Butas su baldais ir garažu 98 000 €. Jei garažo nereikia – 90 000 €', [90000, 98000]], ['Butas 79 000 €; butas + garažas 87 000 €; butas + garažas + sandėliukas 90 000 €', [79000, 87000, 90000]],
  ])('%s', (t, v) => { expect([...(k(t).klausia ?? [])].sort((a, b) => +a! - +b!)).toEqual(v); });
  it('į kainą įeinantis garažas nėra atskira suma', () => { expect(k('Butas 60 m². Kaina 88 000 €. Į kainą įeina garažas (vertė 10 000 €)')).toEqual({ kaina: 88000, klausia: undefined, atskirai: false }); });
  it('„tik butą“ grąžina vieną registro objektą', () => { expect(isnarstyti('Butas atskirai 79 000 €, kartu su garažu 87 000 €').abejones[0].variantai.map((x) => x.dar)).toEqual([{ objektai: null }, { objektai: 2 }]); });
});

describe('savininko žodis', () => {
  const b0 = naujasBustas({ tipas: 'butas', kaina: 80000, plotas: 50, metai: 1970, bukle: 'tvarkingas' }), z = (b: typeof b0, x: Parameters<typeof irasytiZodi>[2]) => ({ ...b, ...irasytiZodi(b, 'elektra', x, IKAINIAI, 2026) });
  it('pataisius statybos metus, „nekeista“ perskaičiuojama į abi puses', () => {
    const b = z(b0, { keista: 'ne' }); expect(b.elementai.elektra).toBe('sena');
    const n = poMetuPakeitimo(b, { ...b, metai: 2015 }, IKAINIAI, 2026); expect(n.elementai.elektra).toBeUndefined();
    expect(poMetuPakeitimo(n, { ...n, metai: 1970 }, IKAINIAI, 2026).elementai.elektra).toBe('sena');
  });
  it('ranka įrašyta būsena grįžta, kai žodis atšaukiamas', () => {
    const r = { ...b0, elementai: { elektra: 'sena' as const } }, t = z(r, { keista: 'taip', metai: 2019 }); expect(t.elementai.elektra).toBe('pakeista');
    expect(z(t, null).elementai.elektra).toBe('sena'); expect(z(r, { keista: 'nezino' }).elementai.elektra).toBe('sena'); expect(z(z(t, { keista: 'taip', metai: 2018 }), null).elementai.elektra).toBe('sena');
  });
  it('ranka po žodžio pakeistos būsenos metų pataisa neliečia', () => { const b = { ...z(b0, { keista: 'ne' }), elementai: { elektra: 'pakeista' as const } }; expect(poMetuPakeitimo(b, { ...b, metai: 2015 }, IKAINIAI, 2026).elementai.elektra).toBe('pakeista'); });
});

describe('meistro ataskaita', () => {
  const b = naujasBustas({ tipas: 'butas', apziurosTipas: 'blokinis', uzsakymas: { klientas: ' ', data: '2026-12-28', isvada: '', savi: [{ id: 'sav_1', pav: 'Šarūno LED apšvietimas' }, { id: 'sav_2', pav: 'A' }, { id: 'sav_3', pav: 'B' }, { id: 'sav_4', pav: 'C' }] }, apziura: { sav_1: { atsakymas: 'blogai' }, sav_2: { atsakymas: 'blogai', samata: 10.4 }, sav_3: { atsakymas: 'blogai', samata: 10.4 }, sav_4: { atsakymas: 'blogai', samata: 10.4 } } });
  const a = klientoAtaskaita(b, { ...TUSCIAS_MEISTRAS, vardas: '   ' }), l = a.blokai.find((x) => x.t === 'lentele')!;
  it('eilutės sudeda „Iš viso“', () => { expect(l.t === 'lentele' && [l.eil.map((e) => e[2]), l.suma![2]]).toEqual([['10,40', '10,40', '10,40'], '31,20']); });
  it('vardas iš tarpų nelaikomas parašu, meistro raidės nekeičiamos', () => { expect(a.parenge).toBeUndefined(); expect(a.po).toBe('Butas'); expect(JSON.stringify(a.blokai)).toContain('Be sąmatos liko: Šarūno LED apšvietimas'); });
  it('nė vienas ženklas PDF nedingsta tyliai', () => {
    const yra = (c: string) => /[ -~ąčęėįšųūžĄČĘĖĮŠŲŪŽ€óØłĄńć„“–²]/.test(c);
    expect(pakeistiZenklus('Drėgmė ≥ 60 %, plyšys ≤ 3 mm, Ø 32, ½ stogo', yra)).toBe('Drėgmė >= 60 %, plyšys <= 3 mm, Ø 32, 1/2 stogo');
    expect(pakeistiZenklus('Małgorzata Wójcik, Иван Щукин, a\tb, 漢', yra)).toBe('Małgorzata Wójcik, Ivan Ščukin, a b, ?');
  });
});
it('NT mokestis primenamas tik už metus, kuriais jau esate savininkas', () => {
  const b = naujasBustas({ tipas: 'butas', kaina: 80000, plotas: 50, metai: 1980 }), r = poPlanas(b, TUSCI_FINANSAI, IKAINIAI, '2027-01-20');
  expect(JSON.stringify(r)).toContain('2028-03-15');
});
it('mažesnis banko vertinimas pažymimas prie įnašo', () => { const f = TUSCI_FINANSAI; expect([70000, 90000, null].map((vertinimas) => pagrindas(naujasBustas({ kaina: 79000, vertinimas }), f, IKAINIAI).vertinimasMazesnis)).toEqual([true, false, false]); });
