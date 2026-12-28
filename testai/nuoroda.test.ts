import { describe, expect, it } from 'vitest';
import { PUNKTAI } from '../src/apziura/punktai';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { NUMATYTIEJI, miestas } from '../src/skaiciai/ikainiai';
import { skaitytiKoda, sukurtiKoda, tikMiestas } from '../src/skaiciai/nuoroda';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas, Finansai } from '../src/tipai';

const PILNAS: Bustas = naujasBustas({
  id: 'slaptas-id', pavadinimas: 'Jonaičių butas', vieta: 'Kaunas, Partizanų g. 45-12', kaina: 89000, plotas: 51.3, metai: 1978, kambariai: 2, aukstas: 3, aukstu: 5, sienos: 'blokinis', sildymas: 'centrinis', klase: 'E', bukle: 'kosmetinis',
  renovuotas: 'ne', renovacijaPlanuojama: 'taip', bendrijosSkola: 300, bendrijosMokestis: 22, kwhM2: 180, objektai: 2, vertinimas: 86000, notaras: 'per_puse', gyvens: 'taip', mokestineVerte: 61000, elementai: { langai: 'pakeista', elektra: 'sena' },
  skelbimas: 'Skambinti +37061234567', siusta: ['langai'], savininkas: { elektra: { keista: 'ne' } }, klausimai: { skola: { gauta: true, atsakymas: 'slaptas atsakymas' } }, panasus: [1700, 1800, 1650], nuoma: 420, buvusiKaina: { kaina: 95000, data: 1 }, kainaNuo: 2,
  apziurosVieta: { rezimas: 'butini', id: 'langai' }, po: { data: '2027-01-15', atlikta: { a: true }, rodmenys: { elektra: '012345' } },
  apziura: Object.fromEntries(PUNKTAI.map((p, i) => [p.id, i % 3 === 0 ? { atsakymas: 'blogai' as const, pastaba: 'slapta pastaba', nuotraukos: ['foto-1'], apimtis: 'viskas' as const, svarba: 2 as const, ...(i % 6 === 0 && { samata: 850 }) } : { atsakymas: i % 3 === 1 ? 'gerai' as const : 'nematau' as const }])),
});
const F: Finansai = { ...TUSCI_FINANSAI, pradinis: 20000, terminas: 25, euribor: 2.5, marza: 1.4, budas: 'linijinis', eile: 'turi', pajamos: 2345, kitosImokos: 81, turiu: 34567, gyvenimas: 987, asmenys: 4 };
const NAMAS: Bustas = naujasBustas({ tipas: 'namas', kaina: 95000, plotas: 82, metai: 1938, sienos: 'medinis', sildymas: 'kietas', sklypas: 12, dalis: '1/2, kita pusė Petraičio', vanduo: 'sulinys', nuoteku: 'duobe', kelias: 'privatus', uzbaigta: 'ne', rusys: 'taip', vieta: 'Kauno r., Garliava, Vasario 16-osios g. 3', remontoSamata: 15000 });

