import { describe, expect, it } from 'vitest';
import { PUNKTAI } from '../src/apziura/punktai';
import { naujasBustas, TUSCI_FINANSAI as F } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { apvalinti, euraiTiksliai, ikiArba, skaicius } from '../src/skaiciai/formatas';
import { kortele, repeticija } from '../src/skaiciai/repeticija';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas } from '../src/tipai';

const B = (p: Partial<Bustas> = {}) => naujasBustas({ kaina: 89000, plotas: 51, metai: 1978, bukle: 'kosmetinis', sienos: 'blokinis', ...p }), bl = (...x: [string, object?][]) => Object.fromEntries(x.map(([id, r]) => [id, { atsakymas: 'blogai' as const, ...r }]));
const N = B({ tipas: 'namas', kaina: 120000, plotas: 110, sienos: 'murinis' });
const ATV: Record<string, Bustas> = {
  'be apžiūros': B(), neaisku: B({ apziura: bl(['skydelis'], ['plyteles']) }), patvirtinta: B({ apziura: bl(['skydelis', { apimtis: 'viskas' }], ['plyteles', { samata: 4321 }], ['nuotekio_rele']) }), pavojus: B({ apziura: bl(['balkonas'], ['langai', { apimtis: 'viskas' }]) }),
  'panašūs pigesni': B({ panasus: [1500, 1600, 1550] }), 'panašūs brangesni': B({ panasus: [1900, 2000, 2100], apziura: bl(['langai', { apimtis: 'viskas' }]) }), 'namo stogas': { ...N, apziura: bl(['stogas_lauke', { apimtis: 'viskas' }]) }, 'namo stogas neaiškus': { ...N, apziura: bl(['stogas_lauke']) }, 'servituto nėra': { ...N, kelias: 'privatus' },
  'viskas blogai': { ...N, apziura: bl(...PUNKTAI.map((p): [string, object] => [p.id, { apimtis: 'viskas' }])) },
};
const sk = (t: string) => t.match(/\d[\d\u00a0]*(?:,\d+)?/g)?.map((x) => x.trim()) ?? [];

describe('Derybų repeticija', () => {
  it.each(Object.keys(ATV))('%s: šešios frazės, po vieną stiprų, silpną ir kenkiantį atsakymą, jokių svetimų skaičių', (k) => {
    const b = ATV[k], s = suvestine(b, F, ik, 2026), r = repeticija(b, F, s), d = s.siulyti;
    expect(r).toHaveLength(6); expect(new Set(r.map((x) => x.id)).size).toBe(6);
    const leista = new Set([euraiTiksliai(b.kaina!), d.pasiulymas ? euraiTiksliai(apvalinti(d.pasiulymas.nuo)) : '', ikiArba(d.suma), ...d.argumentai.map((a) => (a.verte ? ikiArba(a.verte) : '')), skaicius(b.kaina! / b.plotas!), d.panasus ? skaicius(d.panasus.vidurkis) : ''].flatMap(sk));
    for (const x of r) {
      expect(x.atsakymai.map((a) => a.poveikis).sort(), x.id).toEqual(['rizika', 'silpna', 'stipru']);
      for (const t of [x.sako, x.patarimas?.tekstas ?? '', ...x.atsakymai.flatMap((a) => [a.tekstas, a.kodel, a.reakcija])]) { for (const n of sk(t)) expect(leista, `${x.id}: ${t}`).toContain(n); expect(t).not.toMatch(/undefined|NaN|null|\(\)|: \.|  /); }
    }
    expect(sk(kortele(r)).every((n) => leista.has(n))).toBe(true);
  });
  it('stiprus atsakymas ne visada toje pačioje vietoje', () => expect(new Set(repeticija(ATV.patvirtinta, F, suvestine(ATV.patvirtinta, F, ik, 2026)).map((x) => x.atsakymai.findIndex((a) => a.poveikis === 'stipru'))).size).toBe(3));
  it('kol neaiškus pavojingas radinys, kainos nesiūlo nė vienu stipriu atsakymu', () => { for (const k of ['pavojus', 'servituto nėra']) { const s = suvestine(ATV[k], F, ik, 2026); expect(kortele(repeticija(ATV[k], F, s))).not.toContain('Mano pasiūlymas'); } });
  it('patvirtinti radiniai ir sumos tikrai panaudoti', () => { const s = suvestine(ATV.patvirtinta, F, ik, 2026), t = kortele(repeticija(ATV.patvirtinta, F, s)); expect(t).toContain(euraiTiksliai(apvalinti(s.siulyti.pasiulymas!.nuo))); expect(t).toContain(ikiArba({ nuo: 4321, iki: 4321 })); expect(kortele(repeticija(ATV['namo stogas'], F, suvestine(ATV['namo stogas'], F, ik, 2026)))).toContain('nusidėvėjusi stogo danga'); });
});
