import { intervalas } from '../src/skaiciai/formatas';
import { vienodiRaktai } from '../src/duomenys/saugykla';
import { perskaityti, PROGRAMA, VERSIJA } from '../src/duomenys/kopija';
import { repeticija } from '../src/skaiciai/repeticija';
import { ataskaita } from '../src/ataskaita/modelis';
import { leistina } from '../src/skaiciai/nuosprendis';
import { describe, expect, it } from 'vitest';
import type { Bustas, Finansai } from '../src/tipai';
import { naujasBustas, TUSCI_FINANSAI } from '../src/duomenys/saugykla';
import { suSavais } from '../src/skaiciai/ikainiai';
import { nuosprendis, saltiniuSakinys, naudotiIkainiai, tiesaTikJei } from '../src/skaiciai/nuosprendis';
import { kainosIstorija, kainosPokytis, siandien } from '../src/skaiciai/siandien';
import { suvestine } from '../src/skaiciai/viskas';
import { punktaiBustui } from '../src/apziura/punktai';
import { klausimai } from '../src/apziura/klausimai';
import { klausiaSavininko } from '../src/skaiciai/savininkas';
import { sukurtiKoda, skaitytiKoda, ZENKLU_VARDAI } from '../src/skaiciai/nuoroda';
import { isnarstyti } from '../src/skaiciai/skelbimas';
import { defektuAktas, poPlanas } from '../src/skaiciai/po';

const ik = suSavais({}), F: Finansai = { ...TUSCI_FINANSAI, suPaskola: false };
const viskas = (b: Bustas, blogi: Record<string, object> = {}): Bustas => ({ ...b, apziura: Object.fromEntries(punktaiBustui(b).map((p) => [p.id, { atsakymas: 'gerai', ...(blogi[p.id] ? { atsakymas: 'blogai', ...blogi[p.id] } : {}) }])) as Bustas['apziura'] });
const blokinis = naujasBustas({ kaina: 89000, plotas: 51, metai: 1978, sienos: 'blokinis', bukle: 'tvarkingas', vieta: 'Kaunas' });
const N = (b: Bustas, f = F) => nuosprendis(b, f, ik, suvestine(b, f, ik));
const panasus = (m2: number) => [m2, m2, m2];

describe('vieno sakinio nuosprendis', () => {
  it('be apžiūros nieko nežada ir pasako, ką sužinoti', () => { const v = N(blokinis); expect(v.tipas).toBe('nezinau'); expect(v.suzinoti).toHaveLength(2); expect(v.kodel).toMatch(/\d/); });
  it('radus trūkumą su kaina siūlo tą pačią sumą kaip derybos', () => {
    const b = viskas(blokinis, { langai: { samata: 4000 } }), s = suvestine(b, F, ik), v = N(b);
    if (s.siulyti.pasiulymas) { expect(v.tipas).toBe('siulyti'); expect(v.kodel).toMatch(/4\s000/); } else expect(v.tipas).toBe('nezinau');
  });
  it('pavojingas radinys stabdo, net jei yra ir kitų su kaina', () => { const p = punktaiBustui(blokinis).find((x) => x.svoris === 3)!; expect(N(viskas(blokinis, { [p.id]: {}, langai: { samata: 4000 } })).tipas).toBe('stop'); });
  it('areštas skelbime stabdo, kol pardavėjas neatsakė', () => {
    const b = viskas({ ...blokinis, skelbimas: 'Parduodamas butas Kaune, 51 kv. m, kaina 89000 €. Turtui uždėtas areštas.' }); expect(N(b).tipas).toBe('stop'); expect(N(b).kodel).toMatch(/Skelbime/);
    const q = (s_arestas: object, d = {}) => N({ ...b, klausimai: { s_arestas: { gauta: true, ...s_arestas }, ...d } } as Bustas), ntr = { d_ntr: { gauta: true } };
    for (const atsakymas of ['taip', 'nėra dar panaikinta', 'negaliu pasakyti', 'arešto nėra, bet hipoteka yra', 'viskas gerai']) expect(q({ atsakymas }, ntr), atsakymas).toMatchObject({ tipas: 'stop', kodel: expect.stringMatching(/Atsakymą turite/) });
    expect(q({ isvada: 'ne' }, ntr).tipas).toBe('stop'); expect(q({ isvada: 'taip' }).kodel).toMatch(/žodžio neužtenka/); expect(q({ isvada: 'taip' }, ntr).tipas).not.toBe('stop');
    expect(q({ isvada: 'hipoteka' }, ntr).suzinoti[0].tekstas).toMatch(/banko sutikimą/); expect(q({ isvada: 'hipoteka' }, { ...ntr, d_bankas_d: { gauta: true } }).tipas).not.toBe('stop');
  });
  it('neužbaigtas namas ir per mažas įnašas neleidžia siūlyti', () => {
    expect(N(viskas(naujasBustas({ tipas: 'namas', kaina: 90000, plotas: 120, metai: 2010, uzbaigta: 'ne' }))).tipas).toBe('stop');
    expect(N(viskas(blokinis), { ...F, suPaskola: true, pradinis: 1000 }).tipas).toBe('pinigai');
  });
  it('apie kainą palyginti su kitais kalba tik iš trijų paties žmogaus skelbimų', () => {
    const b = viskas({ ...blokinis, elementai: { langai: 'pakeista', elektra: 'pakeista', vamzdynai: 'pakeista', vonia: 'pakeista' } });
    expect(N(b).tipas).toBe('nezinau'); expect(N({ ...b, panasus: panasus(1500).slice(0, 2) }).tipas).toBe('nezinau');
    expect(N({ ...b, panasus: panasus(1500) }).tekstas).toMatch(/per brangu: 1\d %/); expect(N({ ...b, panasus: panasus(1745) }).tekstas).toMatch(/panaši/); expect(N({ ...b, panasus: panasus(2200) }).tekstas).toMatch(/mažesnė.*kodėl/);
  });
  it('niekur nesako „pirkite“ ir visada turi priežastį', () => { for (const b of [blokinis, viskas(blokinis), { ...blokinis, panasus: panasus(1500) }]) { const v = N(b); expect(`${v.tekstas} ${v.kodel}`).not.toMatch(/\bpirkit|nepirkit|rekomend/i); expect(v.kodel.length).toBeGreaterThan(20); } });
});

