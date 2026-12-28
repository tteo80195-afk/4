import { describe, expect, it } from 'vitest';
import { kitamPunktai, skaitytiAtsakyma, zinuteKitam } from '../src/skaiciai/kitam';
import { naujasBustas } from '../src/duomenys/saugykla';

const a = (t: string, n = 12) => skaitytiAtsakyma(t, n).map((x) => [x.nr, x.atsakymas, x.pastaba]);
describe('Apžiūra per žinutę', () => {
  it('viena eilute', () => expect(a('1 gerai, 2 blogai dėmė kampe, 3 nemačiau')).toEqual([[1, 'gerai', ''], [2, 'blogai', 'dėmė kampe'], [3, 'nematau', '']]));
  it('po vieną eilutėje, su taškais ir pastabomis', () => expect(a('1. Gerai\n2) blogai - 60 cm nuo grindų drėgna\n10: nežinau')).toEqual([[1, 'gerai', ''], [2, 'blogai', '60 cm nuo grindų drėgna'], [10, 'nematau', '']]));
  it('be varnelių ir trumpai', () => expect(a('1 ok 2 ne, prakiures 3 nemaciau 4 g 5 b')).toEqual([[1, 'gerai', ''], [2, 'blogai', 'prakiures'], [3, 'nematau', ''], [4, 'gerai', ''], [5, 'blogai', '']]));
  it('atsakymas po nukopijuotu klausimu', () => expect(a('1. Ar sienos lygios ir be plyšių? gerai\n2. Ar rūsys sausas? blogai')).toEqual([[1, 'gerai', ''], [2, 'blogai', '']]));
  it('numeriai už sąrašo ribų ir paprastas tekstas nieko neįrašo', () => { expect(a('99 gerai')).toEqual([]); expect(a('Buvau, viskas gerai, namas gražus')).toEqual([]); expect(a('Kieme 3 gerai prižiūrėtos obelys', 2)).toEqual([]); });
  it('skaičius pastaboje nesuskaldo atsakymo', () => expect(a('4 blogai plyšys 5 mm pločio, 2 m ilgio\n5 gerai')).toEqual([[4, 'blogai', 'plyšys 5 mm pločio, 2 m ilgio'], [5, 'gerai', '']]));
  it('pats sau nusiųsta žinutė be atsakymų nieko neįrašo, išskyrus pavyzdį', () => { const b = naujasBustas({ tipas: 'namas', kaina: 60000, plotas: 90 }), p = kitamPunktai(b), z = zinuteKitam(b, p); expect(p.length).toBeGreaterThan(8); expect(a(z.split('\nAtsakyk taip')[0], p.length)).toEqual([]); });
  it('atsakymas, kuriame likusi visa mūsų žinutė, pavyzdžio nepaima', () => { const b = naujasBustas({ tipas: 'namas', kaina: 60000, plotas: 90 }), p = kitamPunktai(b); expect(a(zinuteKitam(b, p), p.length)).toEqual([]); });
});
