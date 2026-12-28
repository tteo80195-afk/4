import { describe, expect, it } from 'vitest';
import { klientoAtaskaita, kRadiniai, meistroPunktai } from '../src/ataskaita/klientui';
import { perskaityti } from '../src/duomenys/kopija';
import { naujasBustas } from '../src/duomenys/saugykla';
import type { Bustas } from '../src/tipai';

const B = (p: Partial<Bustas> = {}) => naujasBustas({ tipas: 'namas', apziurosTipas: 'murinis', vieta: 'Bandymų k.', uzsakymas: { klientas: 'Bandomasis klientas', data: '2026-12-28', isvada: 'Pirmiausia rūsys.', savi: [{ id: 'sav_1', pav: 'Nesandarus lietvamzdis' }, { id: 'sav_2', pav: ' ' }] },
  apziura: { plysiai: { atsakymas: 'blogai', samata: 1800, pastaba: '3 mm' }, stogas_lauke: { atsakymas: 'gerai' }, langai: { atsakymas: 'nematau' }, sav_1: { atsakymas: 'blogai', svarba: 1, samata: 90 }, sav_2: { atsakymas: 'blogai' } }, ...p });
const M = { vardas: 'Bandomasis meistras', kontaktai: 'bandymas@example.com', kvalifikacija: '' }, t = (b: Bustas, m = M) => JSON.stringify(klientoAtaskaita(b, m));

describe('Meistro ataskaita klientui', () => {
  it('kainos ir ploto nereikia', () => { const b = B(); expect(b.kaina).toBeNull(); expect(t(b)).toContain('Įstrižas plyšys'); });
  it('vardas, klientas, išvada ir sąmatų suma', () => { const x = t(B()); for (const s of ['Bandomasis meistras', 'Bandomasis klientas', 'Pirmiausia rūsys.', 'Nesandarus lietvamzdis', 'Pastaba: 3 mm']) expect(x).toContain(s); expect(x).toMatch(/"Iš viso","","1[\s\u00a0\u202f]?890"/); expect(klientoAtaskaita(B(), M).parenge).toContain('Bandomasis meistras'); });
  it('sumos tik meistro: rinkos ruožų, derybų ir paskolos nėra', () => { const x = t(B({ apziura: { plysiai: { atsakymas: 'blogai' }, stogas_lauke: { atsakymas: 'blogai', apimtis: 'viskas' } } })); expect(x).not.toMatch(/€|siūly|paskol|Nežinau/i); });
  it('rimčiausi pirmi, meistras gali pakeisti svarbą, bevardis neįtraukiamas', () => { expect(kRadiniai(B()).map((r) => r.id)).toEqual(['plysiai', 'sav_1']); expect(kRadiniai(B({ apziura: { plysiai: { atsakymas: 'blogai', svarba: 1 }, langai: { atsakymas: 'blogai' }, sav_1: { atsakymas: 'blogai' } } })).map((r) => r.id)).toEqual(['langai', 'sav_1', 'plysiai']); });
  it('nematytos ir netikrintos vietos įvardytos, niekas nedingsta', () => { const a = klientoAtaskaita(B(), M).blokai, sar = a.flatMap((x) => (x.t === 'sarasas' ? x.is : [])); expect(sar.length + 1).toBe(meistroPunktai(B()).length); });
  it('kopijoje išlieka, o svetimi raktai atmetami', () => { const b = B(); (b.uzsakymas!.savi as unknown[]).push({ id: '__proto__', pav: 'x' }); const k = perskaityti(JSON.stringify({ programa: 'ar-verta-pirkti', versija: 1, bustai: [b], meistras: M })); expect(k.bustai[0].uzsakymas?.savi.map((s) => s.id)).toEqual(['sav_1', 'sav_2']); expect(k.bustai[0].apziura.sav_1.svarba).toBe(1); expect(k.meistras).toEqual(M); });
});
