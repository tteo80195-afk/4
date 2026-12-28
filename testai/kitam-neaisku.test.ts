import { describe, expect, it } from 'vitest';
import { naujasBustas } from '../src/duomenys/saugykla';
import { kitamPunktai, skaitytiZinute, zinuteKitam } from '../src/skaiciai/kitam';

const R = { gerai: 'g', blogai: 'b', nematau: 'n', nera: 'x' } as const;
const sk = (t: string) => { const r = skaitytiZinute(t, 11); return [r.atsake.map((x) => x.nr + R[x.atsakymas]).join(' '), r.neaisku.join(' ')]; };
describe('kito žmogaus atsakymas: ko nesuprantame, to nespėjame', () => {
  it.each([
    ['Gerai 1\nBlogai 2\nGerai 3\nNemačiau 4\nBlogai 5', '1g 2b 3g 4n 5b', ''], ['Gerai 1 Blogai 2 Gerai 3', '', '1 2 3'],
    ['2 blogai, trupa\n3 taip pat', '2b', '3'], ['4 taip pat blogai', '4b', ''], ['2 ne blogai, tik dažai nusilupę', '', '2'],
    ['3 ne, dėmių nėra', '', '3'], ['11 ne, rūsio nėra', '', '11'], ['3 ne, matosi dėmės', '3b', ''], ['5 ne', '5b', ''],
    ['1 taip, bet yra plyšių', '', '1'], ['3 Taip, matosi dėmės', '', '3'], ['2 gerai nebuvo, trupa kraštas', '', '2'], ['3 gerai, dėmių nėra', '3g', ''], ['3 gerai, be plyšių', '3g', ''],
    ['2 gerai, 6 blogai, iš 5 plytelių 2 blogai laikosi', '2g 6b', ''], ['1 gerai, 2 labai blogai pelėsis kampe, 3 gerai', '1g 2b 3g', ''], ['4 blogai. 6–8 gerai', '4b 6g 7g 8g', ''],
    ['Apžiūrėjau Taikos g. 8 b. 1 gerai, 2 blogai', '1g 2b', ''], ['1 gerai 2 blogai dėmė kampe 3 nemačiau', '1g 2b 3n', ''], ['1 gerai, 2 blogai, 3 mm plyšys, 4 gerai', '1g 2b 4g', ''],
    ['[28/12/2026, 9:05] Brolis: 1 gerai\n[28/12/2026, 9:06] Brolis: 2 blogai', '1g 2b', ''], ['1 gerai, 2 blogai, 2 gerai', '1g 2g', ''], ['1.\ngerai\n2.\nblogai', '1g 2b', ''], ['1 – gerai; 2 – b; 3 - ?', '1g 2b 3n', ''],
  ])('%s', (t, a, n) => { expect(sk(t)).toEqual([a, n]); });
  it('mūsų pačių žinutė be atsakymų nieko neįrašo, net kai adrese yra namo numeris', () => {
    const b = naujasBustas({ tipas: 'butas', apziurosTipas: 'blokinis', vieta: 'Vilnius, Taikos g. 8 B' }), p = kitamPunktai(b);
    expect(skaitytiZinute(zinuteKitam(b, p), p.length)).toEqual({ atsake: [], neaisku: [] });
  });
  it('pastaba lieka žmogaus žodžiais', () => { expect(skaitytiZinute('1 gerai, 2 labai blogai: pelėsis kampe, 3 gerai', 11).atsake[1]).toEqual({ nr: 2, atsakymas: 'blogai', pastaba: 'pelėsis kampe' }); });
});
