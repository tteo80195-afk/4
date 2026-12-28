import { describe, expect, it } from 'vitest';
import { meistroPunktai, klientoAtaskaita, trukumai } from '../src/ataskaita/klientui';
import { ataskaita } from '../src/ataskaita/modelis';
import { PUNKTAI, punktaiBustui, TIPAI } from '../src/apziura/punktai';
import { gresia } from '../src/apziura/vardai';
import { naujasBustas, TUSCI_FINANSAI as F } from '../src/duomenys/saugykla';
import { pasiulymoZinute } from '../src/ekranai/Derybos';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { suvestine } from '../src/skaiciai/viskas';
import type { Bustas } from '../src/tipai';

const M = { vardas: 'Bandomasis meistras', kontaktai: '', kvalifikacija: '' };
const BLOGAI = Object.fromEntries(PUNKTAI.map((p) => [p.id, { atsakymas: 'blogai' as const, apimtis: 'viskas' as const }]));
const uz = { klientas: '', data: '2026-12-28', isvada: '', savi: [] };
/** Visi pastatai, visuose punktuose „Blogai“. */
const VISI: [string, Bustas][] = (['butas', 'namas'] as const).flatMap((tipas) => TIPAI.filter((t) => tipas === 'butas' || t.id !== 'blokinis').map((t): [string, Bustas] => [`${tipas}, ${t.id}`, naujasBustas({ tipas, apziurosTipas: t.id, kaina: 90000, plotas: 60, metai: 1978, apziura: BLOGAI, uzsakymas: uz })]));
/** Teiginiai apie tai, ko žmogus nematė. */
const TEIGINIAI = /auga pelėsis|eina vanduo|vanduo eina|neįteisintas perplanavimas|vabzdžiai aktyvūs|namas sėda|vanduo plauna|šiluma išeina|drėgmė kyla|stogas leidžia vandenį/i;
const T = (b: Bustas) => klientoAtaskaita(b, M).blokai.map((x) => ('tekstas' in x ? x.tekstas : '')).join('\n');

describe('Ataskaita netvirtina to, ko niekas nematė', () => {
  it.each(PUNKTAI.flatMap((p): [string, string][] => [[p.id, p.blogai], [`${p.id} (namui)`, p.namui?.blogai ?? p.blogai]]))('%s: sakinys sąlyginis', (_, s) => { expect(s).toMatch(/(?<!\p{L})(gali|galėtų)(?!\p{L})/iu); expect(s).not.toMatch(TEIGINIAI); });
  it('radinio pavadinimas sako, kas matyta, o ne priežastį', () => { for (const p of PUNKTAI) expect(`${p.radinys} ${p.namui?.radinys ?? ''}`, p.id).not.toMatch(/neįteisint|supuv|grybas\b|stogas leidžia|plėvelė/i); });
  it.each(VISI)('%s: abu PDF ir žinutė pardavėjui', (_, b) => {
    const s = suvestine(b, F, ik, 2026), meistro = klientoAtaskaita(b, M), seimos = ataskaita(b, F, s, ik, 'seimai', false);
    for (const x of [JSON.stringify(meistro), JSON.stringify(seimos), JSON.stringify(ataskaita(b, F, s, ik, 'meistrui', false)), pasiulymoZinute(b, s.siulyti, 80000)]) expect(x).not.toMatch(TEIGINIAI);
    for (const [a, n] of [[meistro, meistroPunktai(b).length], [seimos, punktaiBustui(b).length]] as const) {
      const r = a.blokai.flatMap((x) => (x.t === 'radinys' ? [x] : [])); expect(r).toHaveLength(n);
      for (const x of r) { expect(x.tekstas, x.pav).toContain('Kuo gali grėsti: '); expect(!!x.rimta, x.pav).toBe(/rimtas|specialisto|dokumentų/.test(x.zyma)); }
    }
  });
});

describe('Meistro ataskaitos sakiniai', () => {
  const B = (apziura: Bustas['apziura']) => naujasBustas({ tipas: 'butas', apziurosTipas: 'blokinis', apziura, uzsakymas: uz });
  it('vieta pavadinta, meistro pastaba atskirai ir prieš paruoštą sakinį', () => { const r = klientoAtaskaita(B({ siules: { atsakymas: 'blogai', pastaba: 'Atvira apie 1 m.' } }), M).blokai.find((x) => x.t === 'radinys'); expect(r).toMatchObject({ tekstas: `Vieta: Kiemas ir fasadas\nPastaba: Atvira apie 1 m.\n${gresia(PUNKTAI.find((p) => p.id === 'siules')!)}` }); });
  it('apie sąmatas rašoma tik tada, kai jų yra', () => { expect(T(B({ siules: { atsakymas: 'blogai' } }))).not.toContain('Sąmatos'); expect(T(B({ siules: { atsakymas: 'blogai', samata: 300 } }))).toContain('Sąmatos yra apytikslės'); });
  it('patikrintų vietų linksnis', () => { const k = PUNKTAI.filter((p) => p.bustas !== 'namas' && (!p.tipai || p.tipai.includes('blokinis')) && p.vieta !== 'aplinka' && p.id !== 'kas_priklauso'); const g = (n: number) => T(B(Object.fromEntries(k.slice(0, n).map((p) => [p.id, { atsakymas: 'gerai' }])))); expect(g(1)).toContain('Patikrinta 1 vieta iš'); expect(g(2)).toContain('Patikrintos 2 vietos iš'); expect(g(10)).toContain('Patikrinta 10 vietų iš'); expect(g(21)).toContain('Patikrinta 21 vieta iš'); });
  it('trūkumų skaičiai suderinti', () => {
    expect(trukumai([])).toBe('Trūkumų nepažymėta.'); expect(trukumai([3])).toBe('Rastas 1 rimtas trūkumas.'); expect(trukumai([1])).toBe('Rastas 1 trūkumas.');
    expect(trukumai([3, 2, 2, 2, 2, 1])).toBe('Rasti 6 trūkumai: 1 rimtas, 4 taisytini, 1 verta žinoti.');
    expect(trukumai([...Array(10).fill(3), ...Array(11).fill(2)])).toBe('Rastas 21 trūkumas: 10 rimtų, 11 taisytinų.');
  });
});

describe('Patarimai', () => {
  it('šildymas: grindinis ir ne sezono metu', () => { const k = PUNKTAI.find((p) => p.id === 'radiatoriai')!.kaip; expect(k).toContain('jei šildo grindys'); expect(k).toContain('Ne šildymo sezonu paprašykite sąskaitų'); });
});