describe('skeptiko 12 atvejų: sakinys nepakenkia pirkėjui', () => {
  const FF: Finansai = { ...TUSCI_FINANSAI, suPaskola: true, pajamos: 5000, turiu: 200000, pradinis: 30000 }, bt = { ...blokinis, kaina: 90000, plotas: 50, metai: 1975 }, L = { langai: { apimtis: 'viskas' } }, t = (b: Bustas, f = FF) => { const v = N(b, f); return `${v.tekstas} ${v.kodel}`; };
  const nm = naujasBustas({ tipas: 'namas', kaina: 120000, plotas: 100, metai: 1985, sienos: 'murinis', sildymas: 'kietas', bukle: 'tvarkingas', uzbaigta: 'taip', kelias: 'bendras' });
  it('1. trūkumai be kainos nenutylimi', () => { const x = t(viskas(bt, { ...L, siules: {}, kampai: {}, trauka: {} })); expect(x).toMatch(/negaliu pasakyti.*kainos nežinome/); expect(x).not.toMatch(/drąsiai/); });
  it('2. per brangiam būstui nesiūlo mokėti prašomos kainos', () => { const v = N(viskas({ ...bt, kaina: 200000, panasus: [1800, 1810, 1790] }, L), { ...FF, suPaskola: false, turiu: 400000 }); expect(v.tekstas).toMatch(/per brangu: siūlykite ne daugiau kaip 8\d\s\d00/); });
  it('3. pavojingas radinys su sąmata vis tiek stabdo, o milžiniška sąmata klausia', () => { expect(N(viskas(bt, { balkonas: { samata: 1 } }), FF).tipas).toBe('stop'); expect(t(viskas(bt, { langai: { samata: 60000 } }))).toMatch(/nulio per daug/); });
  it('4. reikalingas remontas pasakomas', () => { const x = t(viskas({ ...bt, bukle: 'kapitalinis', panasus: [1800, 1800, 1800] })); expect(x).toMatch(/dar reikia remonto/); expect(x).not.toMatch(/nematau/); });
  it('5. nematytos pavojingos vietos neleidžia siūlyti', () => { const b = viskas(nm, L); for (const i of ['ribos', 'pamatas']) b.apziura[i] = { atsakymas: 'nematau' }; expect(t(b)).toMatch(/per anksti siūlyti/); });
  it('6. dalis ir kelias be servituto stabdo', () => { expect(t(viskas({ ...nm, dalis: '1/2' }, L))).toMatch(/Kainos dar nesiūlykite.*dalį/); expect(t(viskas({ ...nm, kelias: 'privatus' }, L))).toMatch(/servituto/); });
  it('8. nuoroda šeimai nuosprendžio neapverčia', () => { const b = viskas({ ...bt, skelbimas: 'Butas areštuotas antstolio.' }, L), g = skaitytiKoda(sukurtiKoda(b, FF, false))!; expect(N(b, FF).tipas).toBe('stop'); expect(N(g.b, g.f).tipas).toBe('stop'); expect(t(viskas(bt, L), { ...F, turiu: null })).toMatch(/pinigų, dar nepatikrinote/); });
  it('visi siunčiami ženklai iš savo sakinio vėl atpažįstami', () => { for (const z of ZENKLU_VARDAI) { const b = { ...bt, skelbimas: '' }, k = JSON.parse(atob(sukurtiKoda(b, F, false).replace(/-/g, '+').replace(/_/g, '/'))); k.b.zenklai = z; const g = skaitytiKoda(btoa(JSON.stringify(k)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''))!; expect(isnarstyti(g.b.skelbimas).signalai.map((x) => x.id), z).toContain(z); } });
  it('9. mažesnis banko vertinimas riboja sumą', () => expect(t(viskas({ ...bt, vertinimas: 70000 }, L))).toMatch(/ne daugiau kaip 70\s000.*Bankas būstą įvertino 70\s000/));
  it('10. bankrotas, uzufruktas stabdo, nuomininkai paminimi', () => { for (const x of ['Parduoda bankrutuojanti įmonė.', 'Uzufruktas močiutei.']) expect(N(viskas({ ...bt, skelbimas: x }, L), FF).tipas).toBe('stop'); expect(t(viskas({ ...bt, skelbimas: 'Bute gyvena nuomininkai.' }, L))).toMatch(/nuomininkai/); });
  it('11. skola ir renovacijos įmokos paminėtos', () => expect(t(viskas({ ...bt, bendrijosSkola: 6000, renovuotas: 'taip', renovImoka: 90, renovMetai: 15 }, L))).toMatch(/6\s000.*skolą.*16\s\d00/));
  it('12. nepanašūs skelbimai ir įtartinai pigu', () => { expect(t(viskas({ ...bt, panasus: [600, 1800, 4000] }))).toMatch(/per skirtingi/); expect(t(viskas({ ...bt, kaina: 30000, panasus: [1800, 1800, 1800] }, L), { ...FF, pradinis: 10000 })).toMatch(/Įtartinai pigu/); });
  describe('antras skeptikas: sakinys ir kiti ekranai sako tą patį', () => {
    const vis = (b: Bustas, f = FF) => { const s = suvestine(b, f, ik), L2 = leistina(b, f, ik, s); return { v: N(b, f), d: L2.siulyti, kol: L2.kol, rep: JSON.stringify(repeticija(b, f, L2)), pdf: JSON.stringify(ataskaita(b, f, s, ik, 'seimai', false)) }; };
    it('kai sakinys stabdo, sumos nėra nei derybose, nei repeticijoje, nei PDF', () => {
      for (const skelbimas of ['Uzufruktas močiutei.', 'Turtas areštuotas.', 'Parduodama bankrutavusios įmonės.']) { const x = vis(viskas({ ...bt, skelbimas }, L)); expect(x.v.tipas).toBe('stop'); expect(x.d.pasiulymas).toBeNull(); expect(x.rep).not.toMatch(/pasiūlymas \d/); expect(x.pdf).toContain('Kainos dar nesiūlykite'); expect(x.pdf).not.toContain('Prašoma kaina be rastų trūkumų taisymo'); }
      expect(vis(viskas(bt, L), { ...FF, pradinis: 100 }).d.pasiulymas).toBeNull(); expect(vis(viskas(bt, L)).d.pasiulymas).not.toBeNull();
    });
    it('banko vertinimas riboja ir žinutės sumą, o „0 €“ nesiūlome', () => { const x = vis(viskas({ ...bt, vertinimas: 70000 }, L)); expect(x.d.pasiulymas!.iki).toBe(70000); expect(x.d.pasiulymas!.nuo).toBeLessThanOrEqual(70000); expect(t(viskas({ ...bt, kaina: 12000, vertinimas: 3000 }, { langai: { samata: 2500 } }))).toMatch(/negaliu pasakyti/); });
    it('„išspręsta“ ir „saugu“ išlieka perkrovus ir atsarginėje kopijoje', () => { const b = { ...viskas(bt, { balkonas: { samata: 3000, saugu: true } }), klausimai: { s_arestas: { gauta: true, isvada: 'hipoteka' } } } as Bustas; expect(vienodiRaktai(b.klausimai)).toEqual({ s_arestas: { gauta: true, atsakymas: undefined, isvada: 'hipoteka' } }); const k = perskaityti(JSON.stringify({ programa: PROGRAMA, versija: VERSIJA, finansai: F, bustai: [b] })).bustai[0]; expect(k.klausimai.s_arestas.isvada).toBe('hipoteka'); expect(k.apziura.balkonas.saugu).toBe(true); });
    it('išsprendus lieka priminimas, o hipotekai – mokėjimo tvarka', () => { const q = (isvada: string, skelbimas = 'Turtas areštuotas.', id = 's_arestas') => t({ ...viskas({ ...bt, skelbimas }, L), klausimai: { [id]: { gauta: true, isvada }, d_ntr: { gauta: true }, d_bankas_d: { gauta: true } } } as Bustas); expect(q('taip')).toMatch(/Galite siūlyti.*registro išrašą/); expect(q('hipoteka')).toMatch(/hipoteka dar nenuimta.*notaro/); expect(q('taip', 'Tik grynais.', 's_tik_grynais')).toMatch(/raštu/); });
    it('kai nelieka iš ko gyventi, siūlyti neleidžia', () => { const x = (pajamos: number) => N(viskas(bt, L), { ...FF, pajamos, suPaskola: true, pradinis: 20000, terminas: 30, asmenys: 3, gyvenimas: 900 }); expect(x(1300)).toMatchObject({ tipas: 'pinigai', kol: true, tekstas: expect.stringMatching(/iš ko gyventi/) }); expect(x(6000).tipas).toBe('siulyti'); });
    it('suma sakinyje ir derybose suapvalinta vienodai', () => { const b = viskas({ ...bt, kaina: 64803, vertinimas: 55731 }, { kampai: { samata: 5653 }, rasa: { samata: 3888 } }), s = suvestine(b, FF, ik); expect(N(b, FF).tekstas).toContain(intervalas({ nuo: leistina(b, FF, ik, s).siulyti.pasiulymas!.iki, iki: leistina(b, FF, ik, s).siulyti.pasiulymas!.iki })); });
    it('senam butui statytojas defektų netaiso', () => expect(t(viskas({ ...bt, bukle: 'daline' }, L))).not.toMatch(/statytojas/));
    it('aklaviečių nėra: balkonas su išvada, namo dalis, neužbaigtas namas', () => {
      const b = viskas(bt, { ...L, balkonas: { samata: 3000 } }); expect(N(b, FF).suzinoti[0].tekstas).toMatch(/raštu patvirtino/); b.apziura.balkonas.saugu = true; expect(N(b, FF).tipas).toBe('siulyti');
      const dl = viskas({ ...nm, dalis: '1/2', skelbimas: 'Parduodama 1/2 namo dalis.' }, L); dl.klausimai = { d_dalis_d: { gauta: true } }; expect(N(dl, FF).kodel).not.toMatch(/[Dd]alis|dalį/);
      expect(N(viskas({ ...nm, uzbaigta: 'ne', remontoSamata: 30000 }), FF)).toMatchObject({ kodel: expect.stringMatching(/sąmatą turite/), suzinoti: [{ id: 'duomenys' }] });
    });
    it('šeima per nuorodą mato tą patį sakinį', () => { const b = { ...viskas({ ...bt, skelbimas: 'Uzufruktas močiutei.' }, L), klausimai: { s_uzufruktas: { gauta: true, atsakymas: 'slapta', isvada: 'taip' }, d_ntr: { gauta: true } } } as Bustas, kodas = sukurtiKoda(b, FF, false), g = skaitytiKoda(kodas)!; expect(N(b, FF).tipas).toBe('siulyti'); expect(N(g.b, g.f).tekstas).toBe(N(b, FF).tekstas); expect(JSON.stringify(g)).not.toContain('slapta'); });
    it('kaimynystė ir garažo dalis nėra pavojus', () => { const z = (x: string) => isnarstyti(x).signalai.filter((q) => q.svoris === 3).map((q) => q.id); expect(z('Tai ne varžytynės.')).toEqual([]); expect(z('Šalia administracinės patalpos ir loftų kvartalas.')).toEqual([]); expect(z('Butas be paskolos bendrijoje.')).toEqual([]); expect(z('Kartu 1/2 dalis garažo.')).toEqual([]); expect(z('Butas be areštų, hipotekos.')).toEqual([]); for (const x of ['Butas be remonto, areštuotas.', 'Nėra balkono, įkeistas bankui.', 'Neturi skolų, bet įkeistas bankui.', 'Nėra lifto\nAreštas turtui']) expect(z(x), x).toEqual(['arestas']); expect(z('Netoli centro parduodamas loftas.')).toEqual(['patalpos']); expect(z('Parduodama 1/2 dalis su garažu.')).toEqual(['dalis']); expect(z('Parduodamas be paskolos už 90000 eur.')).toEqual(['tik_grynais']); expect(z('Loftas Naujamiestyje.')).toEqual(['patalpos']); expect(z('Turtas areštuotas, parduodama 1/2 dalis namo.').sort()).toEqual(['arestas', 'dalis']); });
  });
  it('net kai viskas patikrinta, žodžio „drąsiai“ nėra', () => expect(t(viskas({ ...bt, elementai: { elektra: 'pakeista', vamzdynai: 'pakeista', vonia: 'pakeista' }, bukle: 'naujas', panasus: [1800, 1800, 1800] }, L))).toMatch(/^Galite siūlyti 8\d/));
  it('naujo buto defektus taiso statytojas: jokių išlaidų, tik aktas', () => {
    const nb = naujasBustas({ kaina: 145000, plotas: 48, metai: 2026, bukle: 'daline', vieta: 'Vilnius', sildymas: 'centrinis' }), a = viskas(nb), c = viskas(nb, { langai: {}, skydelis: {} });
    expect(suvestine(c, FF, ik).tk.remontas).toMatchObject({ iki: suvestine(a, FF, ik).tk.remontas.iki }); expect(t(c)).toMatch(/akto dar nepasirašykite.*statytojas/); expect(defektuAktas(c)).toMatch(/1\. .*\n.*ištaisys iki/); expect(klausimai(nb).map((x) => x.id)).not.toContain('gyventojai');
  });
});

