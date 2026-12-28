import { describe, expect, it } from 'vitest';
import { naujasBustas, TUSCI_FINANSAI as F } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik, pasenes, siandien, suSavais } from '../src/skaiciai/ikainiai';
import { suvestine } from '../src/skaiciai/viskas';

const b = naujasBustas({ tipas: 'namas', kaina: 120000, plotas: 110, metai: 1995, sildymas: 'dujos', bukle: 'tvarkingas', nuoteku: 'miesto' });
const s = (d: string, i = ik, x = b) => suvestine(x, F, i, +d.slice(0, 4), d);

describe('Įkainių galiojimas', () => {
  it('dujos: gruodį 6,57 ct, sausį 9,05–9,62 ct, rugsėjį paskutinė žinoma', () => {
    expect(siandien(ik, '2026-12-30').en_dujos).toMatchObject({ id: 'dujos_2026h2', nuo: 6.57 }); expect(siandien(ik, '2026-12-31').en_dujos.id).toBe('dujos_2026h2');
    expect(siandien(ik, '2027-01-01').en_dujos).toMatchObject({ id: 'dujos_2027h1', iki: 9.62 }); expect(siandien(ik, '2027-09-01').en_dujos.id).toBe('dujos_2027h1'); expect(siandien(ik, '2027-09-01').en_elektra.id).toBe('elektra_2027h1');
  });
  it('dujinio namo mėnesio suma sausio 1 d. pasikeičia, o šaltinis yra tos dienos', () => {
    const a = s('2026-12-30'), z = s('2027-01-02'); expect(z.busto.nuo).toBeGreaterThan(a.busto.nuo); expect(z.busto.iki).toBeGreaterThan(a.busto.iki);
    expect(a.energija).toMatchObject({ nuo: '2027-01-01', pasenes: null }); expect(a.energija!.veliau!.iki).toBeCloseTo(z.busto.iki); expect(z.energija).toMatchObject({ nuo: null, veliau: null, pasenes: null });
  });
  it('rugsėjį atsiranda pasenimo žyma', () => { expect(s('2027-09-01').energija!.pasenes).toBe('Galiojo iki 2027-06-30, pasitikslinkite.'); expect(pasenes(ik.langai, '2027-09-01')).toMatch(/^Patikrinta prieš 8 mėn/); expect(pasenes(ik.langai, '2027-03-01')).toBeNull(); });
  it('Euribor senas jau po mėnesio', () => { expect(pasenes(ik.euribor6_siandien, '2027-01-10')).toBeNull(); expect(pasenes(ik.euribor6_siandien, '2027-01-25')).toMatch(/prieš 1 mėn/); });
  it('savo įrašyta kaina galioja visada', () => { const i = suSavais({ en_dujos: { nuo: 7, iki: 7 } }); expect(siandien(i, '2027-02-01').en_dujos.nuo).toBe(7); expect(pasenes(i.en_dujos, '2030-01-01')).toBeNull(); });
  it('ilgo laikotarpio ruožas nuo šios dienos kainos nepriklauso', () => { const l = (d: string) => suvestine(b, F, ik, 2026, d).tk.laikotarpis[10].viso; expect(l('2026-12-30')).toEqual(l('2027-01-02')); });
});
