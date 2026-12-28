import { describe, expect, it } from 'vitest';
import { naujasBustas } from '../src/duomenys/saugykla';
import { bustasPorai, iKoda, isKodo, KRITERIJAI, naujaPora, palygintiPora, skaitytiPora, type Ats, type Pora } from '../src/skaiciai/pora';

const visi = (v: 'butina' | 'svarbu' | 'nesvarbu', p: Ats = {}): Ats => ({ ...Object.fromEntries(KRITERIJAI.map((k) => [k.id, v])), ...p });
const P = (a: Ats, b: Ats, r: [number | null, number | null] = [null, null]): Pora => ({ ...naujaPora(), zmones: [{ vardas: 'A', ats: a, riba: r[0], baigta: true }, { vardas: 'B', ats: b, riba: r[1], baigta: true }] });

describe('Dviese', () => {
  it('randa tik tuos dalykus, kur nesutampa, ir atskiria didelį skirtumą nuo mažo', () => {
    const s = palygintiPora(P(visi('nesvarbu', { darbas: 'butina', plotas: 'svarbu' }), visi('nesvarbu')));
    expect(s.filter((x) => x.dydis === 2).map((x) => x.k.id)).toEqual(['darbas']); expect(s.filter((x) => x.dydis === 1).map((x) => x.k.id)).toEqual(['plotas']);
    expect(palygintiPora(P(visi('butina'), visi('butina'))).every((x) => x.dydis === 0)).toBe(true);
  });
  it('nesvarbu, kas pildė pirmas', () => { const a = visi('svarbu', { darbas: 'butina' }), b = visi('nesvarbu', { gamta: 'butina' }); expect(palygintiPora(P(a, b)).map((x) => x.dydis)).toEqual(palygintiPora(P(b, a)).map((x) => x.dydis)); });
  it('būsto atitikimas iš duomenų, o nežinomo neišgalvoja', () => {
    const b = naujasBustas({ id: 'x', kaina: 89000, plotas: 51, kambariai: 2, metai: 1978, aukstas: 5, aukstu: 5, klase: 'E', bukle: 'tvarkingas' }), p = P(visi('butina'), visi('nesvarbu'));
    const t = Object.fromEntries(bustasPorai(p, b, null).zmones[0].map((x) => [x.k.id, x.tinka])); expect(t).toMatchObject({ gyventi: 'taip', kambariai: 'ne', plotas: 'ne', aukstas: 'ne', siltas: 'ne', naujas: 'ne', darbas: null, kiemas: null }); expect(bustasPorai(p, b, null).zmones[1]).toEqual([]);
    expect(bustasPorai({ ...p, bustai: { x: { darbas: 'taip', plotas: 'taip' } } }, b, null).zmones[0].find((x) => x.k.id === 'darbas')!.tinka).toBe('taip'); expect(bustasPorai({ ...p, bustai: { x: { plotas: 'taip' } } }, b, null).zmones[0].find((x) => x.k.id === 'plotas')!.tinka).toBe('ne');
    expect(bustasPorai(p, naujasBustas(), null).zmones[0].filter((x) => x.tinka).map((x) => x.k.id)).toEqual([]);
  });
  it('biudžetas lyginamas su visu ruožu', () => { const r = (x: number) => bustasPorai(P({}, {}, [x, null]), naujasBustas(), { nuo: 100, iki: 200 }).ribos; expect(r(200)).toEqual(['telpa', null]); expect(r(150)[0]).toBe('gali'); expect(r(99)[0]).toBe('netelpa'); });
  it('kodas ten ir atgal, vardo jame nėra, o sugadinto nepriima', () => {
    const z = { vardas: 'Rasa', ats: visi('svarbu', { darbas: 'butina', gamta: 'nesvarbu' }), riba: 120000, baigta: true }, k = iKoda(z);
    expect(k).not.toContain('Rasa'); expect(isKodo(` Labas, štai: ${k.toLowerCase()} `)).toEqual({ ats: z.ats, riba: 120000 }); expect(isKodo(iKoda({ ...z, riba: null }))!.riba).toBeNull();
    expect(isKodo(k.slice(0, -2))).toBeNull(); expect(isKodo(k.replace('120000', '130000'))).toBeNull(); expect(isKodo('bet kas')).toBeNull();
  });
  it('iš svetimo failo ima tik pažįstamas reikšmes', () => { const p = skaitytiPora({ zmones: [{ vardas: 'A'.repeat(99), ats: { darbas: 'butina', blogas: 'butina', plotas: 'toString' }, riba: -5 }, {}], bustai: { a: { darbas: 'taip', plotas: '<b>' }, '../x': { darbas: 'ne' } } })!; expect(p.zmones[0].vardas).toHaveLength(30); expect(p.zmones[0].ats).toEqual({ darbas: 'butina' }); expect(p.zmones[0].riba).toBeNull(); expect(p.bustai).toEqual({ a: { darbas: 'taip' } }); expect(skaitytiPora(null)).toBeNull(); });
});
