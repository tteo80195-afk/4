import { describe, expect, it } from 'vitest';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { pritaikyti, siaurinimai } from '../src/skaiciai/siaurina';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas } from '../src/tipai';

const B: Partial<Bustas>[] = [
  { kaina: 89000, plotas: 51, metai: 1978, klase: 'E', bukle: 'kosmetinis', vieta: 'Kaunas', sildymas: 'centrinis', renovuotas: 'ne' }, { kaina: 89000, plotas: 51 },
  { tipas: 'namas', kaina: 125000, plotas: 160, metai: 1984, sienos: 'murinis' }, { kaina: 62000, plotas: 47, renovuotas: 'taip' }, { kaina: 90000, plotas: 51, metai: 1978, bukle: 'tvarkingas', apziura: { skydelis: { atsakymas: 'blogai' } } },
];
const plotis = (b: Bustas, f = TUSCI_FINANSAI) => { const v = suvestine(b, f, ik, 2026).tk.laikotarpis[10].viso; return v.iki - v.nuo; };

describe('Kas labiausiai siaurina ruožą', () => {
  it('parodyta suma lygi tikram susiaurėjimui, kai atsakymas įrašomas', () => {
    for (const p of B) { const b = naujasBustas(p); for (const s of siaurinimai(b, TUSCI_FINANSAI, ik, 2026)) for (const a of s.atsakymai) { const n = pritaikyti(b, TUSCI_FINANSAI, a.pokytis); expect(plotis(b) - plotis(n.b, n.f), `${s.klausimas} ${a.pav}`).toBeCloseTo(a.siaurina, 6); } }
  });
  it('langai 51 m² bute: jei tvarkingi, ruožas siaurės 51 × 18 % × 280 = 2 570 €', () => expect(siaurinimai(naujasBustas(B[0]), TUSCI_FINANSAI, ik, 2026).find((s) => s.id === 'langai')!.iki).toBeCloseTo(51 * 0.18 * 280, 6));
  it('atsakytas klausimas iš sąrašo dingsta', () => {
    for (const p of B) { let b = naujasBustas(p), f = TUSCI_FINANSAI, senas = Infinity; for (let i = 0; i < 25; i++) { const s = siaurinimai(b, f, ik, 2026)[0]; if (!s) break; const n = pritaikyti(b, f, s.laukas ? s.laukas.i(s.laukas.vnt === '%' ? 1.4 : s.laukas.vnt === '€/mėn.' ? 20 : s.laukas.vnt === 'm.' ? 10 : 1500) : s.atsakymai[0].pokytis); b = n.b; f = n.f; expect(siaurinimai(b, f, ik, 2026).map((x) => x.id)).not.toContain(s.id); expect(i).toBeLessThan(20); senas = plotis(b, f); } expect(senas).toBeLessThan(plotis(naujasBustas(p)) / 2); }
  });
  it('be kainos ar ploto klausimų nėra', () => expect(siaurinimai(naujasBustas({ kaina: 1000 }), TUSCI_FINANSAI, ik, 2026)).toEqual([]));
});
