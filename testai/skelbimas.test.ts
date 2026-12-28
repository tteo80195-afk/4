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

describe('Įvairiai parašyti skelbimai (išgalvoti)', () => {
  const l = (t: string) => Object.fromEntries(isnarstyti(t, 2026).radimai.map((r) => [r.laukas, r.reiksme]));
  it('lentelės pavidalo', () => expect(l('Kaunas, Dainava, 2 kambarių butas\nKaina: 89 000 € (1 735 €/m²)\nPlotas: 51,30 m²\nKambarių sk.: 2\nAukštas: 3\nAukštų sk.: 5\nMetai: 1978\nPastato tipas: Blokinis\nŠildymas: Centrinis kolektorinis\nĮrengimas: Įrengtas\nPastato energijos suvartojimo klasė: D')).toEqual({ kaina: 89000, plotas: 51.3, metai: 1978, kambariai: 2, aukstas: 3, aukstu: 5, sienos: 'blokinis', sildymas: 'centrinis', klase: 'D', bukle: 'tvarkingas', tipas: 'butas', vieta: 'Kaunas' }));
  it('namas rajone, „renovuotas nebuvo“ nėra „renovuotas“', () => expect(l('PARDUODAMAS NAMAS Klaipėdos raj. Namo plotas 142 kv.m, sklypas 8,5 a. Statyba 2016 m., renovuotas nebuvo. Karkasinis. Šildymas oras-vanduo. KAINA 239.000 EUR')).toMatchObject({ kaina: 239000, plotas: 142, metai: 2016, renovuotas: 'ne', vieta: 'Klaipėdos r.', tipas: 'namas', sildymas: 'siurblys' }));
  it('trumpiniai', () => expect(l('Butas Šiauliuose, 2 kamb. 47/30/7 kv.m, 9/9 a. mon., centr. šild., 1989 m.st., kaina 52000 Eur')).toMatchObject({ plotas: 47, sienos: 'monolitinis', sildymas: 'centrinis', metai: 1989, kaina: 52000 }));
  it('mažai tvarkingas tekstas', () => expect(l('Parduodu vieno kambario butą Vilniuje, 31.5kv/m, 4 aukštas iš 5, mūrinis namas 1961m. Name atlikta renovacija 2021 m, B klasė. Mėnesio mokesčiai 45 eur. 79900€')).toMatchObject({ kaina: 79900, plotas: 31.5, aukstas: 4, aukstu: 5, metai: 1961, renovuotas: 'taip', klase: 'B', kambariai: 1 }));
  it('sodyba: bendras plotas, ne gyvenamas', () => expect(l('Senas rąstinis namas Šilutės r. su 25 arų sklypu. Gyvenamas plotas 64 m2, bendras 88 m2. Statytas 1936 metais. Krosninis šildymas. Kaina tik 27 tūkst. eur!')).toMatchObject({ kaina: 27000, plotas: 88, tipas: 'namas', vieta: 'Šilutės r.', sienos: 'medinis' }));
  it('buvusi kaina neimama', () => expect(l('Butas Panevėžyje, 74 kv.m. Kaina buvo 65 000, dabar 59 000 €')).toMatchObject({ kaina: 59000 }));
});
