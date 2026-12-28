import { describe, expect, it } from 'vitest';
import { isnarstyti } from '../src/skaiciai/skelbimas';
const imti = (t: string) => Object.fromEntries(isnarstyti(t, 2026).radimai.map((r) => [r.laukas, r.reiksme]));

describe('Skelbimo narstymas (tekstai išgalvoti)', () => {
  it('lentelės tipo skelbimas', () => {
    expect(imti(`Kaina: 89 000 € (1 745 €/m²)
Plotas: 51,23 m²
Kambarių sk.: 2
Aukštas: 3
Aukštų sk.: 5
Metai: 1978
Pastato tipas: Blokinis
Šildymas: Centrinis kolektorinis
Įrengimas: Įrengtas
Pastato energijos suvartojimo klasė: E`)).toMatchObject({ kaina: 89000, plotas: 51.23, kambariai: 2, aukstas: 3, aukstu: 5, metai: 1978, sienos: 'blokinis', sildymas: 'centrinis', bukle: 'tvarkingas', klase: 'E' });
  });
  it('laisvas tekstas', () => {
    expect(imti('Skubiai parduodamas šviesus 3 kambarių butas Kaune, 64 kv.m, 2/9 a., mūrinis namas statytas 1985 metais. Reikalingas kosmetinis remontas. Kaina 112 tūkst. eurų, derinama.'))
      .toMatchObject({ kaina: 112000, plotas: 64, kambariai: 3, aukstas: 2, aukstu: 9, metai: 1985, sienos: 'murinis', bukle: 'kosmetinis', vieta: 'Kaunas', tipas: 'butas' });
  });
  it('kaina už m² ir mokestis per mėnesį nėra būsto kaina', () => {
    expect(imti('Butas. 1 950 €/m². Mokestis bendrijai 25 €/mėn. Kaina 97.500 EUR')).toMatchObject({ kaina: 97500, bendrijosMokestis: 25 });
  });
  it('sklypo ir balkono plotas nėra būsto plotas', () => {
    expect(imti('Parduodamas gyvenamasis namas su 8 a sklypu. Balkonas 6 m², namo plotas 142,5 m². Karkasinis, 2019 m. statybos, šildymas oras–vanduo, A+ klasė')).toMatchObject({ plotas: 142.5, tipas: 'namas', sienos: 'karkasinis', metai: 2019, sildymas: 'siurblys', klase: 'A+' });
  });
  it('renovuotas ir nerenovuotas', () => {
    expect(imti('Butas renovuotame name, renovacijos įmoka 38 €/mėn.')).toMatchObject({ renovuotas: 'taip', renovImoka: 38 });
    expect(imti('Namas nerenovuotas').renovuotas).toBe('ne');
    expect(imti('Namo renovacija planuojama 2028 m.')).toMatchObject({ renovacijaPlanuojama: 'taip' });
  });
  it('sena mediena ir krosnis', () => expect(imti('Parduodama sodyba, rąstinis namas, 1938 m. statybos, šildymas: malkomis')).toMatchObject({ tipas: 'namas', sienos: 'medinis', metai: 1938, sildymas: 'kietas' }));
  it('dalinė apdaila', () => expect(imti('Naujos statybos butas su daline apdaila, monolitinis namas, 45 m2, 135 000 Eur')).toMatchObject({ bukle: 'daline', plotas: 45, kaina: 135000, sienos: 'monolitinis' }));
  it('signalai', () => {
    const s = isnarstyti('Parduodama 1/2 namo dalis sodų bendrijoje, tik už grynuosius, statyba neįregistruota, baigtumas 80 %').signalai.map((x) => x.id);
    expect(s).toEqual(expect.arrayContaining(['dalis', 'sodai', 'tik_grynais', 'neiregistruota']));
  });
  it('tuščias ir nesusijęs tekstas nieko neišgalvoja', () => { expect(isnarstyti('').radimai).toEqual([]); expect(isnarstyti('Labas, kaip sekasi? Susitinkam 18 val.').radimai).toEqual([]); });
});
