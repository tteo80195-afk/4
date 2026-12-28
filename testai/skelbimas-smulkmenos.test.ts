import { describe, expect, it } from 'vitest';
import { isnarstyti } from '../src/skaiciai/skelbimas';

const r = (t: string) => { const x = isnarstyti(t, 2026); return { ...x, v: Object.fromEntries(x.radimai.map((y) => [y.laukas, y.reiksme])), q: Object.fromEntries(x.abejones.map((y) => [y.laukas, y.variantai.map((z) => z.pav)])) }; };
describe('Skaitytuvo smulkmenos (vadovo 19)', () => {
  it.each(['Nuomojamas 2 kambarių butas Kaune, 45 m², 650 eur/mėn.', 'Išnuomojamas butas Vilniuje, 40 kv. m, kaina 550 €/mėn.', 'Nuomoju butą ilgam laikui, 500 eur'])('nuomos skelbimas: %s', (t) => { const x = r(t); expect(x.perspejimas?.id).toBe('nuoma'); expect(x.radimai).toEqual([]); });
  it.each(['Parduodamas išnuomotas butas Kaune, 45 m², 65 000 €, nuoma 450 €/mėn.', 'Butas Kaune 45 m², kaina 65 000 €. Galima nuomoti.'])('ne nuomos skelbimas: %s', (t) => { const x = r(t); expect(x.perspejimas).toBeUndefined(); expect(x.v.kaina).toBe(65000); });
  it('„blokas“ yra blokinis namas', () => expect(r('Parduodu 2k butą, blokas, 5/9, 48 kv, 72 tūkst.').v.sienos).toBe('blokinis'));
  it.each([['Dainavoj', ['Kaunas']], ['Naujamiestyje', ['Vilnius', 'Klaipėda', 'Panevėžys']], ['Žirmūnuose', ['Vilnius']], ['Šilainiuose', ['Kaunas']]] as const)('%s be miesto: klausia miesto', (k, m) => { const x = r(`Parduodamas butas ${k}, 3 k., 65 m², 145 000 €`); expect(x.v.vieta).toBeUndefined(); expect(x.q.vieta).toEqual(m); });
  it('miestas parašytas: nebeklausia', () => { const x = r('Parduodamas butas Kaune, Dainavoje, 65 m², 145 000 €'); expect(x.v.vieta).toBe('Kaunas'); expect(x.q.vieta).toBeUndefined(); });
  it('dvi kainos: klausia, kurią imti, ir pasako, kuri su garažu', () => { const x = r('Parduodamas butas 2 kamb. 50 m² Šiauliuose. Kaina 79 000 €, su garažu 87 000 €.'); expect(x.v.kaina).toBeUndefined(); expect(x.q.kaina.map((y) => y.replace(/\s/g, ' '))).toEqual(['79 000 €', '87 000 € su garažu']); });
  it('loftas yra butas', () => expect(r('Parduodamas loftas Vilniuje, 60 m², 120 000 €').v.tipas).toBe('butas'));
  it('ne lietuviškas tekstas: įspėja, bet kainą ir plotą paima', () => { const x = r('Apartment for sale in Kaunas, 2 rooms, 51 m2, built 1978, gas heating, price 89 000 EUR'); expect(x.perspejimas?.id).toBe('kalba'); expect(x.v).toMatchObject({ kaina: 89000, plotas: 51 }); expect(r('Butas Kaune 51 m², built 1978, gas heating, 89 000 €').perspejimas?.id).toBe('kalba'); expect(r('Продаётся квартира в Вильнюсе, 51 м2, 89000 €').perspejimas?.id).toBe('kalba'); });
});
