import { describe, expect, it } from 'vitest';
import { isnarstyti } from '../src/skaiciai/skelbimas';

const B = 'Parduodamas 2 kambarių butas Vilniuje, 52 m², 3/6 a. Kaina 165 000 €. ';
const r = (t: string) => { const x = isnarstyti(t, 2026); return { x, p: (x.radimai.find((y) => y.laukas === 'priedai')?.reiksme ?? {}) as Record<string, { kas: string; suma: number | null }>, s: x.signalai.map((y) => y.id), kl: x.abejones.find((y) => y.laukas === 'priedai') }; };
const Y = { kas: 'yra', suma: null }, N = { kas: 'nereikia', suma: null }, R = (suma: number | null = null) => ({ kas: 'reikia', suma });

describe('Naujas butas: kas įeina į kainą', () => {
  it.each<[string, object]>([
    ['Požeminio parkavimo vieta – 18 000 €, sandėliukas – 5 000 €, perkami atskirai.', { parkavimas: R(18000), sandeliukas: R(5000) }],
    ['Į kainą įskaičiuota parkavimo vieta kieme ir sandėliukas. Virtuvės baldai ir buitinė technika į kainą neįeina.', { parkavimas: Y, sandeliukas: Y, virtuve: R() }],
    ['Butas pilnai įrengtas su virtuvės komplektu ir buitine technika. Automobilio stovėjimo vieta aikštelėje būtina įsigyti papildomai už 15 000 Eur. Sandėliuko nėra.', { virtuve: Y, parkavimas: R(15000), sandeliukas: N }],
    ['Automobilio stovėjimo vietą požeminėje aikštelėje, Nr. 14, būtina įsigyti papildomai už 15 000 Eur.', { parkavimas: R(15000) }],
    // Kitokie sakiniai
    ['Parkavimo vieta į kainą neįskaičiuota.', { parkavimas: R() }],
    ['Butas parduodamas su daline apdaila, be virtuvės.', { virtuve: R() }],
    ['Parkavimo vieta nėra įskaičiuota į kainą, sandėliukas įskaičiuotas.', { parkavimas: R(), sandeliukas: Y }],
    ['Į kainą įeina:\n- parkavimo vieta\n- sandėliukas\nMokėjimas dalimis.', { parkavimas: Y, sandeliukas: Y }],
    ['Papildomai:\n• parkavimo vieta 16 500 €\n• sandėliukas 4,5 tūkst. €', { parkavimas: R(16500), sandeliukas: R(4500) }],
    ['Butui priklauso sandėliukas rūsyje, o parkavimo vieta perkama atskirai, 14 000 €.', { sandeliukas: Y, parkavimas: R(14000) }],
    ['Parkavimo vieta, sandėliukas ir virtuvės baldai į kainą neįeina.', { parkavimas: R(), sandeliukas: R(), virtuve: R() }],
    ['Sandėliukas įskaičiuotas į kainą ir parkavimo vieta perkama atskirai.', { sandeliukas: Y, parkavimas: R() }],
    ['Butas parduodamas kartu su sandėliuku ir parkavimo vieta.', { sandeliukas: Y, parkavimas: Y }],
    ['Kaina nurodyta be parkavimo vietos.', { parkavimas: R() }],
    ['Į kainą įeina viskas, išskyrus parkavimo vietą.', { parkavimas: R() }],
    ['Parkavimo vieta ir sandėliukas – 20 000 €.', { parkavimas: R(), sandeliukas: R() }],
    ['Sandėliukas nuo 4 200 €.', { sandeliukas: R() }],
    ['Virtuvės baldai lieka naujiems šeimininkams.', { virtuve: Y }],
    ['Virtuvė – 7 500 €, neįeina į kainą.', { virtuve: R(7500) }], ['Į kainą neįskaičiuota: virtuvė, parkavimo vieta (15 900 €).', { virtuve: R(), parkavimas: R(15900) }],
    ['Butas neturi sandėliuko, tačiau yra parkavimo vieta už papildomą mokestį.', { sandeliukas: N, parkavimas: R() }], ['Parkavimo vieta įtraukta į kainą (vertė 15 000 €).', { parkavimas: Y }],
    // Abejotina: nepildome
    ['yra sandėliukas. namas nerenovuotas. keičiu į 1k', {}],
    ['Prie namo yra parkavimo vieta.', {}], ['Uždaras kiemas su parkavimo vieta.', {}], ['Svetainė su virtuve 24 m², rūsyje sandėliukai.', {}],
    ['Sandėliukas įskaičiuotas į bendrą plotą.', {}], ['Parkavimo vieta nuomojama už 50 €/mėn.', {}], ['Virtuvė bus įrengta pagal jūsų projektą.', {}], ['Problemų su parkavimu nėra.', {}],
    ['Sandėliukas įeina į kainą. Sandėliukas parduodamas atskirai.', {}], ['Kaina su PVM, butas su atskira virtuve.', {}], ['Yra sandėliukas, baldai parduodami atskirai.', {}],
  ])('%s', (t, p) => expect(r(B + t).p).toEqual(p));

  it.each([['Yra galimybė įsigyti sandėliuką.', 'sandeliukas', null], ['Galima įsigyti parkavimo vietą už 12 000 €.', 'parkavimas', 12000], ['Parkavimo vieta po žeme 14 000 EUR (neprivaloma).', 'parkavimas', 14000]] as const)('siūloma, bet neprivaloma: klausia, ar pirks: %s', (t, id, suma) => {
    const x = r(B + t); expect(x.p).toEqual({}); expect(x.kl?.variantai.map((y) => y.reiksme)).toEqual([{ [id]: R(suma) }, { [id]: N }]); expect(x.s.includes('kaina_atskirai')).toBe(suma !== null);
  });
  it('senam butui neklausia, namui neįrašo', () => { expect(r(B + 'Statyta 1985 m. Yra galimybė įsigyti sandėliuką.').kl).toBeUndefined(); expect(r('Parduodamas namas 120 m², 150 000 €. Sandėliuko nėra.').p).toEqual({}); });
  it('kiekviena dalis turi savo pavadinimą ir citatą', () => {
    const d = r(B + 'Požeminio parkavimo vieta – 18 000 €, sandėliukas – 5 000 €, perkami atskirai.').x.radimai.find((y) => y.laukas === 'priedai')!.dalys!;
    expect(d.map((x) => [x.id, x.pav])).toEqual([['parkavimas', 'Parkavimo vieta'], ['sandeliukas', 'Sandėliukas']]); expect(d[0].citata).toContain('18 000 €'); expect(d[1].citata).toContain('5 000 €');
  });
  it('buto kaina nelaikoma vietos kaina', () => { expect(r('Butas Vilniuje su parkavimo vieta 165 000 €, 52 m²').p.parkavimas?.suma ?? null).toBeNull(); expect(r(B + 'Parkavimo vieta 18 000 €').x.radimai.find((y) => y.laukas === 'kaina')?.reiksme).toBe(165000); });
  it('„buto kaina + vieta su kaina“: buto kaina lieka buto', () => {
    for (const t of ['Butas Vilniuje 160 000 € + parkavimo vieta 12 000 €.', 'Butas Vilniuje, kaina 160 000 € + parkavimo vieta 12 000 €']) { const x = r(t); expect(x.x.radimai.find((y) => y.laukas === 'kaina')?.reiksme, t).toBe(160000); expect(x.p, t).toEqual({ parkavimas: R(12000) }); expect(x.s).not.toContain('kaina_atskirai'); }
    expect(r('Butas Vilniuje 160 000 € + garažas').s).not.toContain('kaina_atskirai');
  });
  it('kaina_atskirai: įrašytų sumų nekartoja, kitą sumą parodo', () => {
    expect(r(B + 'Požeminio parkavimo vieta – 18 000 €, sandėliukas – 5 000 €, perkami atskirai.').s).not.toContain('kaina_atskirai');
    const x = r(B + 'Parkavimo vieta – 18 000 €. Garažas – 25 000 €, parduodamas atskirai.'); expect(x.p).toEqual({ parkavimas: R(18000) }); expect(x.x.signalai.find((y) => y.id === 'kaina_atskirai')?.citata).toContain('25 000');
  });
});

