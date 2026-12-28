import { describe, expect, it } from 'vitest';
import { isnarstyti } from '../src/skaiciai/skelbimas';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { irasytiZodi, savininkoBusena } from '../src/skaiciai/savininkas';
import { suvestine } from '../src/skaiciai/viskas';
import { naujasBustas, TUSCI_FINANSAI as f } from '../src/duomenys/saugykla';
import { klausimai } from '../src/apziura/klausimai';
import { punktaiBustui } from '../src/apziura/punktai';
import { teiginioSaltinis } from '../src/apziura/saltiniai';
import { ataskaita } from '../src/ataskaita/modelis';
import { perskaityti, PROGRAMA, VERSIJA } from '../src/duomenys/kopija';

describe('25. Dvi kainos skelbime', () => {
  const kaina = (t: string) => { const r = isnarstyti(t); return { v: r.radimai.find((x) => x.laukas === 'kaina')?.reiksme, q: r.abejones.find((x) => x.laukas === 'kaina'), z: r.signalai.map((s) => s.id) }; };
  it.each([
    ['Parduodamas butas ir garažas kartu už 87 000, atskirai butas 79 000, garažas 9 000. Plotas 52 m².', 79000, 87000],
    ['2 kambarių butas Kaune. Kaina be parkavimo vietos 125 000 Eur, su parkavimo vieta 134 000 Eur.', 125000, 134000],
    ['Butas 50 kv.m, kaina 65k, kartu su sandėliuku 68k.', 65000, 68000],
  ])('%s', (t, tik, kartu) => { const x = kaina(t); expect(x.v).toBeUndefined(); expect(x.q!.klausimas).toBe('Ką perkate?'); expect(x.q!.variantai.map((y) => [y.reiksme, y.dar?.objektai])).toEqual([[tik, undefined], [kartu, 2]]); expect(x.z).not.toContain('kaina_atskirai'); });
  it('viena kaina lieka viena', () => { expect(kaina('Butas su garažu 87 000 €.').v).toBe(87000); expect(kaina('Butas su garažu, kaina sumažinta nuo 95 000 iki 89 000 €').v).toBe(89000); const x = kaina('Parduodamas butas 79 000 €. Garažas parduodamas atskirai, 9 000 €'); expect(x.v).toBe(79000); expect(x.z).toContain('kaina_atskirai'); });
});

it('garažo kaina nėra buto kaina, o dujinis kolektorinis yra dujos', () => {
  const v = (t: string) => { const r = isnarstyti(t); return [r.radimai.find((x) => x.laukas === 'kaina')?.reiksme, r.radimai.find((x) => x.laukas === 'sildymas')?.reiksme, r.abejones.map((x) => x.laukas)]; };
  expect(v('Parduodamas 3 kambarių butas, 64 m². Šildymas centrinis. 58 900 Eur. Galima pirkti su garažu, garažo kaina 7 500 Eur.')).toEqual([58900, 'centrinis', []]);
  expect(v('2 k. butas, 47,8 m², šildymas dujinis kolektorinis. Kaina 152 000 €. Parkavimo vietos kaina: 9 000 €.')).toEqual([152000, 'dujos', []]);
  expect(v('Butas 50 m², šildymas centrinis kolektorinis. Buto kaina 70 000 €.')).toEqual([70000, 'centrinis', []]);
});

it('naujas stogas 2021 m. nėra statybos metai; baigtumas įrašomas; pokarinis nesiūlo prieškario', () => {
  const r = (t: string) => isnarstyti(t), v = (t: string, l: string) => r(t).radimai.find((x) => x.laukas === l)?.reiksme;
  expect(v('Parduodamas namas Utenos raj., 1968 m., 95 m². Naujas stogas 2021 m. 52 000 €', 'metai')).toBe(1968); expect(v('Parduodamas naujas namas, 2021 m., 95 m². 152 000 €', 'metai')).toBe(2021);
  const n = 'Parduodamas mūrinis namas, 120 m², 1991 m. 105 000 €. Baigtumas '; expect([v(n + '87 proc.', 'uzbaigta'), v(n + '100 %', 'uzbaigta'), v(n, 'uzbaigta')]).toEqual(['ne', 'taip', undefined]);
  expect(r('Parduodamas namas, 62 m², pokarinis. 36 000 €').abejones.find((x) => x.laukas === 'metai')!.variantai.map((x) => x.reiksme)).toEqual([1950]);
});