const atidaryti = (k: string) => new TextDecoder().decode(Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
const koduoti = (t: string) => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const skaiciai = (b: Bustas, f: Finansai) => { const s = suvestine(b, f, NUMATYTIEJI); return { tk: s.tk, imoka: s.imoka, busto: s.busto, blogi: s.riz.blogi.map((p) => p.id), be: s.ap.beKainos.map((p) => p.id) }; };

describe('Nuoroda su būstu', () => {
  it.each([['butas', PILNAS, F], ['namas', NAMAS, F], ['naujas butas su priedais', naujasBustas({ kaina: 120000, plotas: 48, metai: 2026, bukle: 'daline', apziurosTipas: 'naujas', priedai: { virtuve: { kas: 'reikia', suma: null }, parkavimas: { kas: 'reikia', suma: 9000 } } }), F], ['be paskolos', { ...NAMAS, dalis: '' }, { ...F, suPaskola: false }], ['tik kaina ir plotas', naujasBustas({ kaina: 1, plotas: 5 }), TUSCI_FINANSAI]] as [string, Bustas, Finansai][])('%s: gavėjas mato tuos pačius skaičius, su adresu ir be jo', (_, b, f) => {
    for (const adr of [true, false]) { const g = skaitytiKoda(sukurtiKoda(b, f, adr))!; expect(g).not.toBeNull(); expect(skaiciai(g.b, g.f)).toEqual(skaiciai(b, f)); }
  });
  it('nuorodoje nėra asmeninių duomenų', () => {
    for (const adr of [true, false]) {
      const t = atidaryti(sukurtiKoda(PILNAS, F, adr)), x = JSON.parse(t);
      for (const k of ['id', 'sukurta', 'pakeista', 'skelbimas', 'siusta', 'savininkas', 'klausimai', 'po', 'uzsakymas', 'apziurosVieta', 'buvusiKaina', 'kainaNuo']) expect(x.b, k).not.toHaveProperty(k);
      for (const k of ['pajamos', 'kitosImokos', 'turiu', 'gyvenimas', 'asmenys']) expect(x.f, k).not.toHaveProperty(k);
      for (const z of ['slapt', 'foto-1', '61234567', '012345', '2345', '34567', '987', 'pastaba', 'nuotrauk']) expect(t, z).not.toContain(z);
    }
  });
  it('be adreso nėra nei gatvės, nei pavadinimo, nei kaimyno pavardės', () => {
    const t = atidaryti(sukurtiKoda(PILNAS, F, false)); expect(t).not.toMatch(/Partizan|45-12|Jonai/); expect(JSON.parse(t).b.vieta).toBe('Kaunas');
    expect(atidaryti(sukurtiKoda(NAMAS, F, false))).not.toMatch(/Garliav|Vasario|Petrai/);
    const g = skaitytiKoda(sukurtiKoda(PILNAS, F, true))!; expect(g.b).toMatchObject({ vieta: PILNAS.vieta, pavadinimas: PILNAS.pavadinimas });
  });
  it.each([['Vilniaus g. 45, Šiauliai', 'Šiauliai'], ['Kaune, Eiguliai', 'Kaunas'], ['Vilnius, Žirmūnų g. 7', 'Vilnius'], ['Utenos g. 5, Zarasai', 'Zarasai'], ['Birutės al. 3, Palangoje', 'Palanga'], ['Klaipėdos r., Gargždai, Beržų g. 2', 'Klaipėdos r.'], ['Naujoji Akmenė, Žalgirio 5', 'Naujoji Akmenė'], ['Žalioji g. 5', ''], ['prie Jono', ''], ['', '']])('vieta „%s“ → „%s“', (v, m) => {
    expect(tikMiestas(v)).toBe(m); expect(miestas(tikMiestas(v))).toBe(miestas(v));
  });
  it('pilna apžiūra telpa į 4 000 ženklų', () => { const k = sukurtiKoda(PILNAS, F, true); console.info(`Kodo ilgis: ${k.length}`); expect(k.length).toBeLessThan(4000); expect(k).toMatch(/^[\w-]+$/); });

  const geras = sukurtiKoda(PILNAS, F, true), su = (b: unknown, f: unknown = {}, v: unknown = 1) => koduoti(JSON.stringify({ v, b, f }));
  it.each([['tuščias', ''], ['šiukšlės', 'labas'], ['ne tie ženklai', 'ąčę%%%'], ['nukirptas', geras.slice(0, -9)], ['per ilgas', 'A'.repeat(20001)], ['null', koduoti('null')], ['masyvas', koduoti('[1]')], ['kita versija', su({ kaina: 1000, plotas: 50 }, {}, 2)],
    ['be kainos', su({ plotas: 50 })], ['neigiamas plotas', su({ kaina: 1000, plotas: -5 })], ['tekstas vietoj skaičiaus', su({ kaina: '89000', plotas: 50 })], ['per didelė kaina', su({ kaina: 9e9, plotas: 50 })], ['ne UTF-8', '_____w'], ['būstas ne objektas', su(5)]])('%s kodas → null', (_, k) => expect(skaitytiKoda(k)).toBeNull());
  it('ne tekstas taip pat nemeta klaidos', () => { for (const x of [undefined, null, 5, {}]) expect(skaitytiKoda(x as never)).toBeNull(); });
  it('svetimi laukai neprasprūsta', () => {
    const g = skaitytiKoda(su({ kaina: 89000, plotas: 51, id: 'kitas', skelbimas: 'x', po: { data: '2027-01-01' }, uzsakymas: { klientas: 'a' }, sienos: '<img>', klausimai: { a: { atsakymas: 'x' } }, apziura: { b: 'nera __proto__ langai', d: { langai: { samata: -1, pastaba: 'x', nuotraukos: ['a'] } } } }, { pajamos: 1, turiu: 5, terminas: 900 }))!;
    expect(g.b).toMatchObject({ skelbimas: '', po: null, uzsakymas: null, sienos: 'nezinoma', klausimai: {} }); expect(g.b.id).not.toBe('kitas'); expect(g.b.apziura).toEqual({ langai: { atsakymas: 'blogai' } });
    expect(g.f).toMatchObject({ pajamos: null, turiu: null, terminas: 30 });
  });
  it('1 000 atsitiktinai sugadintų kodų: arba null, arba baigtiniai skaičiai', () => {
    let s = 7; const r = (n: number) => (s = (s * 1103515245 + 12345) % 2147483648) % n, REIK = [0, -1, 1e9, 1e-9, 0.5, 3, 99999, null, true, '', 'x', [], {}, [1e9, 0.001], '1/2', 'taip', 'sena', 'kapitalinis'];
    const raktai = [...Object.keys(naujasBustas()), 'nera'], fr = Object.keys(TUSCI_FINANSAI); let gerų = 0;
    for (let i = 0; i < 1000; i++) {
      const b: Record<string, unknown> = { ...JSON.parse(atidaryti(sukurtiKoda(i % 2 ? PILNAS : NAMAS, F, true))).b }, f: Record<string, unknown> = { ...F };
      for (let j = 0; j < 4; j++) { b[raktai[r(raktai.length)]] = REIK[r(REIK.length)]; f[fr[r(fr.length)]] = REIK[r(REIK.length)]; }
      const g = skaitytiKoda(su(b, f)); if (!g) continue; gerų++;
      const v = skaiciai(g.b, g.f); for (const x of [v.tk.isKarto, v.tk.laikotarpis[10].viso, v.tk.laikotarpis[20].viso, v.imoka, v.busto]) { expect(Number.isFinite(x.nuo) && Number.isFinite(x.iki) && x.nuo <= x.iki, JSON.stringify({ b, f, x })).toBe(true); }
    }
    expect(gerų).toBeGreaterThan(300);
    for (let i = 0; i < 3000; i++) { const p = r(geras.length); expect(() => skaitytiKoda(geras.slice(0, p) + 'Aq9_-'[r(5)] + geras.slice(p + 1))).not.toThrow(); }
  }, 30000);
});
