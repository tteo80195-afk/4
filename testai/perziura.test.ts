import { describe, expect, it } from 'vitest';
import { ataskaita } from '../src/ataskaita/modelis';
import { perskaityti } from '../src/duomenys/kopija';
import { TUSCI_FINANSAI, naujasBustas } from '../src/duomenys/saugykla';
import { suSavais } from '../src/skaiciai/ikainiai';
import { nuomosPalyginimas } from '../src/skaiciai/nuoma';
import { skaitytiZinute } from '../src/skaiciai/kitam';
import { isnarstyti } from '../src/skaiciai/skelbimas';
import { suvestine } from '../src/skaiciai/viskas';

const r = (t: string) => { const x = isnarstyti(t, 2026); return { ...Object.fromEntries(x.radimai.map((y) => [y.laukas, y.reiksme])), k: x.abejones.map((y) => y.laukas) } as Record<string, unknown> & { k: string[] }; };
const N = 'Parduodamas namas 90 m², 80 000 €, 1980 m. ';

describe('neigimas skelbime nevirsta atliktu darbu', () => {
  it.each(['Stogas nėra keistas', 'Langai nėra pakeisti', 'Langai ne nauji', 'Elektros instaliacija nebuvo keista', 'Katilas ne naujas', 'Vamzdžiai niekada keisti', 'Langai bus pakeisti renovacijos metu', 'Planuojamas naujas stogas', 'Ne visi langai keisti, vienas langas senas', 'Nauji langai tik virtuvėje'])('%s', (t) => expect(r(N + t).elementai).toBeUndefined());
  it.each([['Stogas naujas', 'stogas'], ['Pakeisti langai', 'langai'], ['Nauja elektros instaliacija', 'elektra']])('%s lieka pakeista', (t, el) => expect(r(N + t).elementai).toEqual({ [el]: 'pakeista' }));
  it('vanduo, šildymas, matavimai, kelias', () => {
    expect(r(N + 'Gręžinio nėra').vanduo).toBeUndefined(); expect(r(N + 'Gręžinys, nuotekų nėra').vanduo).toBe('grezinys');
    expect(r(N + 'Dujinio šildymo nėra, dujos gatvėje').sildymas).toBeUndefined();
    for (const t of ['Kadastriniai matavimai neatlikti', 'Nėra kadastrinių matavimų', 'Kadastriniai matavimai bus atlikti']) expect(r(N + t).matavimai, t).toBeUndefined();
    expect(r(N + 'Atlikti kadastriniai matavimai').matavimai).toBe('kadastriniai');
    expect(r(N + 'Rūsio, garažo nėra').rusys).toBe('ne');
    for (const t of ['Servituto privažiavimui nėra', 'Privažiavimas per kaimyno sklypą, servitutas neįregistruotas']) { const x = r(N + t); expect(x.kelias, t).toBeUndefined(); expect(x.k, t).toContain('kelias'); }
    expect(r(N + 'Bendro kelio nėra').kelias).toBeUndefined();
  });
});
it('ilgi tarpai ir ženklų eilės programos nesustabdo', () => {
  const p = performance.now();
  for (const t of [`Vandentiekis${' '.repeat(6000)}Šildymas`, `Butas aukštas${' '.repeat(6000)}5`, `Statyba${'\n \n'.repeat(3000)}1980`, 'sild'.repeat(4000), `Plotas${'\t'.repeat(6000)}50`]) isnarstyti(`Parduodamas butas. ${t}`, 2026);
  expect(performance.now() - p).toBeLessThan(1500);
});
it('servituto nėra pagal duomenis, o apžiūra neatlikta: ataskaita veikia', () => {
  const b = naujasBustas({ tipas: 'namas', kaina: 80000, plotas: 90, kelias: 'privatus' }), ik = suSavais({}), s = suvestine(b, TUSCI_FINANSAI, ik);
  for (const kam of ['seimai', 'meistrui'] as const) expect(JSON.stringify(ataskaita(b, TUSCI_FINANSAI, s, ik, kam, false))).toContain('radinys');
});
describe('kito žmogaus atsakymas', () => {
  const g = (t: string) => { const x = skaitytiZinute(t, 19); return [x.atsake.map((y) => `${y.nr}${y.atsakymas[0]}`).join(' '), x.neaisku]; };
  it('sąrašas prieš žodį ir po jo', () => { expect(g('1, 2, 3 gerai')).toEqual(['1g 2g 3g', []]); expect(g('1,2,3 gerai, 4 blogai')).toEqual(['1g 2g 3g 4b', []]); expect(g('Gerai: 1,2,3. Blogai: 4')).toEqual(['1g 2g 3g 4b', []]); expect(g('gerai 1-5, blogai 6 ir 7')).toEqual(['1g 2g 3g 4g 5g 6b 7b', []]); });
  it('nė vienas paminėtas numeris nedingsta tyliai', () => expect(g('1 gerai 2 negerai 3 nelabai')).toEqual(['1g 2b', [3]]));
});
describe('kopijos failas', () => {
  const f = (b: object, kita: object = {}) => perskaityti(JSON.stringify({ programa: 'ar-verta-pirkti', versija: 1, bustai: [{ id: 'a', ...b }], ...kita }));
  it('trupmena metuose ir neįmanomos palūkanos', () => { const x = f({}, { finansai: { metai: 2.5, asmenys: 1.4, marza: 90000, euribor: 5000 } }).finansai!; expect([x.metai, x.asmenys, x.marza, x.euribor]).toEqual([3, 1, null, null]); });
  it('kito būsto nuotrauka nepriskiriama', () => { const x = f({ apziura: { langai: { atsakymas: 'blogai', nuotraukos: ['n1', 'n2', 'n2'] } } }, { nuotraukos: [{ id: 'n1', bustas: 'kitas', duomenys: 'AAAA' }, { id: 'n2', bustas: 'a', duomenys: 'AAAA' }] }); expect(x.bustai[0].apziura.langai.nuotraukos).toEqual(['n2']); });
  it('neegzistuojanti data ir pasikartoję radiniai', () => { const x = f({ po: { data: '2026-02-31' }, uzsakymas: { data: '2026-02-31', savi: [{ id: 'sav_1', pav: 'A' }, { id: 'sav_1', pav: 'B' }] } }).bustai[0]; expect(x.po!.data).toBeNull(); expect(x.uzsakymas!.savi).toHaveLength(1); expect(f({ uzsakymas: [1] }).bustai[0].uzsakymas).toBeFalsy(); });
});

