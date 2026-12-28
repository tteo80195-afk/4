import { describe, expect, it } from 'vitest';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { suvestine } from '../src/skaiciai/viskas';
import { siaurinimai } from '../src/skaiciai/siaurina';
import { punktaiBustui } from '../src/apziura/punktai';
import { dokumentai, klausimai } from '../src/apziura/klausimai';
import { isnarstyti } from '../src/skaiciai/skelbimas';
import { priesSprendziant } from '../src/skaiciai/svarbiausia';
import { reikiaSpecialisto } from '../src/ekranai/Derybos';
import type { Bustas } from '../src/tipai';

const n = (p: Partial<Bustas> = {}) => naujasBustas({ tipas: 'namas', kaina: 98000, plotas: 120, metai: 1984, aukstu: 2, sienos: 'murinis', sildymas: 'kietas', bukle: 'tvarkingas', ...p });
const S = (b: Bustas) => suvestine(b, TUSCI_FINANSAI, ik, 2026), eil = (b: Bustas) => Object.fromEntries((S(b).tk.sklypas?.eilutes ?? []).map((e) => [e.id, [e.nuo, e.iki]]));
const VISKAS: Partial<Bustas> = { vanduo: 'miesto', nuoteku: 'miesto', matavimai: 'kadastriniai', uzbaigta: 'taip', kelias: 'bendras', rusys: 'ne' };

