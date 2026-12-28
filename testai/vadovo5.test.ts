// Vadovo 34–39 užduotys: apžiūros riba, „Rimtų trūkumų nematėte“, kaupiamoji įmoka PDF, varžytynės ir nuomininkai.
import { describe, expect, it } from 'vitest';
import { klausimai } from '../src/apziura/klausimai';
import { punktaiBustui } from '../src/apziura/punktai';
import { rizika } from '../src/apziura/rizika';
import { ataskaita } from '../src/ataskaita/modelis';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { neaiskumai } from '../src/skaiciai/palyginimas';
import { beSumos } from '../src/skaiciai/derybos';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { repeticija } from '../src/skaiciai/repeticija';
import { isnarstyti } from '../src/skaiciai/skelbimas';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas } from '../src/tipai';

const S = new Date(2026, 11, 28).getFullYear();
const B = (p: Partial<Bustas> = {}) => naujasBustas({ kaina: 60000, plotas: 50, metai: 1975, sienos: 'blokinis', vieta: 'Utena', ...p });
const matyta = (n: number, p: Partial<Bustas> = {}) => { const b = B(p); return { ...b, apziura: Object.fromEntries(punktaiBustui(b).filter((x) => x.butina).slice(0, n).map((x) => [x.id, { atsakymas: 'gerai' as const }])) }; };
const visko = (b: Bustas) => { const s = suvestine(b, TUSCI_FINANSAI, ik), pdf = JSON.stringify(ataskaita(b, TUSCI_FINANSAI, s, ik, 'seimai', false)); return { s, r: rizika(b), be: beSumos(b, s.siulyti), pdf, rep: repeticija(b, TUSCI_FINANSAI, s).map((x) => x.patarimas?.tekstas ?? '').join(' '), n: neaiskumai(b, s) }; };

describe('34. apžiūros riba ta pati visur', () => {
  const viso = rizika(B()).butinu, riba = Math.ceil(viso * 0.7);
  it.each([0, 1, 6, riba - 1])('pamačius %i išvados dar nėra niekur', (n) => {
    const x = visko(matyta(n));
    expect(x.r.uztenka).toBe(false); expect(x.r.pav).toBe('Dar per anksti spręsti'); expect(x.be.pav).toBe('Suma bus po apžiūros'); expect(x.be.tekstas).toContain(`${n} iš ${viso}`);
    expect(x.pdf).toContain('Suma bus po apžiūros'); expect(x.pdf).not.toMatch(/Pagrindo nuolaidai nėra|Argumentų nuolaidai neradote/); expect(x.n).toContain('apžiūros rezultatai'); expect(x.rep).not.toContain('trūkumų neradote');
  });
  it.each([riba, viso])('pamačius %i sakoma, kad argumentų neradote', (n) => {
    const x = visko(matyta(n));
    expect(x.r.uztenka).toBe(true); expect(x.be.pav).toBe('Argumentų nuolaidai neradote'); expect(x.be.tekstas).toContain('panašiais skelbimais'); expect(x.pdf).toContain('Argumentų nuolaidai neradote'); expect(x.n).not.toContain('apžiūros rezultatai');
  });
});
describe('35. „Rimtų trūkumų nematėte“', () => {
  it('8 iš 11: ne žalia, trys nematytos vietos vardais ir ko nežinome iš savininko', () => {
    const r = rizika(matyta(rizika(B()).butinu - 3));
    expect(r.spalva).toBe(''); expect(r.pav).toBe('Rimtų trūkumų nematėte'); expect(r.kodel).toMatch(/^Dar nematėte: [^,]+, [^,]+, [^,]+\. Iš savininko dar nežinome, ar keista: elektra, vamzdžiai\.$/);
  });
  it('visos matytos: žalia, be žodžių „maža rizika“ ir PDF', () => {
    const x = visko(matyta(99)); expect(x.r.spalva).toBe('gerai'); expect(x.pdf).toContain('Rimtų trūkumų nematėte'); expect(x.pdf + x.r.pav).not.toMatch(/maža rizika/i);
  });
  it('savininkas atsakė: nebeklausiame', () => expect(rizika(matyta(99, { savininkas: { elektra: { keista: 'taip', metai: 2019 }, vamzdynai: { keista: 'ne' } } })).kodel).not.toContain('savininko'));
});
describe('39. PDF rodo tas pačias rizikas kaip „Kaina“', () => {
  it('1975 m. abi, 2022 m. nė vienos', () => {
    const s = visko(B()).pdf, n = visko(B({ metai: 2022, sienos: 'monolitinis' })).pdf;
    expect(s).toMatch(/kaupiamoji įmoka gali padidėti iki 19/); expect(s).toContain('nuspręsta renovuoti'); expect(n).not.toMatch(/kaupiamoji įmoka gali|nuspręsta renovuoti/);
  });
});
describe('38. varžytynės ir nuomininkai', () => {
  const sg = (t: string, id: string) => isnarstyti(t, S).signalai.find((x) => x.id === id)?.tekstas ?? '';
  it('antstolis: 10 % pradinės kainos eurais', () => expect(sg('Antstolis parduoda iš varžytynių 2 kambarių butą, 48 m², Utena. Pradinė kaina 41 300 €', 'aukcionas').replace(/\s/g, ' ')).toContain('4 130 €'));
  it('kitas aukcionas: 10 % nerodome', () => { const t = sg('Parduodamas butas aukcione, 48 m². Pradinė kaina 41 300 €', 'aukcionas'); expect(t).not.toBe(''); expect(t).not.toMatch(/10\s*%|4\s130/); });
  it('nuomininkai: klausimai, o ne teiginiai apie sutarties galią', () => {
    const t = 'Parduodamas išnuomotas 2 kambarių butas, 48 m², 41 300 €'; expect(sg(t, 'nuomininkai')).toMatch(/įregistruota.*depozitą.*notaru/); expect(sg(t, 'nuomininkai')).not.toMatch(/privalo|lieka galioti/);
    expect(klausimai(B({ skelbimas: t })).find((k) => k.id === 's_nuomininkai')?.tekstas).toMatch(/depozitas/);
  });
});