describe('Naujas butas: ar namas baigtas', () => {
  it.each([
    ['Baigtumas 92 %.', 'Namas dar nebaigtas: skelbime baigtumas 92 %', '92'], ['Namo baigtumas šiuo metu siekia 85 proc.', 'Namas dar nebaigtas: skelbime baigtumas 85 %', '85'], ['Pastato 80 % baigtumas.', 'Namas dar nebaigtas: skelbime baigtumas 80 %', '80'],
    ['Pridavimas numatomas 2027 m. I ketv.', 'Namas dar nebaigtas: skelbime pridavimas numatomas 2027 m.', '2027'], ['Statybos pabaiga 2027 m.', 'Namas dar nebaigtas: skelbime statybos pabaiga numatoma 2027 m.', '2027'],
    ['Namas bus priduotas 2027 m. pavasarį.', 'Namas dar nebaigtas: skelbime pridavimas numatomas 2027 m.', '2027'], ['Planuojama statybų pabaiga – 2027 m. II ketv.', 'Namas dar nebaigtas: skelbime statybos pabaiga numatoma 2027 m.', '2027'], ['2027 m. planuojamas pridavimas.', 'Namas dar nebaigtas: skelbime pridavimas numatomas 2027 m.', '2027'],
  ])('%s', (t, pr, c) => { const x = r(B + t), z = x.x.signalai.find((y) => y.id === 'neuzbaigta')!; expect(z.tekstas.startsWith(pr), z.tekstas).toBe(true); expect(z.svoris).toBe(3); expect(z.citata).toContain(c); expect(x.s).not.toContain('neiregistruota'); });
  it.each(['Baigtumas 100 %.', '100 % baigtumas, dalinė apdaila.', 'Baigtumo procentas – 100 %.', 'Dalinė apdaila.', 'Namas priduotas 2025 m.', 'Statybos pabaiga 2024 m.', 'Šalia statomas naujas namas.'])('baigtas arba nežinia: %s', (t) => { const s = r(B + t).s; expect(s).not.toContain('neuzbaigta'); expect(s).not.toContain('neiregistruota'); });
  it('šių metų pabaiga: gali būti nebaigtas, ne tikrai', () => { const z = r(B + 'Statybos pabaiga 2026 m.').x.signalai.find((y) => y.id === 'neuzbaigta')!; expect(z.tekstas).toMatch(/^Namas gali būti dar nebaigtas/); expect(z.svoris).toBe(2); });
  it('neįregistruota kita ko nors dalis lieka', () => expect(r(B + 'Baigtumas 92 %. Neįteisinta lodžija.').s).toEqual(expect.arrayContaining(['neuzbaigta', 'neiregistruota'])));
});

describe('Naujas butas: būklė', () => {
  it.each([['2026 m. statybos name. Butas pilnai įrengtas.', 'naujas'], ['2026 m. statybos, pilnai įrengtas su virtuvės komplektu.', 'naujas'], ['1985 m. statybos, pilnai įrengtas.', 'tvarkingas'], ['2026 m. statybos, dalinė apdaila.', 'daline'], ['2026 m. statybos. Butas nėra pilnai įrengtas.', undefined]])('%s', (t, v) => expect(r(B + t).x.radimai.find((y) => y.laukas === 'bukle')?.reiksme).toBe(v));
});
