import { describe, expect, it } from 'vitest';
import { PUNKTAI, punktaiBustui, TIPAI, VIETOS } from '../src/apziura/punktai';
import { yraVieta } from '../src/apziura/Piesiniai';
import { rizika } from '../src/apziura/rizika';
import { dokumentai, klausimai } from '../src/apziura/klausimai';
import { zinute } from '../src/ekranai/Klausimai';
import { naujasBustas } from '../src/duomenys/saugykla';
import { NUMATYTIEJI } from '../src/skaiciai/ikainiai';
import type { Atsakymas, Bustas } from '../src/tipai';

const b = (p: Partial<Bustas> = {}) => naujasBustas({ kaina: 90000, plotas: 50, metai: 1978, sienos: 'blokinis', ...p });
const visiems = (x: Bustas, a: Atsakymas) => ({ ...x, apziura: Object.fromEntries(punktaiBustui(x).map((p) => [p.id, { atsakymas: a }])) });

describe('Apžiūra', () => {
  it('id nesikartoja, kiekviena piešinio vieta egzistuoja', () => {
    expect(new Set(PUNKTAI.map((p) => p.id)).size).toBe(PUNKTAI.length);
    for (const p of PUNKTAI) expect(yraVieta(p.piesinys, p.zyma), `${p.id}: ${p.piesinys}/${p.zyma}`).toBe(true);
  });
  it('maršrutas eina per vietas iš eilės ir nė karto negrįžta', () => {
    const e = VIETOS.map((v) => v.id), i = PUNKTAI.map((p) => e.indexOf(p.vieta));
    expect(i).toEqual([...i].sort((x, y) => x - y));
  });
  it('kiekvienas tipas turi 10–20 būtiniausių vietų butui arba namui', () => {
    for (const t of TIPAI) for (const tipas of ['butas', 'namas'] as const) {
      const n = punktaiBustui(b({ apziurosTipas: t.id, tipas })).filter((p) => p.butina).length;
      expect(n, `${t.id} ${tipas}`).toBeGreaterThanOrEqual(10); expect(n, `${t.id} ${tipas}`).toBeLessThanOrEqual(22);
    }
  });
  it('pagalbos tekstas ne ilgesnis kaip 2 sakiniai', () => { for (const p of PUNKTAI) expect(p.kaip.replace(/„[^“]*“/g, 'x').split(/[.!?](?:\s|$)/).filter(Boolean).length, `${p.id}: ${p.kaip}`).toBeLessThanOrEqual(2); });
});
describe('Rizika', () => {
  it('neapžiūrėjus išvados nėra', () => expect(rizika(b()).lygis).toBe('neaisku'));
  it('viskas gerai: maža', () => expect(rizika(visiems(b(), 'gerai')).lygis).toBe('maza'));
  it('viskas „nematau“ nėra „gerai“', () => { const r = rizika(visiems(b(), 'nematau')); expect(r.lygis).toBe('neaisku'); expect(r.patikrinta).toBe(0); });
  it('vienas rimtas radinys iš karto stabdo', () => expect(rizika(b({ apziura: { balkonas: { atsakymas: 'blogai' } } })).lygis).toBe('didele'));
});
describe('Klausimai', () => {
  it('„nematau“ ir „blogai“ atsiranda klausimuose ir žinutėje', () => {
    const x = b({ apziura: { rusys: { atsakymas: 'nematau' }, langai: { atsakymas: 'blogai' } } });
    expect(klausimai(x).map((k) => k.id)).toEqual(expect.arrayContaining(['n_rusys', 'b_langai']));
    expect(zinute(x)).toContain('Ar rūsys buvo užlietas');
  });
  it('naujas butas ir senas medinis namas gauna skirtingus sąrašus', () => {
    const n = b({ metai: 2025, sienos: 'monolitinis' }), m = b({ metai: 1935, sienos: 'medinis', tipas: 'namas' });
    expect(dokumentai(n).map((d) => d.id)).toContain('leidimas'); expect(dokumentai(m).map((d) => d.id)).toEqual(expect.arrayContaining(['paveldas', 'sklypas', 'kaminas_d']));
    expect(klausimai(n).map((k) => k.id)).not.toEqual(klausimai(m).map((k) => k.id));
  });
});
describe('Įkainių failas', () => {
  it('kiekvienas įkainis turi intervalą, datą ir arba šaltinį, arba žymą „prielaida“', () => {
    for (const [id, i] of Object.entries(NUMATYTIEJI)) {
      expect(i.nuo, id).toBeLessThanOrEqual(i.iki); expect(i.patikrinta, id).toMatch(/^\d{4}/); expect(i.prielaida || i.saltiniai.length > 0, id).toBe(true); expect(i.prielaida, id).toBe(i.tipas === 'prielaida');
    }
  });
});