describe('Namo kelias', () => {
  it('butas neturi namo ir sklypo išlaidų', () => expect(S(naujasBustas({ kaina: 90000, plotas: 50 })).tk.sklypas).toBeNull());
  it('viskas sutvarkyta: lieka tik patikros (namo, ribų, kamino)', () => expect(eil(n(VISKAS))).toEqual({ patikros: [0, 500 + 200 + 130] }));
  it('šulinys, septikas, preliminarūs matavimai ir nebaigta statyba', () => {
    const e = eil(n({ vanduo: 'sulinys', nuoteku: 'septikas', matavimai: 'preliminarus', uzbaigta: 'ne' }));
    expect(e).toEqual({ vanduo: [0, 12000], nuotekos: [0, 6500], matavimai: [240, 800], uzbaigimas: [900, 3000], patikros: [0, 500 + 200 + 95 + 130] });
  });
  it('tikroji kaina yra visų dalių suma', () => { const t = S(n({ nuoteku: 'septikas' })).tk; for (const g of ['nuo', 'iki'] as const) expect(t.isKarto[g]).toBeCloseTo(t.kaina + t.pirkimas[g] + t.remontas[g] + t.sklypas![g], 6); });
  it('septikas kasmet: 45–390 €, duobė 270–2 340 €, valymo įrenginys 110–300 €, miesto tinklai 0 €', () => {
    const g = (nuoteku: Bustas['nuoteku']) => S(n({ nuoteku })).tk.laikotarpis[10].eilutes.eilutes.find((e) => e.id === 'nuoteku_prieziura');
    expect(g('miesto')).toBeUndefined(); expect(g('septikas')!.nuo).toBeCloseTo(450); expect(g('septikas')!.iki).toBeCloseTo(390 * ((1.03 ** 10 - 1) / 0.03)); expect(g('duobe')!.nuo).toBeCloseTo(2700); expect(g('duobe')!.iki).toBeCloseTo(2340 * ((1.03 ** 10 - 1) / 0.03)); expect(g('valymo')!.nuo).toBeCloseTo(1100);
  });
  it('drėgnas rūsys: smulkmena sumos nekeičia, „viskas“ prideda drenažą, „nežinau“ nuo nulio', () => {
    const r = (apimtis?: 'smulku' | 'viskas') => S(n({ ...VISKAS, rusys: 'taip', apziura: { rusys: { atsakymas: 'blogai', apimtis } } }));
    expect(r('smulku').tk.sklypas!.eilutes.map((e) => e.id)).toEqual(['patikros']); expect(r('smulku').ap.beKainos.map((p) => p.id)).toEqual(['rusys']);
    expect(r('viskas').tk.sklypas!.eilutes[0]).toMatchObject({ id: 'darbas_rusys', nuo: 3000, iki: 10000 }); expect(r().tk.sklypas!.eilutes[0]).toMatchObject({ nuo: 0, iki: 10000 });
    expect(r('viskas').siulyti.pasiulymas).toMatchObject({ nuo: 88000, iki: 95000 });
  });
  it('apžiūroje tik tai, kas šiame name yra', () => {
    const id = (p: Partial<Bustas>) => punktaiBustui(n(p)).map((x) => x.id);
    expect(id({})).toEqual(expect.arrayContaining(['pamatas', 'stogas_lauke', 'rusys', 'kaminas', 'katilas', 'vanduo_s', 'nuotekos', 'ribos', 'kelias_t', 'uzbaigimas_n']));
    expect(id(VISKAS)).not.toEqual(expect.arrayContaining(['vanduo_s'])); expect(id(VISKAS)).not.toContain('nuotekos'); expect(id(VISKAS)).not.toContain('rusys');
  });
  it('klausimai ir dokumentai priklauso nuo atsakymų', () => {
    const k = klausimai(n({ nuoteku: 'septikas', vanduo: 'grezinys', dalis: '1/2', kelias: 'servitutas' })).map((x) => x.id);
    expect(k).toEqual(expect.arrayContaining(['septikas', 'vandens_t', 'dalis_t', 'kelias', 'matavimai', 'uzbaigta'])); expect(klausimai(n(VISKAS)).map((x) => x.id)).not.toContain('matavimai');
    expect(dokumentai(n({ dalis: '1/2' })).map((x) => x.id)).toEqual(expect.arrayContaining(['deklaracija', 'dalis_d', 'sklypas']));
  });
  it('apie tą patį neklausia du kartus', () => {
    const k = klausimai(n({ dalis: '1/2', kelias: 'servitutas', rusys: 'taip', apziura: { rusys: { atsakymas: 'blogai' } }, skelbimas: 'Parduodama 1/2 namo dalis, privažiavimas per servitutą' })).map((x) => x.id);
    for (const x of ['s_dalis', 's_servitutas', 'rusys_v']) expect(k).not.toContain(x); expect(new Set(k).size).toBe(k.length); expect(k).toEqual(expect.arrayContaining(['p_rusys', 'kelias', 'dalis_plotas']));
  });
  it('skelbime rastas rūsys, privažiavimas ir miestelis', () => {
    const g = (t: string) => Object.fromEntries(isnarstyti(t, 2026).radimai.map((x) => [x.laukas, x.reiksme]));
    expect(g('Parduodu nama Garliavoje, Kauno raj., yra rusys. Privaziavimas per kaimyna, servitutas. 98 000 eur')).toMatchObject({ rusys: 'taip', kelias: 'servitutas', vieta: 'Kauno r., Garliava' });
    expect(g('Namas be rūsio, per sklypą eina servitutas')).toMatchObject({ rusys: 'ne' }); expect(g('Namas be rūsio, per sklypą eina servitutas').kelias).toBeUndefined();
    expect(g('Butas, rūsyje sandėliukas').rusys).toBeUndefined();
  });
  it('tarp klausimų, kurie siaurina ruožą, yra ir namo', () => {
    const s = siaurinimai(n(), TUSCI_FINANSAI, ik, 2026).map((x) => x.id); expect(s).toEqual(expect.arrayContaining(['nuoteku', 'vandens', 'uzbaigta', 'matavimai']));
  });
});