describe('antra peržiūra: neigimas galioja tik savo eilutėje ir sakinyje', () => {
  const B = 'Butas Kaune, 50 m2, kaina 60000 €\n', M = 'Namas Kaune, 120 m2, sklypas 6 a, kaina 160000 €\n';
  it.each([
    [B + 'Centrinis šildymas. Bus palikti baldai.', 'sildymas', 'centrinis'], [B + 'Balkono nėra\nCentrinis šildymas', 'sildymas', 'centrinis'], [B + 'Šildymas: dujinis\nReikia kapitalinio remonto', 'sildymas', 'dujos'],
    [B + 'Pakeisti langai\nBus palikti baldai', 'langai', 'pakeista'], [M + 'Vanduo: gręžinys\nNumatyta vieta garažui', 'vanduo', 'grezinys'], [M + 'Nuotekos: valymo įrenginiai\nReikia vidaus apdailos', 'nuoteku', 'valymo'],
    [M + 'Atlikti kadastriniai matavimai\nBus palikti baldai', 'matavimai', 'kadastriniai'], [M + 'Bendras kelias\nBus asfaltuojamas', 'kelias', 'bendras'],
  ])('%s', (t, k, v) => expect(k === 'langai' ? (r(t).elementai as Record<string, string>).langai : r(t)[k]).toBe(v));
  it.each([B + 'Lifto nėra\nCentrinis šildymas\nŠildomos grindys elektra', B + 'Centrinis šildymas\nReikia remonto\nVonioje elektrinis šildymas'])('šildymas nevirsta elektra: %s', (t) => expect(r(t).sildymas).not.toBe('elektra'));
  it('antstolių areštų nėra: 10 % nerodome', () => expect(isnarstyti('Aukcionas. Butas Kaune, 50 m2, pradinė kaina 80 000 €. Antstolių areštų nėra.', 2026).signalai.find((x) => x.id === 'aukcionas')?.tekstas).not.toMatch(/10 %/));
  it('lentelė be tarpų', () => expect(r('Parduodamas butas;Kaina:75000€;Plotas:52,3m²;Kambariai:2;Metai:1978;Šildymas:centrinis;Miestas:Kaunas')).toMatchObject({ kaina: 75000, plotas: 52.3, sildymas: 'centrinis' }));
});
describe('kito žmogaus žinutė: žodis prieš sąrašą su pastaba', () => {
  const z = (t: string) => { const x = skaitytiZinute(t, 11); return x.atsake.map((a) => `${a.nr}${a.atsakymas[0]}${a.pastaba ? `(${a.pastaba})` : ''}`).join(' ') + (x.neaisku.length ? ` ? ${x.neaisku.join(' ')}` : ''); };
  it.each([['Gerai: 1, 2, 3. Blogai: 4 dėmė kampe', '1g 2g 3g 4b(dėmė kampe)'], ['Gerai: 1, 2, 3\nBlogai: 4 dėmė kampe', '1g 2g 3g 4b(dėmė kampe)'], ['Viskas gerai 1, 2, 3, 4. Blogai: 5 dėmė', '1g 2g 3g 4g 5b(dėmė)'], ['Nemačiau: 1, 2. Blogai: 3 supelijęs kampas', '1n 2n 3b(supelijęs kampas)']])('%s', (t, v) => expect(z(t)).toBe(v));
});
describe('sąmatos ir skola', () => {
  const B = (p: object) => naujasBustas({ kaina: 60000, plotas: 50, metai: 1978, ...p }), s = (b: ReturnType<typeof naujasBustas>) => suvestine(b, TUSCI_FINANSAI, suSavais({}));
  it('relės ir skydelio sąmatos: kaina ir derybos sutampa', () => {
    const x = s(B({ bukle: 'tvarkingas', elementai: { langai: 'pakeista', vamzdynai: 'pakeista', vonia: 'pakeista' }, apziura: { skydelis: { atsakymas: 'blogai', apimtis: 'viskas', samata: 3000 }, nuotekio_rele: { atsakymas: 'blogai', samata: 90 } } }));
    expect(x.tk.remontas.eilutes.filter((e) => e.id.startsWith('samata')).reduce((a, e) => a + e.iki, 0)).toBe(x.siulyti.suma.iki);
  });
  it('sąmata bendrame remonte: antrą kartą jos neprašome', () => {
    const b = B({ bukle: 'kapitalinis', apziura: { skydelis: { atsakymas: 'blogai', apimtis: 'viskas', samata: 3000 } } }); expect(s(b).siulyti.argumentai[0].kodelBe).toContain('Jau įskaičiuota');
  });
  it('namui buto bendrijos skola neskaičiuojama', () => { const n = (skola: number | null) => nuomosPalyginimas(B({ tipas: 'namas', bendrijosSkola: skola }), TUSCI_FINANSAI, suSavais({}), s(B({ tipas: 'namas', bendrijosSkola: skola })).tk, 10).prielaidos.vidutinis.pradzia; expect(n(9000)).toBe(n(null)); });
});