describe('27. Savininko žodis', () => {
  const b = naujasBustas({ tipas: 'butas', kaina: 80000, plotas: 50, metai: 1979, sienos: 'blokinis', bukle: 'kosmetinis', vieta: 'Kaunas' }), el = (x: typeof b) => suvestine(x, f, ik).tk.remontas.eilutes.some((e) => e.id === 'elektra');
  it('blokinis 1979 m., elektra keista 2019: eilutė dingsta, atsiranda prašymas parodyti dokumentus', () => {
    const y = { ...b, ...irasytiZodi(b, 'elektra', { keista: 'taip', metai: 2019 }, ik) };
    expect(el(b)).toBe(true); expect(el(y)).toBe(false); expect(klausimai(y).map((k) => k.tekstas)).toContain('Ar galite parodyti elektros darbų dokumentus ir sąskaitą (2019 m.)?');
    expect(JSON.stringify(ataskaita(y, f, suvestine(y, f, ik), ik, 'seimai', false).blokai)).toContain('Savininko žodžiais: elektros laidai keisti 2019 m.');
    expect(el({ ...y, ...irasytiZodi(y, 'elektra', null, ik) })).toBe(true);
  });
  it('be metų, su ateities metais arba „nežino“ nieko nekeičia; seniai keista vėl sena', () => {
    const s = (keista: 'taip' | 'ne' | 'nezino', metai?: number) => savininkoBusena('elektra', { keista, metai }, b, ik);
    expect([s('taip'), s('taip', 2050), s('nezino'), s('ne'), s('taip', 1985), s('taip', 1970)]).toEqual(['nezinoma', 'nezinoma', 'nezinoma', 'nezinoma', 'nezinoma', 'sena']);
    expect(savininkoBusena('langai', { keista: 'ne' }, b, ik)).toBe('sena');
  });
  it('ranka įrašytos būsenos „nežino“ nenaikina, o pačių pamatytas trūkumas svarbiau už žodžius', () => {
    const r = { ...b, elementai: { elektra: 'pakeista' as const } }; expect(irasytiZodi(r, 'elektra', { keista: 'nezino' }, ik).elementai).toEqual({ elektra: 'pakeista' });
    const y = { ...b, ...irasytiZodi(b, 'elektra', { keista: 'taip', metai: 2019 }, ik), apziura: { skydelis: { atsakymas: 'blogai' as const, apimtis: 'viskas' as const } } }; expect(el(y)).toBe(true);
  });
});

it('27. savininko žodis išlieka kopijoje, o sugadintas atmetamas', () => {
  const k = (savininkas: unknown) => perskaityti(JSON.stringify({ programa: PROGRAMA, versija: VERSIJA, bustai: [{ ...naujasBustas({ kaina: 80000, plotas: 50 }), savininkas }], nuotraukos: [], finansai: null, savi: null })).bustai[0].savininkas;
  expect(k({ elektra: { keista: 'taip', metai: 2019 } })).toEqual({ elektra: { keista: 'taip', metai: 2019 } }); expect(k({ elektra: { keista: 'xx' }, blogas: { keista: 'taip' } })).toBeUndefined();
});

describe('26. Patarimų šaltiniai', () => {
  const S = (id: string) => teiginioSaltinis({ id });
  it('siūlės, balkonas, vainikas ir šiferis turi nuorodą, karkasiniai punktai ne', () => {
    for (const id of ['siules', 'balkonas', 'vainikas', 'stogas_lauke']) expect(S(id)?.url).toMatch(/^https:\/\//);
    const kark = punktaiBustui(naujasBustas({ tipas: 'namas', sienos: 'karkasinis', metai: 2010 })).filter((p) => p.tipai?.length === 1 && p.tipai[0] === 'karkasinis'); expect(kark.length).toBeGreaterThan(3); expect(kark.every((p) => !S(p.id))).toBe(true);
  });
});