describe('Namo kelio tikrintojo radiniai', () => {
  const viso = (b: Bustas) => S(b).tk.isKarto, blogai = (id: string, r = {}) => ({ [id]: { atsakymas: 'blogai' as const, ...r } });
  it.each([['stogas', 'stogas_lauke'], ['elektra', 'skydelis'], ['katilas', 'katilas'], ['vonia', 'plyteles'], ['vanduo', 'vanduo_s'], ['nuotekos', 'nuotekos']])('%s „sena“: radinys apžiūroje palankaus galo nemažina', (el, id) => {
    const a = n({ metai: 1975, elementai: { [el]: 'sena' } }); expect(viso({ ...a, apziura: blogai(id) }).nuo).toBeGreaterThanOrEqual(viso(a).nuo);
  });
  it('„Nežinau“ apima ir šulinį su septiku, net naujame name', () => {
    for (const p of [{ metai: 2020 }, { metai: 2025, bukle: 'naujas' as const }]) for (const x of [{ vanduo: 'sulinys', nuoteku: 'septikas' }, { vanduo: 'grezinys', nuoteku: 'valymo' }, { vanduo: 'miesto', nuoteku: 'miesto' }] as const) {
      const ne = viso(n(p)), t = viso(n({ ...p, ...x })); expect(ne.iki).toBeGreaterThanOrEqual(t.iki); expect(ne.nuo).toBeLessThanOrEqual(t.nuo);
    }
  });
  it('nėra servituto: Kaina, derybos ir apžiūra sako tą patį', () => {
    const b = n({ kelias: 'privatus', apziura: blogai('stogas_lauke', { apimtis: 'viskas' }) }); expect(reikiaSpecialisto(S(b).siulyti).map((a) => a.id)).toContain('kelias_t'); expect(S(b).riz.lygis).toBe('didele');
    expect(priesSprendziant(b, TUSCI_FINANSAI, ik, S(b), 2026).filter((x) => /servitut/i.test(x.tekstas))).toHaveLength(1);
  });
  it('užbaigimo sąmata pakeičia ruožą, o apžiūros „Blogai“ svarbiau už tai, ko nežinome', () => {
    const e = eil(n({ uzbaigta: 'ne', apziura: blogai('uzbaigimas_n', { samata: 2500 }) })); expect(e.uzbaigimas).toBeUndefined(); expect(JSON.stringify(S(n({ uzbaigta: 'ne', apziura: blogai('uzbaigimas_n', { samata: 2500 }) })).tk)).toContain('2500');
    expect(eil(n({ apziura: blogai('uzbaigimas_n') })).uzbaigimas).toEqual([900, 3000]); expect(eil(n({ uzbaigta: 'taip', apziura: blogai('uzbaigimas_n') })).uzbaigimas).toEqual([900, 3000]);
  });
  it('būklė nežinoma: vonios sąmata pakelia tik palankų galą', () => {
    const a = n({ bukle: 'nezinoma' }), c = { ...a, apziura: blogai('plyteles', { samata: 5000 }) }; expect(viso(c).iki).toBeCloseTo(viso(a).iki); expect(viso(c).nuo).toBeCloseTo(viso(a).nuo + 5000);
  });
  it('elektra šildomam namui neklausiame apie katilinės orą, o namui – apie butą ir liftą', () => {
    expect(punktaiBustui(n({ sildymas: 'elektra' })).map((p) => p.id)).not.toContain('kamino_oras');
    for (const t of ['blokinis', 'murinis', 'karkasinis', 'medinis', 'naujas'] as const) for (const p of punktaiBustui(n({ apziurosTipas: t }))) expect(`${p.klausimas} ${p.kaip} ${p.klausti}`, p.id).not.toMatch(/\bbut(as|e|o|u|ui)\b|lift/i);
  });
  it('klausimai nesikartoja, kai tas pats rasta apžiūroje', () => {
    const k = klausimai(n({ vanduo: 'sulinys', nuoteku: 'septikas', apziura: { ...blogai('nuotekos'), ...blogai('vanduo_s'), ...blogai('ribos'), ...blogai('uzbaigimas_n') } })).map((x) => x.id); for (const id of ['vandens_t', 'septikas', 'matavimai', 'uzbaigta']) expect(k).not.toContain(id);
  });
});