describe('penki klaidingo saugumo atvejai matomi prieš siūlant', () => {
  const T = (b: Bustas) => tiesaTikJei(b, suvestine(b, F, ik), ik).map((x) => `${x.tekstas}: ${x.kiek}`).join(' | ');
  it('rajono namas: nuotekos pirmos sąraše', () => expect(T(naujasBustas({ tipas: 'namas', kaina: 60000, plotas: 90, metai: 1972, bukle: 'tvarkingas' }))).toMatch(/jau yra: nuotekos/));
  it('1960 m. blokinis: namo stovai, laiptinė ir renovacijos įmoka', () => expect(T(naujasBustas({ kaina: 60000, plotas: 45, metai: 1960, sienos: 'blokinis', bukle: 'tvarkingas' }))).toMatch(/laiptinės.*renovacijos įmoka/));
  it('nežinoma būklė: smulkūs darbai tik spėjimas', () => expect(T(naujasBustas({ kaina: 60000, plotas: 45, metai: 1985 }))).toMatch(/smulkių darbų: iki/));
  it('naujas butas: parkavimas į sumą neįtrauktas', () => expect(T(naujasBustas({ kaina: 145000, plotas: 48, metai: 2026, bukle: 'daline', vieta: 'Vilnius' }))).toMatch(/parkavimo vieta.*9\s000–40\s000.*neįtraukta/));
  it('nematytos konstrukcijos: kainos nežinome', () => expect(T(naujasBustas({ kaina: 60000, plotas: 45, metai: 1970, sienos: 'blokinis', bukle: 'tvarkingas' }))).toMatch(/sveika: .*kainos nežinome/));
});

