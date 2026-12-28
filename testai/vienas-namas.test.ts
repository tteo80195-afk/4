import { describe, expect, it } from 'vitest';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { greitasAtsakymas } from '../src/skaiciai/greitas';
import { eiliskumas } from '../src/skaiciai/po';
import { saviSandoriui, suvestine } from '../src/skaiciai/viskas';
import { prielaiduDalis } from '../src/skaiciai/itaka';
import { naujasBustas, TUSCI_FINANSAI as f } from '../src/duomenys/saugykla';
import { ataskaita } from '../src/ataskaita/modelis';
import { intervalas } from '../src/skaiciai/formatas';

/** Išgalvotas 1978 m. mūrinis namas rajone su septiku ir šuliniu. Skaičiai dešinėje paskaičiuoti ranka. */
const namas = naujasBustas({ tipas: 'namas', kaina: 85000, plotas: 110, metai: 1978, bukle: 'kosmetinis', sienos: 'murinis', sildymas: 'kietas', vieta: 'Kauno r.', sklypas: 14, vanduo: 'sulinys', nuoteku: 'septikas', matavimai: 'preliminarus', kelias: 'bendras', uzbaigta: 'taip', rusys: 'taip',
  apziura: { langai: { atsakymas: 'blogai', apimtis: 'viskas' }, skydelis: { atsakymas: 'blogai', apimtis: 'viskas' }, plyteles: { atsakymas: 'blogai', apimtis: 'nezinau' }, vanduo_s: { atsakymas: 'blogai', apimtis: 'smulku' }, stogas_lauke: { atsakymas: 'gerai' }, palepe: { atsakymas: 'gerai' }, katilas: { atsakymas: 'gerai' }, nuotekos: { atsakymas: 'gerai' } } });
const s = suvestine(namas, f, ik), arti = (x: { nuo: number; iki: number } | undefined, a: number, b: number) => { expect(x!.nuo).toBeCloseTo(a, 0); expect(x!.iki).toBeCloseTo(b, 0); };
const r = (id: string) => s.tk.remontas.eilutes.find((e) => e.id === id), g = (id: string) => s.tk.laikotarpis[10].eilutes.eilutes.find((e) => e.id === id);
describe('Vienas namas iki galo', () => {
  it('remontas: 110 m² × 150–350, langai 110 × 12 % × 150 … 110 × 18 % × 280, laidai 110 × 30–75', () => { arti(r('bukle'), 16500, 38500); arti(r('langai'), 1980, 5544); arti(r('elektra'), 3300, 8250); });
  it('šildymas: 110 × 85 × 0,045 ÷ 0,88 … 110 × 150 × 1,3 × 0,098 ÷ 0,65, per 10 metų', () => arti(g('sildymas'), 4781.25, 3234 * ((1.03 ** 10 - 1) / 0.03)));
  it('septikas: 1 × 45 … 2 × 195 per metus', () => arti(g('nuoteku_prieziura'), 450, 390 * ((1.03 ** 10 - 1) / 0.03)));
  it('derybose tik tai, ką radome ir ko kainą žinome: langai ir laidai', () => { arti(s.siulyti.suma, 5280, 13794); expect(s.siulyti.pasiulymas!.iki).toBeLessThanOrEqual(85000 - 5280); });
  it('90 dienų plano remontas = Kainos remontas ir matavimai, be patikrų', () => { const p = s.tk.sklypas!.eilutes.find((e) => e.id === 'patikros')!, e = eiliskumas(namas, s); arti(e, s.tk.remontas.nuo + s.tk.sklypas!.nuo - p.nuo, s.tk.remontas.iki + s.tk.sklypas!.iki - p.iki); });
  it('PDF tos pačios pagrindinės sumos', () => { const t = JSON.stringify(ataskaita(namas, f, s, ik, 'seimai', false).blokai); for (const x of [s.tk.isKarto, s.siulyti.pasiulymas!, s.imoka, saviSandoriui(s)]) expect(t).toContain(intervalas(x)); });
  it('greitas atsakymas = įrašytas būstas su tais pačiais penkiais laukais', () => {
    const a = greitasAtsakymas({ tipas: 'namas', kaina: 85000, plotas: 110, laikas: 'nuo1960', bukle: 'kosmetinis' }, f, ik)!, b = suvestine(naujasBustas({ tipas: 'namas', kaina: 85000, plotas: 110, metai: 1978, bukle: 'kosmetinis' }), f, ik);
    arti(a.viso, b.tk.isKarto.nuo, b.tk.isKarto.iki); arti(a.savi, saviSandoriui(b).nuo, saviSandoriui(b).iki);
  });
  it('prielaidų dalis nei neigiama, nei didesnė už visą skirtumą', () => { for (const k of ['kaina', 'nuoma'] as const) { const x = prielaiduDalis(namas, f, ik, k); expect(x.prielaidos).toBeGreaterThan(0); expect(x.prielaidos).toBeLessThan(x.viso); expect(x.sarasas.every((y) => ik[y.id].prielaida)).toBe(true); } });
});
