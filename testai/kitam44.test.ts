import { describe, expect, it } from 'vitest';
import { sakoViskasGerai, skaitytiZinute } from '../src/skaiciai/kitam';

const R: Record<string, string> = { gerai: 'g', blogai: 'b', nematau: 'n' };
const sk = (t: string) => { const r = skaitytiZinute(t, 11); return [r.atsake.map((x) => x.nr + R[x.atsakymas]).join(' '), r.neaisku.join(' ')]; };
describe('ženklai kito žmogaus žinutėje', () => {
  it.each([
    ['1 👍 2 👎 3 👍', '1g 2b 3g', ''], ['1)+ 2)-', '1g 2b', ''], ['1 - gerai, 2 - blogai', '1g 2b', ''], ['1-3 👍 4 👎', '1g 2g 3g 4b', ''], ['viskas gerai, tik 6 blogai', '6b', ''],
    ['1👍2👎3👍', '1g 2b 3g', ''], ['1✅\n2❌\n3❓', '1g 2b 3n', ''], ['1 👍🏽, 2 👎🏿, 3 ✔️', '1g 2b 3g', ''], ['1️⃣ 👍 2️⃣ 👎 🔟 👍', '1g 2b 10g', ''], ['1 👍👍 2 👎👎', '1g 2b', ''],
    ['1+ 2- 3+ 4?', '1g 2b 3g 4n', ''], ['1 +, 2 -, 3 +', '1g 2b 3g', ''], ['1 +\n2 -\n3 +', '1g 2b 3g', ''], ['1) + 2) - 3) +', '1g 2b 3g', ''], ['1, 2, 3 +; 4 -', '1g 2g 3g 4b', ''], ['1-3+, 4-', '1g 2g 3g 4b', ''],
    ['👍: 1, 2. 👎: 3', '1g 2g 3b', ''], ['👍1, 👎2', '1g 2b', ''], ['Viskas 👍, tik 6 ir 7 👎', '6b 7b', ''], ['viskas gerai, 6 blogai', '6b', ''], ['1 gerai 👍, 2 blogai 👎', '1g 2b', ''], ['1 - 3 gerai', '1g 2g 3g', ''], ['1 + 2 + 3 +', '1g 2g 3g', ''], ['1 - 2 - 3 -', '1b 2b 3b', ''],
  ])('%s', (t, a, n) => { expect(sk(t)).toEqual([a, n]); });
  it.each([
    // Minusas gali būti „nuo–iki“, pliusas gali būti „ir“.
    ['1 + 2 - 3 +', '3g', '1 2'], ['1-2+', '2g', '1'], ['1- 2 gerai', '2g', '1'], ['1 + 2 blogai', '2b', '1'], ['1+2 blogai', '2b', '1'], ['+1 -2 +3', '', '1 2 3'], ['+1, -2, +3', '', '1 2 3'], ['+1\n-2\n+3', '', '1 2 3'],
    // Ženklas prieš numerį, kai žinutė prasideda kitais žodžiais.
    ['👍 1 👎 2 👍 3', '', '1 2 3'], ['Labas, 👍 1 👎 2 👍 3', '', '1 2 3'], ['Labas, gerai 1 blogai 2 gerai 3', '', '1 2 3'], ['Buvau. Gerai: 1, 2. Blogai: 3', '', '1 2 3'],
    // Prieštaravimas ar abejonė.
    ['1 👍👎', '', '1'], ['1 👎👍', '', '1'], ['1 👍?', '', '1'], ['1 gerai?', '', '1'], ['1 +-', '', '1'], ['1 +/-', '', '1'], ['1 + blogai', '', '1'], ['1 👍 bet dėmė kampe', '', '1'], ['1 👍 prakiuręs stogas', '', '1'], ['1 + reikia dažyti', '', '1'],
    ['2 - dėmė kampe', '', '2'], ['2 -\ngerai', '', '2'], ['2 -, gerai', '', '2'], ['1 😬 2 👍', '2g', '1'], ['viskas gerai, išskyrus 6', '', '6'], ['viskas gerai, tik 6 ir 7', '', '6 7'], ['viskas gerai, tik 6 gerai', '', '6'],
  ])('neaišku lieka rankai: %s', (t, a, n) => { expect(sk(t)).toEqual([a, n]); });
  it('pastaba lieka su žmogaus ženklais, bet be paties atsakymo', () => {
    expect(skaitytiZinute('1 👍🏽 2 👎🏽 dėmė 😬 3 👍', 11).atsake.map((x) => x.pastaba)).toEqual(['', 'dėmė 😬', '']);
    expect(skaitytiZinute('1 gerai 👍', 11).atsake[0].pastaba).toBe('');
  });
});
describe('„Viskas gerai“ be numerių', () => {
  it.each(['Viskas gerai', 'viskas gerai!', 'Labas, buvau, viskas tvarkoj', 'Viskas 👍', 'Viskas labai gerai, dėmių nėra', '[28/12/2026, 9:05] Brolis: Viskas gerai'])('klausia: %s', (t) => { expect(sakoViskasGerai(t)).toBe(true); expect(sk(t)).toEqual(['', '']); });
  it.each(['Ne viskas gerai', 'Beveik viskas gerai', 'Viskas gerai?', 'Ar viskas gerai', 'Viskas gerai, bet stogas kiauras', 'Viskas gerai, tik rūsys drėgnas', 'viskas gerai, tik 6 blogai', 'Gerai', '👍', 'Viskas gerai, nuvažiuosiu rytoj', 'Viskas negerai', 'Viskas blogai', 'Viskas gerai, rūsio nemačiau', 'Viskas 👍👎', ''])('neklausia: %s', (t) => { expect(sakoViskasGerai(t)).toBe(false); });
});