describe('kelių dienų žmogus', () => {
  const D = 864e5, t = Date.UTC(2026, 11, 28);
  it('kainos istoriją įsimena vieną kartą, o tikslinimo per 10 minučių nelaiko pokyčiu', () => {
    const s = { ...blokinis, sukurta: t - 5 * D }, n = { ...s, kaina: 8 }, p = { ...n, ...kainosIstorija(s, n, t) }; expect(p.buvusiKaina).toEqual({ kaina: 89000, data: t });
    const n2 = { ...p, kaina: 85000 }, p2 = { ...n2, ...kainosIstorija(p, n2, t + 5000) }; expect(p2.buvusiKaina).toEqual({ kaina: 89000, data: t }); expect(kainosPokytis(p2, t)!.tekstas).toMatch(/nukrito 4.000/);
    const n3 = { ...p2, kaina: 89000 }; expect(kainosIstorija(p2, n3, t + 9000).buvusiKaina).toBeNull(); expect(kainosIstorija({ ...s, sukurta: t - 1000 }, n2, t)).toEqual({});
  });
  it('šeši butai: ne daugiau trijų darbų, nukritusi kaina pirma', () => {
    const b = [1, 2, 3, 4, 5].map((i) => ({ ...blokinis, id: `x${i}`, pakeista: t - i * D })), k = { ...blokinis, id: 'k', kaina: 85000, pakeista: t, buvusiKaina: { kaina: 89000, data: t - D } };
    const d = siandien([...b, k], F, ik, t); expect(d).toHaveLength(3); expect(d[0].id).toBe('k'); expect(siandien([{ ...b[0], pakeista: t - 9 * D }], F, ik, t)[0].tekstas).toMatch(/Nežiūrėjote 9/);
  });
});

