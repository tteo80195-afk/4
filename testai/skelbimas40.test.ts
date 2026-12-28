import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isnarstyti } from '../src/skaiciai/skelbimas';

/** Ar rašytojo žymėjimai sutampa su tuo, ką ištraukė programa. Visi tekstai išgalvoti. */
const PAV: Record<string, string> = { vandentiekis: 'vanduo', nuotekos: 'nuoteku' };
interface Pvz { id: string; tekstas: string; laukai: Record<string, unknown>; neaisku: string[] }
const failas = (f: string) => JSON.parse(readFileSync(new URL(`./skelbimai/${f}`, import.meta.url), 'utf8')) as Pvz[];
function matuoti(sar: Pvz[]) {
  const blogi: string[] = [], spejo: string[] = []; let viso = 0, kainos = 0;
  for (const s of sar) {
    const r = isnarstyti(s.tekstas, 2026), g = new Map(r.radimai.map((x) => [x.laukas as string, x.reiksme])), a = r.abejones.map((x) => x.laukas as string);
    for (const [k0, v] of Object.entries(s.laukai)) { const k = PAV[k0] ?? k0, x = g.get(k); viso++; if (k === 'vieta' ? !String(x ?? '').startsWith(String(v)) : x !== v) { blogi.push(`${s.id} ${k}: laukta ${v}, gauta ${x ?? (a.includes(k) ? 'klausia' : 'tuščia')}`); if (k === 'kaina' && x !== undefined) kainos++; } }
    for (const k0 of s.neaisku) { const k = PAV[k0] ?? k0; if (g.has(k) || !a.includes(k)) spejo.push(`${s.id} ${k}`); }
  }
  return { dalis: 1 - blogi.length / viso, blogi, spejo, kainos };
}

describe('40 išgalvotų skelbimų', () => {
  const m = matuoti(failas('pirmi40.json'));
  it('teisingai bent 95 % laukų', () => { expect(m.dalis, m.blogi.join('\n')).toBeGreaterThanOrEqual(0.95); });
  it('kas neaišku, to klausia ir nespėja', () => expect(m.spejo).toEqual([]));
  it('nė vienos neteisingos kainos', () => expect(m.kainos).toBe(0));
});

describe('Kiti 20 (rašant skaitytuvą nematyti; pirmą kartą išmatuota 93,0 %, paskui klaidos taisytos)', () => {
  const m = matuoti(failas('kiti20.json'));
  it('teisingai bent 95 % laukų, abejonės klausiamos', () => { expect(m.dalis, m.blogi.join('\n')).toBeGreaterThanOrEqual(0.95); expect(m.spejo).toEqual([]); expect(m.kainos).toBe(0); });
});

describe('Trečias rinkinys, 30 (rašė atskiras autorius, nematęs skaitytuvo; pirmą kartą išmatuota 96,0 %)', () => {
  const m = matuoti(failas('nauji30.json'));
  it('teisingai bent 95 % laukų, abejonės klausiamos', () => { expect(m.dalis, m.blogi.join('\n')).toBeGreaterThanOrEqual(0.95); expect(m.spejo).toEqual([]); expect(m.kainos).toBe(0); });
});

describe('Ketvirtas rinkinys, 30 (kitas autorius, nematęs skaitytuvo; pirmą kartą išmatuota 91,4 %)', () => {
  const m = matuoti(failas('ketvirti30.json'));
  it('teisingai bent 95 % laukų, abejonės klausiamos', () => { expect(m.dalis, m.blogi.join('\n')).toBeGreaterThanOrEqual(0.95); expect(m.spejo).toEqual([]); expect(m.kainos).toBe(0); });
});

describe('Sunkios vietos (vadovo 10 užduotis)', () => {
  const l = (t: string) => { const r = isnarstyti(t, 2026); return { ...Object.fromEntries(r.radimai.map((x) => [x.laukas, x.reiksme])), klausia: r.abejones.map((x) => x.laukas), r } as Record<string, any>; };
  const sig = (t: string) => isnarstyti(t, 2026).signalai.map((x) => x.id);
  it('PVM, „nuo“ ir parkavimas atskirai', () => {
    const t = 'Butas. Kaina nuo 164 900 Eur + PVM. Parkavimo vieta 12 000 Eur', x = l(t);
    expect(x.kaina).toBeUndefined();
    const a = x.r.abejones.find((y: any) => y.laukas === 'kaina');
    expect(a.klausimas).toBe('Ar prie kainos reikia pridėti PVM?');
    expect(a.variantai.map((v: any) => v.reiksme)).toEqual([199529, 164900]);
    expect(sig(t)).toEqual(expect.arrayContaining(['kaina_nuo', 'kaina_atskirai']));
  });
  it('mažinta kaina', () => { const t = 'Kaina sumažinta! Buvo 178 000 €, dabar 165 000 €'; expect(l(t).kaina).toBe(165000); expect(sig(t)).toContain('kaina_mazinta'); expect(l('Butas. Kaina sumažinta nuo 92 000 iki 87 500 Eur').kaina).toBe(87500); });
  it('metai be žodžio „statyba“', () => { expect(l('Butas, mūrinis, 1958 m., 2/4 aukštas')).toMatchObject({ metai: 1958, aukstas: 2, aukstu: 4 }); expect(l('Namas, 1932 m., medinis')).toMatchObject({ metai: 1932, sienos: 'medinis' }); });
  it('medinis, malkinis', () => expect(l('Namas medinis, apkaltas lentelėmis, malkinis šildymas')).toMatchObject({ sienos: 'medinis', sildymas: 'kietas' }));
  it('trumpi aukštai ir kambariai', () => { expect(l('2k butas, 5/5')).toMatchObject({ kambariai: 2, aukstas: 5, aukstu: 5 }); expect(l('Butas 4 a. iš 5')).toMatchObject({ aukstas: 4, aukstu: 5 }); });
  it('„reikia remonto“ paklausiama', () => { const x = l('Butas. Reikia remonto. Kaina 50 000 €'); expect(x.bukle).toBeUndefined(); expect(x.klausia).toContain('bukle'); });
  it('neigimai nėra įspėjimai', () => {
    expect(sig('Butas be skolų ir areštų, neįkeistas, nėra pelėsio ar drėgmės, 11 aukšte, kaina 80 000 €')).toEqual([]);
    expect(sig('Butas areštuotas antstolio, drėgni kampai, 1 aukšte')).toEqual(['arestas', 'pelesis', 'pirmas']);
  });
});
