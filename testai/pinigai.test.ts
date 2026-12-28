import { describe, expect, it } from 'vitest';
import { TUSCI_FINANSAI, naujasBustas } from '../src/duomenys/saugykla';
import { suSavais } from '../src/skaiciai/ikainiai';
import { arUzteks, saviSandoriui, suvestine } from '../src/skaiciai/viskas';
import { nuomosKaina, spejamiKambariai } from '../src/skaiciai/nuoma';
import { PUNKTAI } from '../src/apziura/punktai';
import { daiktas } from '../src/apziura/vardai';

const ik = suSavais({}), b = naujasBustas({ tipas: 'butas', kaina: 92000, plotas: 48, metai: 1978, bukle: 'kosmetinis' });
const sv = (f = {}) => suvestine(b, { ...TUSCI_FINANSAI, ...f }, ik);

describe('ar užteks savų pinigų', () => {
  it('neįrašius nespėjame', () => expect(arUzteks(sv(), null)).toBeNull());
  it('pakanka tik tada, kai užtenka ir remontui blogu atveju', () => {
    for (const f of [{}, { suPaskola: false }]) {
      const s = sv(f), viso = s.tk.isKarto.iki - s.pg.suma, maz = saviSandoriui(s).nuo;
      expect(arUzteks(s, Math.ceil(viso))!.lygis).toBe('gerai');
      expect(arUzteks(s, viso - 1000)!.lygis).toBe('pilk');
      expect(arUzteks(s, maz - 1000)!.trumpai).toMatch(/^Sandoriui trūksta/);
      expect(arUzteks(s, maz - 1000)!.lygis).toBe('blogai');
    }
  });
  it('pora su 14 000 € nebemato vien žalių langelių', () => {
    const a = arUzteks(sv(), 14000)!;
    expect(a.lygis).not.toBe('gerai'); expect(a.trumpai).toContain('trūk');
  });
});
it('nuomos ruožas su miestu neplatėja be reikalo, o ties riba apima abu atvejus', () => {
  const n = (plotas: number, kambariai: number | null = null) => nuomosKaina({ ...b, vieta: 'Vilnius', plotas, kambariai }, ik);
  expect(spejamiKambariai({ ...b, plotas: 30 })).toEqual([1]);
  expect(n(30)).toEqual(n(30, 1));
  expect(n(38)).toEqual({ nuo: n(38, 1).nuo, iki: n(38, 2).iki });
});
it('kiekviena apžiūros vieta ataskaitoje klientui turi vardą, o ne klausimą', () => {
  for (const p of PUNKTAI) for (const namas of [true, false]) { const v = daiktas(p, namas); expect(v, p.id).not.toMatch(/\?/); expect(v.length).toBeLessThan(46); }
});