describe('naujos statybos butas', () => {
  const n = naujasBustas({ kaina: 145000, plotas: 48, metai: 2026, bukle: 'daline', vieta: 'Vilnius', sildymas: 'centrinis' }), v = (b: Bustas) => suvestine(b, F, ik).tk;
  it('parkavimas ir sandėliukas eina į pirkimo išlaidas, virtuvė į remontą', () => {
    const p = { ...n, priedai: { parkavimas: { kas: 'reikia', suma: 15000 }, sandeliukas: { kas: 'reikia', suma: 4000 }, virtuve: { kas: 'reikia', suma: 6000 } } } as Bustas;
    expect(v(p).pirkimas.nuo - v(n).pirkimas.nuo).toBeCloseTo(19000); expect(v(p).remontas.nuo - v(n).remontas.nuo).toBeCloseTo(6000); expect(v(p).remontas.iki - v(n).remontas.iki).toBeCloseTo(-4000);
    const senas = { ...n, metai: 1980, bukle: 'tvarkingas' } as Bustas; expect(v({ ...senas, priedai: p.priedai }).pirkimas.nuo - v(senas).pirkimas.nuo).toBeCloseTo(19000); expect(v({ ...senas, vieta: 'Vilnius', priedai: { parkavimas: { kas: 'reikia', suma: null } } }).pirkimas.iki).toBeCloseTo(v({ ...senas, vieta: 'Vilnius' }).pirkimas.iki);
  });
  it('klausia apie garantiją, užbaigtumą ir administratorių, o po pirkimo primena defektus', () => {
    const k = klausimai(n).map((x) => x.id); expect(k).toEqual(expect.arrayContaining(['ieina', 'uzbaigtas', 'garantija', 'uztikrinimas', 'administratorius'])); expect(new Set(k).size).toBe(k.length);
    const u = poPlanas(n, F, ik, '2027-01-10').etapai.flatMap((e) => e.uzduotys); expect(u.find((x) => x.id === 'garantija')!.kaip).toMatch(/5 metus.*10.*20.*perdavė statytojui/); expect(u.some((x) => x.id === 'defektai')).toBe(true);
    expect(poPlanas(blokinis, F, ik, '2027-01-10').etapai.flatMap((e) => e.uzduotys).some((x) => x.id === 'garantija')).toBe(false);
  });
});
it('„ar jau keista“ klausia tik apie tai, kam atėjo laikas', () => {
  expect(klausiaSavininko({ ...blokinis, metai: 2026 }, 2026)).toEqual([]); expect(klausiaSavininko({ ...blokinis, metai: 1975 }, 2026)).toEqual(['langai', 'elektra', 'vamzdynai', 'vonia']);
  const v = klausiaSavininko({ ...blokinis, metai: 2000 }, 2026); expect(v).toContain('vonia'); expect(v).not.toContain('vamzdynai'); expect(klausiaSavininko({ ...blokinis, metai: null }, 2026)).toHaveLength(4);
});
it('šaltinių eilutė suskaičiuoja visus panaudotus įkainius', () => { const x = saltiniuSakinys(naudotiIkainiai(suvestine(blokinis, F, ik)), ik), sk = x.tekstas.match(/\d+/g)!.map(Number); expect(sk.slice(1).reduce((a, c) => a + c, 0)).toBe(sk[0]); expect(x.data).toMatch(/^2026-/); });
