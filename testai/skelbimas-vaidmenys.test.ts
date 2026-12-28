import { describe, expect, it } from 'vitest';
import { isnarstyti } from '../src/skaiciai/skelbimas';

const r = (t: string) => { const x = isnarstyti(t, 2026); return { v: Object.fromEntries(x.radimai.map((y) => [y.laukas, y.reiksme])), q: x.abejones.map((y) => y.laukas) }; };
describe('Skelbimo vietos, kurias rado penki vaidmenys ir septintas rinkinys', () => {
  it.each([
    ['Butas Kaune, po kosmetinio remonto, 60 000 €', 'bukle', 'tvarkingas'], ['Butas Kaune, reikia kosmetinio remonto, 60 000 €', 'bukle', 'kosmetinis'],
    ['Butas Kaune. Pastatymo metai 1988. 60 000 €', 'metai', 1988], ['Butas Kaune\nMetai 1961\nKaina 60 000 €', 'metai', 1961],
    ['Namas Šiauliuose, 2a mūrinis, 120 m², 90 000 €', 'aukstu', 2], ['Namas, tipas: medinis, apmūrytas plytomis, 30 000 €', 'sienos', 'medinis'],
    ['Butas, namas: monolitinis su plytų mūro užpildu, 90 000 €', 'sienos', 'monolitinis'], ['Butas Alytuje, blok., 1987 m. Namas neren. 56 500 €', 'renovuotas', 'ne'],
  ])('%s', (t, k, v) => expect(r(t).v[k]).toBe(v));
  it('servitutas keliui: neaišku, kam jis skirtas, todėl klausia', () => expect(r('Parduodamas namas, yra servitutas keliui, 60 000 €').q).toContain('kelias'));
  it.each([
    ['Parduodamas namas. Pakeisti langai, naujas dujinis katilas. 60 000 €', { langai: 'pakeista', katilas: 'pakeista' }], ['Butas, langai keisti, vamzdžiai pakeisti, 50 000 €', { langai: 'pakeista', vamzdynai: 'pakeista' }],
    ['Butas, reikia pakeisti langus, 50 000 €', undefined], ['Butas, langai nekeisti, 50 000 €', undefined], ['Butas, langai pakeisti iš dalies, 50 000 €', undefined], ['Namas, stogas keistas 1998 m., 50 000 €', undefined], ['Butas, naujas namo stogas, naujas katilas name, 50 000 €', undefined],
  ])('jau pakeisti dalykai: %s', (t, v) => expect(r(t).v.elementai).toEqual(v));
});
