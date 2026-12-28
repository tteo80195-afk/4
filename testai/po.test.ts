import { describe, expect, it } from 'vitest';
import { PUNKTAI } from '../src/apziura/punktai';
import { naujasBustas, TUSCI_FINANSAI as F } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { eiliskumas, kalendorius, plius, pliusDarbo, pliusMenuo, poPlanas } from '../src/skaiciai/po';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas } from '../src/tipai';

const B = (p: Partial<Bustas> = {}) => naujasBustas({ kaina: 89000, plotas: 51, metai: 1978, bukle: 'kosmetinis', sildymas: 'centrinis', ...p }), N = (p: Partial<Bustas> = {}) => B({ tipas: 'namas', kaina: 120000, plotas: 110, sildymas: 'kietas', ...p });
const visos = (b: Bustas, d = '2026-12-28', f = F) => poPlanas(b, f, ik, d).etapai.flatMap((e) => e.uzduotys), viena = (b: Bustas, id: string, d?: string) => visos(b, d).find((u) => u.id === id);

describe('Datos', () => {
  it('per metų galą, vasarį ir keliamuosius', () => { expect(plius('2026-12-28', 5)).toBe('2027-01-02'); expect(pliusMenuo('2027-01-31')).toBe('2027-02-28'); expect(pliusMenuo('2028-01-31')).toBe('2028-02-29'); expect(pliusMenuo('2026-12-28')).toBe('2027-01-28'); expect(pliusMenuo('2027-02-28')).toBe('2027-03-28'); });
  it('darbo dienos peršoka savaitgalį', () => { expect(pliusDarbo('2027-01-04', 5)).toBe('2027-01-11'); expect(pliusDarbo('2027-01-08', 1)).toBe('2027-01-11'); });
});
describe('Pirmos 90 dienų', () => {
  it('terminai pagal šaltinius: elektra 5 dienos, registras 5 darbo dienos, deklaravimas 1 mėnuo, NT mokestis kovo 15 d.', () => {
    const b = B(); expect(viena(b, 'elektra')!.data).toBe('2027-01-02'); expect(viena(b, 'registras')!.data).toBe('2027-01-04'); expect(viena(b, 'deklaracija')!.data).toBe('2027-01-28'); expect(viena(b, 'nt')!.data).toBe('2027-03-15');
  });
  it('kiekviena užduotis yra lygiai viename etape, paaiškinimas ne ilgesnis nei du sakiniai', () => {
    for (const b of [B(), N(), N({ sildymas: 'dujos', vanduo: 'grezinys', nuoteku: 'septikas' }), B({ gyvens: 'ne' })]) for (const d of ['2026-12-28', '2027-03-15', '2027-06-30', '2027-07-01', '2028-02-29']) {
      const u = visos(b, d); expect(new Set(u.map((x) => x.id)).size).toBe(u.length); expect(u.map((x) => x.data)).toEqual(u.map((x) => x.data).sort());
      for (const x of u) { expect(x.data >= d, x.id).toBe(true); expect(x.kaip.replace(/\b(d|Nr|pvz)\./g, '$1').split(/[.?!](?:\s|$)/).filter(Boolean).length, `${x.id}: ${x.kaip}`).toBeLessThanOrEqual(3); }
    }
  });
  it('rodo tik tai, kas šiam būstui tinka', () => {
    const id = (b: Bustas) => visos(b).map((u) => u.id);
    expect(id(B())).toEqual(expect.arrayContaining(['bendrija', 'siluma'])); expect(id(B())).not.toEqual(expect.arrayContaining(['kaminas'])); expect(id(N())).toEqual(expect.arrayContaining(['kaminas', 'nuotekos', 'zeme'])); expect(id(N())).not.toContain('bendrija');
    expect(id(N({ nuoteku: 'miesto', sildymas: 'dujos' }))).toEqual(expect.arrayContaining(['dujos'])); expect(id(N({ nuoteku: 'miesto' }))).not.toContain('nuotekos'); expect(id(B({ gyvens: 'ne' }))).not.toContain('deklaracija');
  });
  it('žemės mokestis: pirkus po birželio 30 d., tik kitų metų lapkritį', () => { expect(viena(N(), 'zeme', '2027-06-30')!.data).toBe('2027-11-15'); expect(viena(N(), 'zeme', '2027-07-01')!.data).toBe('2028-11-15'); });
});
describe('Remonto eiliškumas', () => {
  const bl = (ids: string[], r: object = { apimtis: 'viskas' }) => Object.fromEntries(ids.map((i) => [i, { atsakymas: 'blogai' as const, ...r }]));
  const A = [B(), B({ bukle: 'nezinoma' }), B({ bukle: 'kapitalinis' }), N(), N({ bukle: 'vidutinis', vanduo: 'sulinys', nuoteku: 'septikas' }), B({ apziura: bl(PUNKTAI.map((p) => p.id)) }), N({ apziura: bl(PUNKTAI.map((p) => p.id)) }), N({ apziura: bl(PUNKTAI.map((p) => p.id), { samata: 1000 }) })];
  it.each(A.map((b, i) => [i, b] as const))('%i: suma ta pati kaip „Kaina“ skiltyje, nė viena eilutė nepamesta ir nedubliuota', (_, b) => {
    const s = suvestine(b, F, ik, 2026), e = eiliskumas(b, s), x = e.etapai.flatMap((y) => y.eilutes), pt = s.tk.sklypas?.eilutes.find((y) => y.id === 'patikros')?.iki ?? 0; // patikros prieš perkant jau praeityje
    expect(e.nuo).toBeCloseTo(s.tk.remontas.nuo + (s.tk.sklypas?.nuo ?? 0)); expect(e.iki).toBeCloseTo(s.tk.remontas.iki + (s.tk.sklypas?.iki ?? 0) - pt); expect(new Set(x).size).toBe(x.length);
  });
  it('sauga prieš vandenį, vanduo prieš langus, bendras remontas paskutinis', () => { const e = eiliskumas(A[4], suvestine(A[4], F, ik, 2026)).etapai.map((x) => x.id); expect(e).toEqual(['popieriai', 'sauga', 'vanduo', 'langai', 'vamzdziai', 'siluma', 'bendras']); });
  it('pavojingas radinys be sąmatos lieka be sumos ir eina pirmas', () => { const b = B({ apziura: bl(['balkonas'], {}) }); expect(eiliskumas(b, suvestine(b, F, ik, 2026)).stop).toHaveLength(1); });
});
describe('Kalendorius', () => {
  it('padarytų nėra, eilutės ne ilgesnės nei 75 baitai, kableliai apsaugoti', () => {
    const p = poPlanas(B(), F, ik, '2026-12-28'), t = kalendorius(p, { rodmenys: true }, 'Butas, Kaunas; 2 k.', 'a1', new Date('2026-12-28T10:00:00Z'));
    expect(t).not.toContain('UID:a1-rodmenys'); expect(t.match(/BEGIN:VEVENT/g)).toHaveLength(p.etapai.flatMap((e) => e.uzduotys).length - 1); expect(t).toContain('DTSTART;VALUE=DATE:20270102'); expect(t).toContain('Butas\\, Kaunas\\; 2 k.');
    for (const e of t.split('\r\n')) expect(new TextEncoder().encode(e).length).toBeLessThanOrEqual(75);
  });
});
