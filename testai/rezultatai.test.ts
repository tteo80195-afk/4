import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ataskaita } from '../src/ataskaita/modelis';
import { pdf } from '../src/ataskaita/pdf';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { pasiulymoZinute, specialistoZinute } from '../src/ekranai/Derybos';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { apvalinti, euraiTiksliai, intervalas } from '../src/skaiciai/formatas';
import { nuomosPalyginimas, skirtumoEilute } from '../src/skaiciai/nuoma';
import { palyginti } from '../src/skaiciai/palyginimas';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas } from '../src/tipai';

const B = (p: Partial<Bustas> = {}) => naujasBustas({ pavadinimas: 'Ąžuolų šėlsmas', kaina: 89000, plotas: 51, metai: 1978, kambariai: 2, sienos: 'blokinis', sildymas: 'centrinis', klase: 'E', bukle: 'tvarkingas', vieta: 'Kaunas', renovuotas: 'ne', ...p });
const S = (b: Bustas) => suvestine(b, TUSCI_FINANSAI, ik, 2026);

describe('Palyginimas', () => {
  const i = (nuo: number, iki: number) => ({ nuo, iki });
  it('persidengus laimėtojo nėra', () => expect(palyginti([i(100, 150), i(140, 200)]).aisku).toBe(false));
  it('lygiai susiliečiantys ruožai taip pat neaiškūs', () => expect(palyginti([i(100, 150), i(150, 200)]).aisku).toBe(false));
  it('atskirti ruožai: laimi pigesnis', () => expect(palyginti([i(160, 200), i(100, 150)])).toEqual({ aisku: true, pigiausias: 1, persidengia: [] }));
  it('nurodo tik persidengiančius', () => expect(palyginti([i(100, 150), i(300, 400), i(120, 180)]).persidengia).toEqual([2]));
});
describe('Kiek siūlyti', () => {
  it('be radinių nuolaidos nėra', () => { const d = S(B()).siulyti; expect(d.pasiulymas).toBeNull(); expect(d.suma).toEqual({ nuo: 0, iki: 0 }); });
  it('trys radiniai: suma lygi radinių sumai, o žinutėje nėra naujų skaičių', () => {
    const b = B({ apziura: { langai: { atsakymas: 'blogai', apimtis: 'viskas' }, skydelis: { atsakymas: 'blogai', apimtis: 'viskas' }, plyteles: { atsakymas: 'blogai', samata: 4321 }, balkonas: { atsakymas: 'blogai' } } }), d = S(b).siulyti;
    const v = d.argumentai.flatMap((a) => (a.verte ? [a.verte] : [])); expect(v).toHaveLength(3);
    expect(d.suma.nuo).toBeCloseTo(v.reduce((x, y) => x + y.nuo, 0)); expect(d.suma.iki).toBeCloseTo(v.reduce((x, y) => x + y.iki, 0));
    expect(d.pasiulymas!.iki).toBeCloseTo(89000 - d.suma.nuo);
    const siulau = apvalinti(d.pasiulymas!.nuo), t = pasiulymoZinute(b, d, siulau), leista = [euraiTiksliai(89000), euraiTiksliai(siulau), ...v.map((x) => intervalas(x))].join(' ').match(/\d[\d\u00a0]*/g)!.map((x) => x.trim());
    for (const n of t.match(/\d[\d\u00a0]*/g)!) expect(leista).toContain(n.trim());
    const sp = specialistoZinute(b, d); expect(sp).toContain('balkon'); expect(sp).not.toMatch(/€/);
  });
});
describe('Neaiškios apimties radiniai (vadovo 16)', () => {
  const X = (vonia?: 'viskas' | 'smulku', elektra?: 'viskas' | 'smulku') => B({ bukle: 'kosmetinis', apziura: { plyteles: { atsakymas: 'blogai', apimtis: vonia }, skydelis: { atsakymas: 'blogai', apimtis: elektra } } });
  const zin = (b: Bustas) => { const d = S(b).siulyti; return { d, t: pasiulymoZinute(b, d, d.pasiulymas ? apvalinti(d.pasiulymas.nuo) : 0) }; };
  it('neatsakyta: žinutėje tik klausimai, jokių eurų', () => { const { d, t } = zin(X()); expect(d.pasiulymas).toBeNull(); expect(t).not.toMatch(/€|\biki\b|76/); expect(t).toContain('hidroizoliacija'); expect(t).toContain('elektros instaliacija'); });
  it('abu „Keisti viską“: suma ir žinutė sutampa', () => { const { d, t } = zin(X('viskas', 'viskas')); expect(d.suma.iki).toBeCloseTo(ik.vonia.iki + 51 * ik.elektra_m2.iki); expect(t).toContain(euraiTiksliai(apvalinti(d.pasiulymas!.nuo))); expect(t).not.toContain('pasitikslinti'); });
  it('vienas patvirtintas: atimtas tik jis, kitas lieka klausimu', () => { const { d, t } = zin(X('viskas')); expect(d.suma).toEqual({ nuo: ik.vonia.nuo, iki: ik.vonia.iki }); expect(t).toContain('Dar norėtume pasitikslinti'); expect(t).toContain('elektros instaliacija'); });
  it('duomenyse pažymėta „sena“: antrą kartą neklausiame', () => { const b = { ...X(), elementai: { vonia: 'sena' as const } }; expect(zin(b).d.suma.iki).toBe(ik.vonia.iki); });
});
describe('Apžiūra svarbiau už skelbimą', () => {
  it('„naujai įrengtas“, bet skydelis blogas: elektra patenka ir į kainą, ir į derybas', () => {
    const s = S(B({ bukle: 'naujas', apziura: { skydelis: { atsakymas: 'blogai', apimtis: 'viskas' } } }));
    expect(s.tk.remontas.eilutes.find((e) => e.id === 'elektra')!.nuo).toBeCloseTo(51 * ik.elektra_m2.nuo); expect(s.siulyti.suma.nuo).toBeCloseTo(51 * ik.elektra_m2.nuo);
  });
  it('kapitalinis remontas elektrą jau apima: antrą kartą neskaičiuojama', () => {
    const s = S(B({ bukle: 'kapitalinis', apziura: { skydelis: { atsakymas: 'blogai', apimtis: 'viskas' } } }));
    expect(s.tk.remontas.eilutes.some((e) => e.id === 'elektra')).toBe(false); expect(s.siulyti.suma.iki).toBe(0);
  });
});
describe('Nuoma prieš pirkimą', () => {
  it('nepalankus atvejis visada ne geresnis už palankų, o ilgiau gyvenant skirtumas matomas', () => {
    const b = B(), p = nuomosPalyginimas(b, TUSCI_FINANSAI, ik, S(b).tk, 25);
    for (let n = 1; n <= 25; n++) { expect(p.palankus.eile[n - 1].pirkti - p.palankus.eile[n - 1].nuomotis).toBeGreaterThan(p.blogas.eile[n - 1].pirkti - p.blogas.eile[n - 1].nuomotis); }
    expect(skirtumoEilute(p, 1).nuo).toBeLessThan(0);
  });
});
describe('PDF', () => {
  const b64 = (f: string) => readFileSync(f).toString('base64');
  const foto = readFileSync('testai/foto.jpg');
  const daryti = async (kam: 'seimai' | 'meistrui', pajamos = false) => {
    const nr = Array.from({ length: 5 }, (_, i) => `n${i}`);
    const b = B({ apziura: { langai: { atsakymas: 'blogai', apimtis: 'viskas', pastaba: 'Pučia, žiūrėti šiaurinį', nuotraukos: nr }, skydelis: { atsakymas: 'blogai', nuotraukos: nr.map((x) => x + 'b') }, rusys: { atsakymas: 'nematau' } } }), s = S(b);
    const f = { ...TUSCI_FINANSAI, pajamos: 2345 }, a = ataskaita(b, f, s, ik, kam, pajamos);
    const d = await pdf(a, { sriftai: [b64('public/sriftai/barlow-400.ttf'), b64('public/sriftai/barlow-600.ttf')], nuotrauka: async (id) => ({ id, bustas: b.id, punktas: 'langai', laikas: 0, tipas: 'image/jpeg', duomenys: new Uint8Array([...foto, ...new TextEncoder().encode(id)]).buffer }) });
    const k = join(mkdtempSync(join(tmpdir(), 'avp-')), `${kam}.pdf`), bin = Buffer.from(d.output('arraybuffer')); writeFileSync(k, bin);
    if (process.env.PDF_KOPIJA) writeFileSync(join(process.env.PDF_KOPIJA, `${kam}.pdf`), bin);
    return { s, b, bin, psl: execFileSync('pdftotext', ['-layout', k, '-']).toString().split('\f').slice(0, -1) };
  };
  it('šeimai: lietuviškas tekstas, ekrano skaičiai, atsakomybė ir šaltiniai kiekviename lape', async () => {
    const { s, psl, bin } = await daryti('seimai'), t = psl.join('\n');
    for (const p of psl) expect(p).toContain('Tai ne statinio ekspertizė, ne turto vertinimas ir ne finansinė konsultacija.');
    const lyg = (x: string) => x.replace(/\u00a0/g, ' ');
    for (const x of ['Ąžuolų šėlsmas', 'Pučia, žiūrėti šiaurinį', lyg(intervalas(s.tk.isKarto)), lyg(intervalas(s.siulyti.pasiulymas!)), 'https://', 'tikrinta 20']) expect(t).toContain(x);
    expect(t).not.toContain('2 345'); expect(t).not.toMatch(/undefined|NaN|null/); expect(bin.length).toBeLessThan(5e6);
  });
  it('pajamos patenka tik paprašius', async () => expect((await daryti('seimai', true)).psl.join('')).toContain('2 345'));
  it('meistrui: nėra kainos, tik radiniai', async () => { const t = (await daryti('meistrui')).psl.join(''); expect(t).toContain('šiaurinį'); expect(t).not.toContain('89 000'); });
});
