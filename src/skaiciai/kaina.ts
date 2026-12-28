import type { Bustas, Eilute, Elementas, ElementoBusena, Grupe, Ikainiai, Intervalas, Priedas } from '../tipai';
import { punktaiBustui } from '../apziura/punktai';
import { miestas } from './ikainiai';
import { euraiTiksliai, intervalas, intervalasTiksliai, tikslus } from './formatas';

export type Metai = 10 | 20;

export const suma = (x: Intervalas[]): Intervalas => ({
  nuo: x.reduce((a, b) => a + b.nuo, 0),
  iki: x.reduce((a, b) => a + b.iki, 0),
});
const grupe = (id: string, pav: string, eilutes: Eilute[]): Grupe => ({ id, pav, eilutes, ...suma(eilutes) });
const riboti = (x: number, min: number, maks: number) => Math.min(maks, Math.max(min, x));

/** Suma per n metų, kai pirmų metų suma a kasmet auga g (0,03 = 3 %). */
export const augantiSuma = (a: number, g: number, n: number) => (g === 0 ? a * n : (a * ((1 + g) ** n - 1)) / g);

/** Mėnesio įmoka anuiteto būdu. */
export function anuitetas(suma: number, metinesProc: number, menesiu: number): number {
  if (suma <= 0 || menesiu <= 0) return 0;
  const r = metinesProc / 100 / 12;
  return r === 0 ? suma / menesiu : (suma * r) / (1 - (1 + r) ** -menesiu);
}

/** Ko trūksta, kad būtų galima skaičiuoti. */
export function truksta(b: Bustas): string[] {
  const t: string[] = [];
  if (!b.kaina) t.push('kaina');
  if (!b.plotas) t.push('plotas');
  return t;
}

// ---------- 1. Pirkimo išlaidos ----------

/** Procentas nuo sumos, įspraustas tarp mažiausio ir didžiausio atlyginimo; kiekvienas intervalo galas atskirai. */
const procentas = (sumaEur: number, pr: Intervalas, min: Intervalas, maks: Intervalas): Intervalas => ({
  nuo: riboti((sumaEur * pr.nuo) / 100, min.nuo, maks.nuo),
  iki: riboti((sumaEur * pr.iki) / 100, min.iki, maks.iki),
});

/** `jauna`: jauna šeima įkeičia pirmą būstą, tada iki 120 000 € vertės notarui už hipoteką nemoka. */
export const PRIEDAI: [Priedas, string][] = [['virtuve', 'Virtuvės baldai ir technika'], ['parkavimas', 'Parkavimo vieta'], ['sandeliukas', 'Sandėliukas']];
/** Butas ką tik pastatytame name: apdaila dalinė arba namui ne daugiau kaip dveji metai. */
export const naujasButas = (b: Bustas, siemet = new Date().getFullYear()) => b.tipas === 'butas' && ((b.bukle === 'daline' && (!b.metai || b.metai >= siemet - 5)) || (b.metai ? b.metai >= siemet - 2 : /\bnauj(?:as but|os statyb|ame nam)|baigtumas|statytoj/i.test(b.skelbimas)));
/** Ko naujo buto kainoje dažnai nėra. Tik virtuvė po dalinės apdailos skaičiuojama nepaklausus: jos ten tikrai nėra. */
export function priedai(b: Bustas, ik: Ikainiai, siemet?: number): Eilute[] {
  if (b.tipas !== 'butas') return [];
  const naujas = naujasButas(b, siemet); // skelbime atskirai parduodama vieta kainuoja ir senesniame name
  return PRIEDAI.flatMap(([id, pav]): Eilute[] => {
    const p = b.priedai[id], nezino = naujas && !p && id === 'virtuve' && b.bukle === 'daline', i = id === 'virtuve' ? ik.virtuve : id === 'parkavimas' && miestas(b.vieta) === 'Vilnius' ? ik.parkavimas_vilnius : null;
    if (p?.kas === 'reikia' && p.suma) return [{ id, pav, vnt: '€', nuo: p.suma, iki: p.suma, formule: 'jūsų įrašyta suma', zingsniai: [], ikainiai: [] }];
    if (!naujas || !i || !(p?.kas === 'reikia' || nezino)) return [];
    return [{ id, pav, vnt: '€', nuo: nezino ? 0 : i.nuo, iki: i.iki, formule: 'viena suma pagal įkainį', ikainiai: [i.id ?? (id === 'virtuve' ? 'virtuve' : 'parkavimas_vilnius')],
      zingsniai: nezino ? [{ pav: 'Ar įeina į kainą', reiksme: 'nežinoma: palankiu atveju jau yra' }] : [], pastaba: id === 'virtuve' ? 'Apie 4 metrų virtuvė pagal užsakymą. Tikslią sumą įrašykite duomenyse.' : 'Kaina labai priklauso nuo rajono. Statytojo pasakytą sumą įrašykite duomenyse.' }];
  });
}
/** Žadate pirkti, bet kainos nežinome: būtina pasakyti, kad sumoje jos nėra. */
export const priedaiBeKainos = (b: Bustas, ik: Ikainiai) => (b.tipas === 'butas' ? PRIEDAI.filter(([id]) => b.priedai[id]?.kas === 'reikia' && !priedai(b, ik).some((e) => e.id === id)).map(([, p]) => p) : []);

export function pirkimoIslaidos(b: Bustas, ik: Ikainiai, paskola: number, jauna = false): Grupe {
  const K = b.kaina ?? 0, V = b.vertinimas ?? K;
  const e: Eilute[] = [];
  const dalis = b.notaras === 'per_puse' ? 0.5 : 1;
  const visas = procentas(K, ik.notaras_pirkimas, ik.notaras_pirkimas_min, ik.notaras_pirkimas_maks);
  e.push({
    id: 'notaras', pav: 'Notaras: pirkimo sutartis', vnt: '€', nuo: visas.nuo * dalis, iki: visas.iki * dalis,
    formule: `būsto kaina × notaro procentas, ne mažiau ir ne daugiau nei nustatytos ribos${dalis === 1 ? '' : ', padalyta per pusę'}`,
    zingsniai: [
      { pav: 'Būsto kaina', reiksme: euraiTiksliai(K) },
      { pav: 'Visas atlyginimas', reiksme: intervalas(visas) },
      { pav: 'Jūsų dalis', reiksme: dalis === 1 ? 'visa suma' : 'pusė' },
    ],
    ikainiai: ['notaras_pirkimas', 'notaras_pirkimas_min', 'notaras_pirkimas_maks'],
    pastaba: 'Mažesnis skaičius be PVM, didesnis su 21 % PVM. Kas moka notarui, sutaria šalys: tai galima pakeisti duomenyse.',
  });
  const viena = (id: string, pav: string, ikId: string, pastaba?: string) =>
    e.push({ id, pav, vnt: '€', nuo: ik[ikId].nuo, iki: ik[ikId].iki, formule: 'viena suma pagal įkainį', zingsniai: [], ikainiai: [ikId], pastaba });
  const ob = b.objektai ?? (b.tipas === 'namas' ? 2 : 1), rc = ik.rc_nuosavybe, pr = ik.notaras_prasymas;
  e.push({
    id: 'registras', pav: 'Nuosavybės įregistravimas', vnt: '€', nuo: rc.nuo * ob + pr.nuo, iki: rc.iki * ob + pr.iki,
    formule: 'Registrų centro mokestis × objektų skaičius + notaro prašymas registrui',
    zingsniai: [{ pav: 'Objektų', reiksme: `${ob}${b.objektai ? '' : b.tipas === 'namas' ? ' (namas ir sklypas)' : ' (tik butas)'}` }],
    ikainiai: ['rc_nuosavybe', 'notaras_prasymas'],
    pastaba: 'Atskiras objektas yra butas, sandėliukas, garažas, namas, sklypas. Mokestis nuo kainos nepriklauso.',
  });
  if (paskola > 0) {
    const maksId = V <= 220000 ? 'notaras_hipoteka_maks' : 'notaras_hipoteka_maks_brangus', hr = ik.rc_hipoteka;
    const nemoka = jauna && V <= 120000;
    const h = nemoka ? { nuo: 0, iki: 0 } : procentas(V, ik.notaras_hipoteka, ik.notaras_hipoteka_min, ik[maksId]);
    e.push({
      id: 'hipoteka', pav: 'Hipoteka: notaras ir registras', vnt: '€', nuo: h.nuo + hr.nuo, iki: h.iki + hr.iki,
      formule: 'įkeičiamo būsto vertė × procentas (nustatytose ribose) + hipotekos įregistravimas',
      zingsniai: [{ pav: 'Būsto vertė', reiksme: euraiTiksliai(V) }, { pav: 'Notarui', reiksme: nemoka ? '0 €, nes jauna šeima perka pirmą būstą' : intervalas(h) }],
      ikainiai: ['notaras_hipoteka', 'notaras_hipoteka_min', maksId, 'rc_hipoteka'],
      pastaba: 'Skaičiuojama nuo būsto vertės, ne nuo paskolos. Jauna šeima, įkeičianti pirmą būstą iki 120 000 €, notarui už hipoteką nemoka: pažymėkite tai prie savo pinigų.',
    });
    const bp = ik.banko_mokestis, bmin = ik.banko_mokestis_min;
    e.push({
      id: 'bankas', pav: 'Bankas: sutarties mokestis', vnt: '€',
      nuo: Math.max((paskola * bp.nuo) / 100, bmin.nuo), iki: Math.max((paskola * bp.iki) / 100, bmin.iki),
      formule: 'paskolos suma × banko procentas, bet ne mažiau už mažiausią mokestį',
      zingsniai: [{ pav: 'Paskolos suma', reiksme: euraiTiksliai(paskola) }],
      ikainiai: ['banko_mokestis', 'banko_mokestis_min'], pastaba: 'Dėl šio mokesčio su banku verta derėtis: per akcijas jo kartais netaiko.',
    });
    viena('vertinimas', 'Turto vertinimas bankui', b.tipas === 'namas' ? 'vertinimas_namas' : 'vertinimas_butas');
  }
  e.push(...priedai(b, ik).filter((x) => x.id !== 'virtuve'));
  return grupe('pirkimas', 'Pirkimo išlaidos', e);
}

// ---------- 2. Remontas ----------

const ELEMENTU_PAV: Record<Elementas, string> = {
  langai: 'Langai', elektra: 'Elektros instaliacija', vamzdynai: 'Vandens ir nuotekų vamzdžiai', vonia: 'Vonios kambarys',
  stogas: 'Stogas', katilas: 'Šildymo įrenginys', fasadas: 'Sienų šiltinimas', nuotekos: 'Nuotekų valymo įrenginys', vanduo: 'Vandens gręžinys',
};
const trukmesId = (el: Elementas) => (el === 'vanduo' ? 'trukme_nuotekos' : `trukme_${el}`);
/** Rodomi prie „Namas ir sklypas“, ne prie remonto. */
const SKLYPO: Elementas[] = ['vanduo', 'nuotekos'];
export const elementoPav = (e: Elementas) => ELEMENTU_PAV[e];

export const elementaiPagalTipa = (t: Bustas['tipas']): Elementas[] =>
  t === 'butas' ? ['langai', 'elektra', 'vamzdynai', 'vonia'] : ['langai', 'elektra', 'vamzdynai', 'vonia', 'stogas', 'katilas', 'fasadas', 'vanduo', 'nuotekos'];

/** Kas jau įeina į bendrą remonto kainą už m², kad nebūtų skaičiuojama du kartus. */
export const APIMA: Partial<Record<Bustas['bukle'], Elementas[]>> = {
  kapitalinis: ['elektra', 'vamzdynai', 'vonia'],
  daline: ['elektra', 'vamzdynai', 'vonia'],
  vidutinis: ['vonia'],
};

/** Būsena: ką parodė apžiūra, svarbiau už tai, ko nežinome iš skelbimo. */
export function elementoBusena(b: Bustas, el: Elementas, radiniai: Partial<Record<Elementas, ElementoBusena>>): ElementoBusena {
  const r = radiniai[el];
  if (r) return r;
  const f = b.elementai[el] ?? 'nezinoma';
  return f;
}

/** Vieno elemento keitimo kaina visam būstui. */
function elementoKaina(el: Elementas, b: Bustas, ik: Ikainiai): { v: Intervalas; formule: string; z: Eilute['zingsniai']; ids: string[]; pastaba?: string } {
  const P = b.plotas ?? 0, plotoZ = { pav: 'Plotas', reiksme: `${tikslus(P)} m²` };
  const x = (id: string) => ik[id];
  switch (el) {
    case 'langai': {
      const d = x('langu_plotas'), k = x('langai');
      return {
        v: { nuo: ((P * d.nuo) / 100) * k.nuo, iki: ((P * d.iki) / 100) * k.iki }, formule: 'plotas × langų dalis × lango m² kaina',
        z: [plotoZ, { pav: 'Langų plotas', reiksme: intervalasTiksliai({ nuo: (P * d.nuo) / 100, iki: (P * d.iki) / 100 }, 'm²', 1) }], ids: ['langu_plotas', 'langai'],
      };
    }
    case 'elektra': return { v: { nuo: P * x('elektra_m2').nuo, iki: P * x('elektra_m2').iki }, formule: 'plotas × kaina už m²', z: [plotoZ], ids: ['elektra_m2'] };
    case 'vamzdynai': return { v: x('vamzdynai'), formule: 'viena suma būstui', z: [], ids: ['vamzdynai'] };
    case 'vonia': return { v: x('vonia'), formule: 'viena suma vienam vonios kambariui', z: [], ids: ['vonia'] };
    case 'nuotekos': return { v: x('nuoteku_irenginys'), formule: 'naujas įrenginys 4–6 žmonėms su montavimu', z: [{ pav: 'Nuotekos dabar', reiksme: b.nuoteku === 'septikas' ? 'septikas' : b.nuoteku === 'duobe' ? 'duobė' : b.nuoteku === 'valymo' ? 'valymo įrenginys' : 'nežinoma' }], ids: ['nuoteku_irenginys'], pastaba: b.nuoteku === 'septikas' ? 'Naujos duobės, iš kurių nuotekos teka į žemę, nebeleidžiamos. Palankiu atveju septikas tvarkingas ir turite išvežimo sutartį.' : 'Jei nuotekos miesto, pažymėkite duomenyse: suma dings.' };
    case 'vanduo': return { v: x('grezinys'), formule: 'naujas gręžinys su įranga', z: [{ pav: 'Vanduo dabar', reiksme: b.vanduo === 'sulinys' ? 'šulinys' : b.vanduo === 'grezinys' ? 'gręžinys' : 'nežinoma' }], ids: ['grezinys'], pastaba: b.vanduo === 'sulinys' ? 'Palankiu atveju šulinio vanduo švarus ir jo užtenka. Ištirkite prieš pirkdami.' : 'Jei vanduo miesto, pažymėkite duomenyse: suma dings.' };
    case 'stogas': {
      const a = Math.max(1, b.aukstu ?? 1), kf = x('stogo_koef'), k = x('stogas_m2');
      const s = { nuo: (P / a) * kf.nuo, iki: (P / a) * kf.iki };
      return {
        v: { nuo: s.nuo * k.nuo, iki: s.iki * k.iki }, formule: 'plotas ÷ aukštų skaičius × stogo koeficientas × kaina už m²',
        z: [plotoZ, { pav: 'Aukštų', reiksme: b.aukstu ? String(a) : '1 (nenurodyta)' }, { pav: 'Stogo plotas', reiksme: intervalasTiksliai(s, 'm²', 0) }], ids: ['stogo_koef', 'stogas_m2'], pastaba: 'Be gegnių ir šiltinimo. Šiferyje gali būti asbesto: jį šalina tik licencijuoti vežėjai.',
      };
    }
    case 'fasadas': {
      const kf = x('fasado_koef'), k = { nuo: x('fasadas_eps').nuo, iki: x('fasadas_ventiliuojamas').iki };
      const s = { nuo: P * kf.nuo, iki: P * kf.iki };
      return {
        v: { nuo: s.nuo * k.nuo, iki: s.iki * k.iki }, formule: 'plotas × sienų koeficientas × šiltinimo kaina už m²',
        z: [plotoZ, { pav: 'Lauko sienų plotas', reiksme: intervalasTiksliai(s, 'm²', 0) }], ids: ['fasado_koef', 'fasadas_eps', 'fasadas_ventiliuojamas'], pastaba: 'Nuo tinkuoto polistireno iki ventiliuojamo fasado.',
      };
    }
    case 'katilas': {
      const id = b.sildymas === 'dujos' ? 'katilas_dujos' : b.sildymas === 'siurblys' ? 'katilas_siurblys' : b.sildymas === 'kietas' ? 'katilas_kietas' : '';
      if (id) return { v: x(id), formule: 'viena suma už įrenginį su montavimu', z: [], ids: [id] };
      return { v: { nuo: x('katilas_dujos').nuo, iki: x('katilas_siurblys').iki }, formule: 'nuo pigiausio iki brangiausio įrenginio, nes šildymo tipas neaiškus arba elektrinis', z: [], ids: ['katilas_dujos', 'katilas_siurblys'] };
    }
  }
}

/** Ar šio elemento keitimas patektų į sąskaitą atskira eilute (kai bendras remontas jo neapima). */
function reikesKeisti(b: Bustas, el: Elementas, ik: Ikainiai, siemet: number, busena: ElementoBusena): boolean {
  if (busena === 'pakeista' || busena === 'tvarkinga') return false;
  if (el === 'katilas' && b.sildymas === 'centrinis') return false;
  if ((el === 'vanduo' && b.vanduo === 'miesto') || (el === 'nuotekos' && b.nuoteku === 'miesto')) return false;
  if (busena === 'sena' || busena === 'gali') return true;
  // Šulinys ir septikas gali netikti nepriklausomai nuo namo amžiaus.
  if ((el === 'vanduo' && b.vanduo !== 'grezinys') || (el === 'nuotekos' && b.nuoteku !== 'valymo')) return true;
  // Šiltinimas yra pasirinkimas, o ne būtinas darbas, kol niekas nepasakė, kad sienos blogos: rodome prie „gali prisidėti“.
  if (el === 'fasadas') return false;
  // Naujesnis už trumpiausią tarnavimo laiką ir nėra ženklų, kad blogas: išlaidų nenumatome.
  return b.bukle !== 'naujas' && !(b.metai && Math.max(0, siemet - b.metai) < ik[trukmesId(el)].nuo);
}

/**
 * Bendro remonto suma. Mažame būste m² kaina gali būti mažesnė už lengvesnį remontą su atskirai keičiama vonia,
 * todėl sunkesnis remontas niekada neskaičiuojamas pigiau už lengvesnį.
 */
/** Meistro sąmatos iš apžiūros: visam elementui (darbas = false) arba tik smulkiam darbui, pvz., relei. Tik šiam būstui tinkantys punktai. */
const samata = (b: Bustas, el: Elementas, darbas = false) => punktaiBustui(b).reduce((a, p) => a + (p.elementas === el && !!p.darbas === darbas && b.apziura[p.id]?.atsakymas === 'blogai' ? b.apziura[p.id].samata ?? 0 : 0), 0);

function remontoLinija(b: Bustas, ik: Ikainiai, siemet: number, radiniai: Partial<Record<Elementas, ElementoBusena>>): Intervalas {
  const P = b.plotas ?? 0, r = (id: string) => ({ nuo: P * ik[id].nuo, iki: P * ik[id].iki });
  const su = (g: Intervalas, els: Elementas[]) => els.reduce((a, el) => {
    const zinoma = samata(b, el); if (zinoma) return { nuo: a.nuo + zinoma, iki: a.iki + zinoma };
    const s = elementoBusena(b, el, radiniai); if (!reikesKeisti({ ...b, bukle: 'tvarkingas' }, el, ik, siemet, s)) return a;
    const v = elementoKaina(el, b, ik).v; return { nuo: a.nuo + (s === 'sena' ? v.nuo : 0), iki: a.iki + v.iki };
  }, g);
  const ne = (g: Intervalas, m: Intervalas) => ({ nuo: Math.max(g.nuo, m.nuo), iki: Math.max(g.iki, m.iki) });
  const vid = ne(r('remontas_vidutinis'), su(r('remontas_kosmetinis'), ['vonia'])), kap = ne(r('remontas_kapitalinis'), su(vid, ['elektra', 'vamzdynai']));
  switch (b.bukle) {
    case 'vidutinis': return vid;
    case 'kapitalinis': return kap;
    case 'nezinoma': return { nuo: P * ik.remontas_tvarkingas.nuo, iki: kap.iki };
    case 'daline': return ne(r('remontas_daline'), su({ nuo: 0, iki: 0 }, APIMA.daline!.filter((el) => samata(b, el))));
    default: return r(`remontas_${b.bukle}`);
  }
}

export function remontas(b: Bustas, ik: Ikainiai, siemet: number, radiniai: Partial<Record<Elementas, ElementoBusena>> = {}): Grupe {
  const P = b.plotas ?? 0;
  const e: Eilute[] = [];
  const amzius = b.metai ? Math.max(0, siemet - b.metai) : null;
  const plotoZ = { pav: 'Plotas', reiksme: `${tikslus(P)} m²` };

  const pagal: Record<Bustas['bukle'], [string, string]> = {
    naujas: ['remontas_naujas', 'Smulkūs darbai įsikeliant'],
    tvarkingas: ['remontas_tvarkingas', 'Smulkūs darbai įsikeliant'],
    kosmetinis: ['remontas_kosmetinis', 'Kosmetinis remontas'],
    vidutinis: ['remontas_vidutinis', 'Vidutinis remontas'],
    kapitalinis: ['remontas_kapitalinis', 'Kapitalinis remontas'],
    daline: ['remontas_daline', 'Įrengimas po dalinės apdailos'],
    nezinoma: ['', 'Remontas (būklė nenurodyta)'],
  };
  const [ikId, pav] = pagal[b.bukle];
  const apima = APIMA[b.bukle] ?? [];
  // Būklė nenurodyta: blogas galas jau yra kapitalinis remontas su elektra, vamzdžiais ir vonia. Atskirai jų nededame, tik pakeliame palankų galą, jei žinome, kad seni.
  const viduje = b.bukle === 'nezinoma' && !b.remontoSamata ? APIMA.kapitalinis! : [];
  const palankiai = (el: Elementas) => samata(b, el) || Math.max(samata(b, el, true), elementoBusena(b, el, radiniai) === 'sena' ? elementoKaina(el, b, ik).v.nuo : 0);
  const seni = viduje.filter(palankiai), priedas = seni.reduce((a, el) => a + palankiai(el), 0);
  const m2 = ikId ? ik[ikId] : { nuo: ik.remontas_tvarkingas.nuo, iki: ik.remontas_kapitalinis.iki };
  if (b.remontoSamata) {
    e.push({ id: 'bukle', pav, vnt: '€', nuo: b.remontoSamata, iki: b.remontoSamata, formule: 'jūsų įrašyta meistro sąmata', zingsniai: [], ikainiai: [], pastaba: apima.length ? `Elektros, vamzdžių ar vonios, jei jie įeina į tokį remontą, atskirai neskaičiuojame.` : undefined });
  } else {
    const l = remontoLinija(b, ik, siemet, radiniai), pagrindas = { nuo: P * m2.nuo + priedas, iki: P * m2.iki }, maza = l.iki > pagrindas.iki + 1e-6 || l.nuo > P * m2.nuo + priedas + 1e-6;
    e.push({
      id: 'bukle', pav, vnt: '€', nuo: Math.min(l.nuo + priedas, l.iki), iki: l.iki,
      formule: 'plotas × remonto kaina už m²',
      zingsniai: [plotoZ, { pav: 'Kaina už m²', reiksme: intervalasTiksliai(m2, '€/m²') }, ...(maza ? [{ pav: 'Mažame būste ne mažiau nei lengvesnis remontas ir atskirai keičiama vonia, elektra ar vamzdžiai', reiksme: intervalas(l) }] : []), ...(seni.length ? [{ pav: `Prie palankaus atvejo pridėta: ${seni.map((x) => ELEMENTU_PAV[x].toLowerCase()).join(', ')}`, reiksme: euraiTiksliai(priedas) }] : [])],
      ikainiai: ikId ? [ikId] : ['remontas_tvarkingas', 'remontas_kapitalinis'],
      pastaba: b.bukle === 'nezinoma' ? 'Būklė nenurodyta, todėl ruožas labai platus. Blogu atveju čia jau yra ir elektra, vamzdžiai bei vonia. Pasirinkite būklę duomenyse.'
        : apima.length ? `Į šią kainą jau įeina ${b.bukle === 'vidutinis' ? 'vonia' : 'elektra, vamzdžiai ir vonia'}, todėl atskirai jų neskaičiuojame. Baldai ir buitinė technika neįeina. Dalis rangovų kainas skelbia be PVM.` : undefined,
    });
  }

  for (const el of elementaiPagalTipa(b.tipas)) {
    const busena = elementoBusena(b, el, radiniai);
    if (apima.includes(el) || viduje.includes(el) || !reikesKeisti(b, el, ik, siemet, busena)) continue;
    const d = elementoKaina(el, b, ik);
    e.push({
      id: el, pav: ELEMENTU_PAV[el], vnt: '€', nuo: busena === 'sena' ? d.v.nuo : busena === 'gali' && el === 'elektra' && b.apziura.nuotekio_rele?.atsakymas === 'blogai' ? ik.nuotekio_rele.nuo : 0, iki: d.v.iki,
      formule: d.formule,
      zingsniai: [
        ...d.z,
        { pav: 'Būsena', reiksme: busena === 'sena' ? 'sena, keisti reikės' : busena === 'gali' ? 'radote trūkumą: palankiu atveju smulkmena, blogu keisti viską' : 'nežinoma: palankiu atveju 0 €, blogu visa suma' },
        ...(amzius !== null ? [{ pav: 'Namo amžius', reiksme: `${amzius} m.` }] : []),
      ],
      ikainiai: [...d.ids, trukmesId(el)], pastaba: d.pastaba,
    });
  }
  e.push(...priedai(b, ik, siemet).filter((x) => x.id === 'virtuve'));
  return grupe('remontas', 'Remontas', e);
}

/** Antro ar nedeklaruoto būsto mokestis: kiekviena vertės dalis savo tarifu. Laipsniai iš įstatymo (nt_mokestis_kitas). */
const NT_LAIPSNIAI: [number, number][] = [[50000, 0.2], [200000, 0.4], [400000, 0.6], [600000, 0.8], [1000000, 1]];
export const ntKitas = (v: number) => NT_LAIPSNIAI.reduce((a, [nuo, t], i) => a + (Math.max(0, Math.min(v, NT_LAIPSNIAI[i + 1]?.[0] ?? Infinity) - nuo) * t) / 100, 0);
/** Metinis nekilnojamojo turto mokestis. */
export function ntMokestis(b: Bustas, ik: Ikainiai): Eilute {
  const V = b.mokestineVerte ?? b.kaina ?? 0, p = ik.nt_mokestis_pagrindinis, virs = Math.max(0, V - 450000);
  const cia = { nuo: (virs * p.nuo) / 100, iki: (virs * p.iki) / 100 }, k = ntKitas(V);
  const v = b.gyvens === 'taip' ? cia : b.gyvens === 'ne' ? { nuo: k, iki: k } : { nuo: Math.min(cia.nuo, k), iki: Math.max(cia.iki, k) };
  return {
    id: 'nt1', pav: 'NT mokestis per metus', vnt: '€', ...v, formule: b.gyvens === 'taip' ? '(mokestinė vertė − 450 000 €) × tarifas' : 'vertės dalis virš 50 000 € × laipsniškas tarifas',
    zingsniai: [{ pav: 'Vertė', reiksme: `${euraiTiksliai(V)}${b.mokestineVerte ? '' : ' (kaina, nes mokestinės vertės nežinome)'}` }, { pav: 'Per metus', reiksme: `${intervalasTiksliai(v, '€', 0)}` }, { pav: 'Gyvenamąją vietą deklaruosite', reiksme: b.gyvens === 'taip' ? 'taip' : b.gyvens === 'ne' ? 'ne' : 'neatsakyta: nuo atvejo „taip“ iki „ne“' }],
    ikainiai: b.gyvens === 'taip' ? ['nt_mokestis_pagrindinis'] : b.gyvens === 'ne' ? ['nt_mokestis_kitas'] : ['nt_mokestis_pagrindinis', 'nt_mokestis_kitas'],
    pastaba: 'Mokestinę vertę nustato Registrų centras, ji dažnai mažesnė už kainą. Jei turite daugiau tokių būstų, vertės sudedamos ir mokestis didesnis.',
  };
}

/** Tikros, bet į sumą neįtrauktos išlaidos: priklauso nuo pasirinkimo arba nuo to, kiek dar tarnaus. */
export function galiPrisideti(b: Bustas, ik: Ikainiai, siemet: number, paskola: number, n: Metai, radiniai: Partial<Record<Elementas, ElementoBusena>> = {}): Grupe {
  const e: Eilute[] = [], amzius = b.metai ? Math.max(0, siemet - b.metai) : null;
  if (paskola > 0) {
    const id = b.tipas === 'namas' ? 'draudimas_namas' : 'draudimas_butas', x = ik[id];
    e.push({ id: 'draudimas', pav: `Būsto draudimas per ${n} metų`, vnt: '€', nuo: x.nuo * n, iki: x.iki * n, formule: 'metinė įmoka × metai, be brangimo', zingsniai: [{ pav: 'Per metus', reiksme: intervalas(x) }], ikainiai: [id], pastaba: 'Bankas reikalauja drausti įkeistą būstą visą paskolos laiką.' });
  }
  const seno = elementaiPagalTipa(b.tipas).flatMap((el) => {
    const busena = elementoBusena(b, el, radiniai), tr = ik[trukmesId(el)];
    if (amzius === null || el === 'fasadas' || (busena !== 'nezinoma' && busena !== 'tvarkinga') || (el === 'katilas' && b.sildymas === 'centrinis') || (el === 'vanduo' && b.vanduo !== 'grezinys') || (el === 'nuotekos' && b.nuoteku !== 'valymo')) return [];
    const a = b.bukle === 'naujas' || APIMA[b.bukle]?.includes(el) ? 0 : amzius;
    if ((a >= tr.nuo && busena !== 'tvarkinga') || a + n < tr.nuo) return []; // senas jau yra prie remonto, naujam dar ne laikas
    const v = elementoKaina(el, b, ik).v;
    return [{ el, a, tr, v: { nuo: a + n >= tr.iki && busena !== 'tvarkinga' ? v.nuo : 0, iki: v.iki } }];
  });
  if (seno.length) {
    e.push({
      id: 'keitimai', pav: `Kas gali susidėvėti per ${n} metų`, vnt: '€', ...suma(seno.map((x) => x.v)), formule: 'keitimo kaina visko, kas per tą laiką pasieks savo amžių',
      zingsniai: seno.map((x) => ({ pav: `${ELEMENTU_PAV[x.el]}: dabar ${x.a} m., tarnauja ${tikslus(x.tr.nuo)}–${tikslus(x.tr.iki)} m.`, reiksme: intervalas(x.v) })),
      ikainiai: [...new Set(seno.flatMap((x) => [...elementoKaina(x.el, b, ik).ids, trukmesId(x.el)]))], pastaba: 'Amžių skaičiuojame nuo statybos arba nuo remonto, kurį nurodėte.',
    });
  }
  if (b.tipas === 'namas' && b.renovuotas !== 'taip' && b.bukle !== 'naujas' && elementoBusena(b, 'fasadas', radiniai) === 'nezinoma' && (amzius === null || amzius >= ik.trukme_fasadas.nuo)) {
    const d = elementoKaina('fasadas', b, ik);
    e.push({ id: 'siltinimas', pav: 'Sienų šiltinimas, jei nuspręsite', vnt: '€', nuo: 0, iki: d.v.iki, formule: d.formule, zingsniai: d.z, ikainiai: [...d.ids, 'trukme_fasadas'], pastaba: 'Apšiltinus šildymas atpigtų, todėl šios sumos prie blogiausio šildymo nepridedame.' });
  }
  const nt = ntMokestis(b, ik);
  if (nt.iki > 0) e.push({ ...nt, id: 'nt_mokestis', pav: `NT mokestis per ${n} metų`, vnt: '€', nuo: nt.nuo * n, iki: nt.iki * n });
  const x = ik.notaras_projektas;
  e.push({ id: 'notaras_projektas', pav: 'Notaro sutarties projektas ir aktas', vnt: '€', nuo: x.nuo, iki: x.iki, formule: 'viena suma pagal įkainį', zingsniai: [], ikainiai: ['notaras_projektas'], pastaba: 'Reikia ne kiekvienam sandoriui. Paklauskite notaro iš anksto.' });
  return grupe('galimos', 'Dar gali prisidėti', e);
}

// ---------- Namas ir sklypas ----------

/** Išlaidos, kurių pirkdamas butą neturėtumėte: matavimai, užbaigimas, patikros. Vanduo ir nuotekos ateina iš elementų. */
function sklypoIslaidos(b: Bustas, ik: Ikainiai): Eilute[] {
  const e: Eilute[] = [], km = ik.kadastriniai_matavimai, su = ik.statybos_uzbaigimas;
  if (b.matavimai !== 'kadastriniai') e.push({
    id: 'matavimai', pav: 'Sklypo kadastriniai matavimai', vnt: '€', nuo: b.matavimai === 'preliminarus' ? km.nuo : 0, iki: km.iki, formule: 'viena suma už sklypą', ikainiai: ['kadastriniai_matavimai'],
    zingsniai: [{ pav: 'Matavimai dabar', reiksme: b.matavimai === 'preliminarus' ? 'preliminarūs, tikslių dar reikės' : 'nežinoma: palankiu atveju jau kadastriniai' }],
    pastaba: 'Mieste be tikslių ribų koordinačių sklypo parduoti negalima, kaime ir soduose tai tik patariama. Sutarkite, kad matavimus apmokėtų pardavėjas.',
  });
  // Apžiūroje matytas registro išrašas svarbesnis už „nežinau“, o įrašyta sąmata pakeičia mūsų ruožą.
  const ap = b.apziura.uzbaigimas_n, baigta = ap?.atsakymas === 'blogai' ? 'ne' : ap?.atsakymas === 'gerai' && b.uzbaigta === 'nezinoma' ? 'taip' : b.uzbaigta;
  if (baigta !== 'taip' && !(ap?.atsakymas === 'blogai' && ap.samata)) e.push({
    id: 'uzbaigimas', pav: 'Statybos užbaigimo dokumentai', vnt: '€', nuo: baigta === 'ne' ? su.nuo : 0, iki: su.iki, formule: 'viena suma už dokumentus', ikainiai: ['statybos_uzbaigimas'],
    zingsniai: [{ pav: 'Ar registre baigta', reiksme: baigta === 'ne' ? 'ne' : 'nežinoma: palankiu atveju baigtumas 100 %' }], pastaba: 'Tik dokumentai. Likusių darbų kainos neturime: paprašykite meistro sąmatos. Bankas neužbaigtam namui dažnai prašo didesnio įnašo.',
  });
  const k: [string, boolean][] = [['namo_patikra', true], ['geodezininkas', true], ['vandens_tyrimas', b.vanduo !== 'miesto'], ['kaminkretys', b.sildymas === 'kietas' || b.sildymas === 'nezinoma']], yra = k.filter(([, x]) => x).map(([id]) => id);
  e.push({
    id: 'patikros', pav: 'Patikros prieš perkant', vnt: '€', nuo: 0, iki: yra.reduce((a, id) => a + ik[id].iki, 0), formule: 'palankiu atveju nieko neužsakote, blogu: visos patikros', ikainiai: yra,
    zingsniai: yra.map((id) => ({ pav: ik[id].pavadinimas, reiksme: intervalas(ik[id]) })), pastaba: 'Neprivaloma, bet pigiausias būdas išvengti brangios klaidos.',
  });
  return e;
}

/** Metinės namo išlaidos, kurių bute nėra: nuotekų išvežimas ar priežiūra ir kamino valymas. */
export function sklypoPrieziura(b: Bustas, ik: Ikainiai, n: Metai): Eilute[] {
  if (b.tipas !== 'namas') return [];
  const g = ik.kainu_augimas, s = ik.septiko_istustinimas, sk = ik.septiko_kartai, dk = ik.duobes_kartai, vp = ik.valymo_irenginio_prieziura, kk = ik.kaminkretys;
  const sep = { nuo: s.nuo * sk.nuo, iki: s.iki * sk.iki }, duo = { nuo: s.nuo * dk.nuo, iki: s.iki * dk.iki }, e: Eilute[] = [];
  const eil = (id: string, pav: string, m: Intervalas, ikainiai: string[], kas: string, pastaba: string) => e.push({
    id, pav: `${pav} per ${n} metų`, vnt: '€', nuo: augantiSuma(m.nuo, g.nuo / 100, n), iki: augantiSuma(m.iki, g.iki / 100, n), formule: 'metinė suma, kasmet didinama brangimu',
    zingsniai: [{ pav: 'Nuo ko priklauso', reiksme: kas }, { pav: 'Per metus', reiksme: intervalas(m) }, { pav: 'Brangimas kasmet', reiksme: intervalasTiksliai(g, '%') }], ikainiai: [...ikainiai, 'kainu_augimas'], pastaba,
  });
  const N = 'Privaloma turėti išvežimo ar priežiūros sutartį ir 3 metus saugoti kvitus. Paprašykite juos parodyti.';
  if (b.nuoteku === 'septikas') eil('nuoteku_prieziura', 'Nuotekų išvežimas', sep, ['septiko_istustinimas', 'septiko_kartai'], 'septikas', N);
  else if (b.nuoteku === 'duobe') eil('nuoteku_prieziura', 'Nuotekų išvežimas', duo, ['septiko_istustinimas', 'duobes_kartai'], 'duobė be nutekėjimo', 'Pakeitus duobę valymo įrenginiu, ši suma būtų daug mažesnė. ' + N);
  else if (b.nuoteku === 'valymo') eil('nuoteku_prieziura', 'Valymo įrenginio priežiūra', vp, ['valymo_irenginio_prieziura'], 'valymo įrenginys', N);
  else if (b.nuoteku === 'nezinoma') eil('nuoteku_prieziura', 'Nuotekų priežiūra', { nuo: 0, iki: Math.max(sep.iki, duo.iki, vp.iki) }, ['septiko_istustinimas', 'septiko_kartai', 'duobes_kartai', 'valymo_irenginio_prieziura'], 'nežinoma: nuo miesto tinklų iki duobės', 'Paklauskite, kur teka nuotekos, ir pažymėkite duomenyse. ' + N);
  if (b.sildymas === 'kietas' || b.sildymas === 'nezinoma') eil('kaminas_valymas', 'Kamino valymas', { nuo: b.sildymas === 'kietas' ? kk.nuo : 0, iki: kk.iki }, ['kaminkretys'], b.sildymas === 'kietas' ? 'kietasis kuras' : 'šildymas nenurodytas', 'Vienas kaminkrėčio atvykimas per metus. Kūrenant dažnai, suodžius reikia valyti ir žiemą.');
  return e;
}

// ---------- 3. Šildymas ----------

export type SilGrupe = 'kwh_naujas' | 'kwh_vidutinis' | 'kwh_senas' | 'kwh_prastas';

/** Grubi grupė pagal klasę, o jei jos nėra, pagal renovaciją, sienas ir metus. */
export function silumosGrupe(b: Bustas): { id: SilGrupe; iki: SilGrupe; kodel: string } {
  const g = (id: SilGrupe, kodel: string, iki = id) => ({ id, iki, kodel });
  const k = b.klase;
  if (k !== 'nezinoma') {
    const pagal = `pagal energinę klasę ${k}`;
    return ['A++', 'A+', 'A', 'B'].includes(k) ? g('kwh_naujas', pagal) : ['C', 'D'].includes(k) ? g('kwh_vidutinis', pagal) : k === 'G' ? g('kwh_prastas', pagal) : g('kwh_senas', pagal);
  }
  if (b.renovuotas === 'taip') return g('kwh_naujas', 'namas renovuotas');
  if (b.sienos === 'medinis' && !(b.metai && b.metai >= 2014)) return g('kwh_senas', 'medinis namas, klasė nežinoma');
  if (b.metai && b.metai >= 2014) return g('kwh_naujas', `statyta ${b.metai} m.`);
  if (b.metai && b.metai >= 1993) return g('kwh_vidutinis', `statyta ${b.metai} m.`);
  if (!b.metai) return g('kwh_naujas', 'klasė ir metai nenurodyti: nuo naujo iki seno namo', 'kwh_senas');
  return g('kwh_senas', `statyta ${b.metai} m., nerenovuota`);
}

/** Kiek šilumos reikia 1 m² per metus ir kodėl taip manome. */
export function silumosPoreikis(b: Bustas, ik: Ikainiai): { v: Intervalas; ids: string[]; kodel: string } {
  if (b.kwhM2) return { v: { nuo: b.kwhM2, iki: b.kwhM2 }, ids: [], kodel: 'jūsų įrašyta iš sertifikato' };
  const g = silumosGrupe(b), kf = b.tipas === 'namas' ? ik.sil_namo_koef : { nuo: 1, iki: 1 };
  return {
    v: { nuo: ik[g.id].nuo * kf.nuo, iki: ik[g.iki].iki * kf.iki }, kodel: g.kodel,
    ids: [...new Set([g.id, g.iki]), ...(b.tipas === 'namas' ? ['sil_namo_koef'] : [])],
  };
}

const MIESTO_SILUMA: Record<string, string> = { Vilnius: 'siluma_vilnius', Kaunas: 'siluma_kaunas', Klaipėda: 'siluma_klaipeda', Šiauliai: 'siluma_siauliai', Panevėžys: 'siluma_panevezys' };

/** Naudingos šilumos kaina €/kWh, įskaičiavus įrenginio naudingumą. */
export function silumosKaina(b: Bustas, ik: Ikainiai): { v: Intervalas; ids: string[]; pav: string } {
  const g = (en: string, naud: string | null, pav: string) => {
    const k = ik[en];
    if (!naud) return { v: { nuo: k.nuo / 100, iki: k.iki / 100 }, ids: [k.id ?? en], pav };
    const n = ik[naud];
    return { v: { nuo: k.nuo / 100 / n.iki, iki: k.iki / 100 / n.nuo }, ids: [k.id ?? en, naud], pav };
  };
  const m = miestas(b.vieta), centr = m ? MIESTO_SILUMA[m] : 'siluma_salis', kur = m ?? 'šalies vidurkis';
  switch (b.sildymas) {
    case 'centrinis': return g(centr, null, `centrinis šildymas, ${kur}`);
    case 'dujos': return g('en_dujos', 'naud_dujos', 'dujos');
    case 'elektra': return g('en_elektra', null, 'elektra');
    case 'siurblys': return g('en_elektra', 'naud_siurblys', 'šilumos siurblys');
    case 'kietas': return g('en_kietas', 'naud_kietas', 'kietasis kuras');
    default: {
      if (b.tipas === 'butas') return g(centr, null, `šildymas nenurodytas, imame centrinį, ${kur}`);
      const a = g('en_kietas', 'naud_kietas', ''), d = g('en_elektra', null, '');
      return { v: { nuo: a.v.nuo, iki: d.v.iki }, ids: [...a.ids, ...d.ids], pav: 'šildymas nenurodytas, nuo pigiausio iki brangiausio' };
    }
  }
}

/** Pirmų metų šildymo išlaidos. */
export function sildymasMetams(b: Bustas, ik: Ikainiai): Eilute {
  const P = b.plotas ?? 0;
  const bendra = { id: 'sildymas1', pav: 'Šildymas per metus', vnt: '€' };
  if (b.sildymasMetams) {
    const s = b.sildymasMetams;
    return {
      ...bendra, nuo: s, iki: s, formule: 'jūsų įrašyta metinė suma iš sąskaitų', zingsniai: [{ pav: 'Pagal sąskaitas', reiksme: euraiTiksliai(s) }], ikainiai: [],
      pastaba: 'Šaltą žiemą suma gali būti maždaug penktadaliu didesnė. Geriausia įrašyti kelių metų vidurkį.',
    };
  }
  const q = silumosPoreikis(b, ik), k = silumosKaina(b, ik);
  return {
    ...bendra, nuo: P * q.v.nuo * k.v.nuo, iki: P * q.v.iki * k.v.iki, formule: 'plotas × šilumos poreikis × šilumos kaina',
    zingsniai: [
      { pav: 'Plotas', reiksme: `${tikslus(P)} m²` },
      { pav: 'Šilumos poreikis', reiksme: `${intervalasTiksliai(q.v, 'kWh/m² per metus', 0)}, ${q.kodel}` },
      { pav: 'Šilumos kaina', reiksme: `${intervalasTiksliai({ nuo: k.v.nuo * 100, iki: k.v.iki * 100 }, 'ct/kWh', 1)}, ${k.pav}` },
    ],
    ikainiai: [...q.ids, ...k.ids],
    pastaba: 'Karštas vanduo neįskaičiuotas. Energinė klasė yra tik grubi užuomina: paprašykite pernykščių sąskaitų ir įrašykite metinę sumą duomenyse.',
  };
}

/** Kada prasideda suplanuotos renovacijos įmokos; null, jei ji nesuplanuota. */
const planuojama = (b: Bustas, ik: Ikainiai): Intervalas | null =>
  b.tipas === 'butas' && b.renovuotas !== 'taip' && b.renovImoka === null && b.renovacijaPlanuojama === 'taip' ? ik.renovacija_pradzia : null;

export function sildymas(b: Bustas, ik: Ikainiai, n: Metai): Eilute {
  const m = sildymasMetams(b, ik), g = ik.kainu_augimas;
  const viso = (galas: 'nuo' | 'iki', a: number) => augantiSuma(a, g[galas] / 100, n);
  const pl = planuojama(b, ik);
  const pagr = { id: 'sildymas', pav: `Šildymas per ${n} metų`, vnt: '€', pastaba: m.pastaba };
  const augimoZ = { pav: 'Brangimas kasmet', reiksme: intervalasTiksliai(g, '%') };
  if (!pl) {
    return {
      ...pagr, nuo: viso('nuo', m.nuo), iki: viso('iki', m.iki),
      formule: 'pirmų metų suma, kiekvienais metais padidinta brangimo procentu, ir viskas sudėta',
      zingsniai: [{ pav: 'Vidutiniškai per mėnesį', reiksme: intervalas({ nuo: m.nuo / 12, iki: m.iki / 12 }) }, { pav: 'Pirmi metai', reiksme: intervalas(m) }, ...m.zingsniai, augimoZ], ikainiai: [...m.ikainiai, 'kainu_augimas'],
    };
  }
  // Suplanuota renovacija: po darbų šilumos poreikis kaip naujo namo.
  const po = sildymasMetams({ ...b, sildymasMetams: null, kwhM2: null, klase: 'B' }, ik);
  const dalimis = (galas: 'nuo' | 'iki', iki: number) => {
    const gg = g[galas] / 100, s = augantiSuma(m[galas], gg, iki);
    return s + augantiSuma(Math.min(po[galas], m[galas]), gg, n) - augantiSuma(Math.min(po[galas], m[galas]), gg, iki);
  };
  // Ta pati pradžios data kaip įmokų eilutėje: palankiu atveju renovacija vėliau, blogu anksčiau.
  const ab = [dalimis('nuo', pl.iki), dalimis('iki', pl.nuo)];
  return {
    ...pagr, nuo: Math.min(...ab), iki: Math.max(...ab),
    formule: 'iki renovacijos kaip dabar, po jos kaip naujame name; kiekvienais metais pridedamas brangimas',
    zingsniai: [{ pav: 'Dabar per metus', reiksme: intervalas(m) }, { pav: 'Po renovacijos', reiksme: intervalas(po) }, { pav: 'Renovacija po', reiksme: intervalasTiksliai(pl, 'm.') }, ...m.zingsniai, augimoZ],
    ikainiai: [...new Set([...m.ikainiai, ...po.ikainiai, 'renovacija_pradzia', 'kainu_augimas'])],
  };
}

// ---------- 4. Renovacija ir bendrija ----------

/** Ar šiam namui modernizavimas gali būti pasiūlytas. */
export const renovacijaGalima = (b: Bustas) =>
  b.tipas === 'butas' && b.renovuotas !== 'taip' && b.renovImoka === null && b.renovacijaPlanuojama !== 'taip' && b.sienos !== 'medinis' && (b.metai ?? 1980) < 1993 && !['A++', 'A+', 'A', 'B'].includes(b.klase);

/** Renovacijos įmokos, kurios tikrai arba labai tikėtinai bus. Nesuplanuota renovacija čia nepatenka. */
export function renovacija(b: Bustas, ik: Ikainiai, n: Metai): Eilute | null {
  const P = b.plotas ?? 0, t = ik.renovacija_terminas, im = ik.renovacija_imoka;
  if (b.tipas !== 'butas') return null;
  if (b.renovImoka !== null) {
    const m = b.renovMetai;
    return {
      id: 'renovacija', pav: 'Likusios renovacijos įmokos', vnt: '€', nuo: b.renovImoka * 12 * Math.min(n, m ?? 0), iki: b.renovImoka * 12 * Math.min(n, m ?? t.iki),
      formule: 'mėnesio įmoka × 12 × likę metai, bet ne daugiau nei pasirinktas laikotarpis',
      zingsniai: [{ pav: 'Įmoka', reiksme: `${tikslus(b.renovImoka)} €/mėn.` }, { pav: 'Liko mokėti', reiksme: m !== null ? `${tikslus(m)} m.` : 'nenurodyta, todėl nuo 0 iki viso termino' }],
      ikainiai: m !== null ? [] : ['renovacija_terminas'], pastaba: 'Įmokas po pirkimo moka naujas buto savininkas. Jei ši įmoka jau yra bendrijos sąskaitoje, į bendrijos mokestį jos neįrašykite.',
    };
  }
  if (b.renovuotas === 'taip') {
    return {
      id: 'renovacija', pav: 'Renovacijos įmokos (likutis nežinomas)', vnt: '€', nuo: 0, iki: P * im.iki * 12 * Math.min(n, t.iki),
      formule: 'palankiu atveju viskas sumokėta, blogu: plotas × įmoka už m² × 12 × metai',
      zingsniai: [{ pav: 'Plotas', reiksme: `${tikslus(P)} m²` }, { pav: 'Didžiausia įmoka', reiksme: `${intervalas({ nuo: P * im.iki, iki: P * im.iki }, '€/mėn.')}` }],
      ikainiai: ['renovacija_imoka', 'renovacija_terminas'],
      pastaba: 'Paklauskite administratoriaus, kokia mėnesio įmoka ir kiek metų liko, ir įrašykite duomenyse: ruožas susitrauks.',
    };
  }
  const pl = planuojama(b, ik);
  if (!pl) return null;
  return {
    id: 'renovacija', pav: 'Suplanuotos renovacijos įmokos', vnt: '€',
    nuo: P * im.nuo * 12 * Math.max(0, Math.min(n - pl.iki, t.nuo)), iki: P * im.iki * 12 * Math.max(0, Math.min(n - pl.nuo, t.iki)),
    formule: 'plotas × įmoka už m² × 12 × metai nuo įmokų pradžios',
    zingsniai: [{ pav: 'Plotas', reiksme: `${tikslus(P)} m²` }, { pav: 'Mėnesio įmoka', reiksme: intervalas({ nuo: P * im.nuo, iki: P * im.iki }, '€/mėn.') }, { pav: 'Įmokos prasidės po', reiksme: intervalasTiksliai(pl, 'm.') }],
    ikainiai: ['renovacija_imoka', 'renovacija_terminas', 'renovacija_pradzia'], pastaba: 'Šildymo eilutėje jau įskaityta, kad po renovacijos šilumos reikės mažiau.',
  };
}

/** Nuo 2026-07-01 prastos būklės name be ilgalaikio plano mažiausia kaupiamoji įmoka dauginama iki 4 kartų. Į sumą nededame: būklės nežinome. */
export function kaupimoRizika(b: Bustas, ik: Ikainiai, siemet: number): Eilute | null {
  if (b.tipas !== 'butas' || b.bendrijosMokestis !== null || !b.metai || b.metai >= 1993 || !b.plotas) return null;
  const id = siemet >= 2027 ? 'kaupimas_min_2027' : 'kaupimas_min_2026', m = ik[id].iki, P = b.plotas;
  return {
    id: 'kaupimo_rizika', pav: 'Kiek gali padidėti kaupiamoji įmoka', vnt: '€/mėn.', nuo: 0, iki: P * m * 3, formule: 'plotas × mažiausia įmoka × 4 − plotas × mažiausia įmoka',
    zingsniai: [{ pav: 'Plotas', reiksme: `${tikslus(P)} m²` }, { pav: 'Mažiausia įmoka', reiksme: `${tikslus(m, 4)} €/m²` }, { pav: 'Su ilgalaikiu planu', reiksme: `${tikslus(P * m)} €/mėn.` }, { pav: 'Be plano, kai būklė labai bloga', reiksme: `${tikslus(P * m * 4)} €/mėn.` }],
    ikainiai: [id], pastaba: 'Į tikrąją kainą neįtraukta: nežinome nei namo būklės, nei ar yra planas. Paklauskite pardavėjo.',
  };
}

/** Rizika, kuri į sumą neįtraukta: jei būtų nuspręsta renovuoti. */
export function renovacijosRizika(b: Bustas, ik: Ikainiai): Eilute | null {
  if (!renovacijaGalima(b)) return null;
  const P = b.plotas ?? 0, im = ik.renovacija_imoka;
  return {
    id: 'renov_rizika', pav: 'Jei būtų nuspręsta renovuoti', vnt: '€/mėn.', nuo: P * im.nuo, iki: P * im.iki, formule: 'plotas × įmoka už m²',
    zingsniai: [{ pav: 'Plotas', reiksme: `${tikslus(P)} m²` }], ikainiai: ['renovacija_imoka'],
    pastaba: 'Į tikrąją kainą neįtraukta: sprendimo nėra. Bet namas senas ir nerenovuotas, todėl butų savininkai gali nubalsuoti. Šildymas po to atpigtų.',
  };
}

export function bendrija(b: Bustas, ik: Ikainiai, n: Metai): Eilute[] {
  const P = b.plotas ?? 0, g = ik.kainu_augimas;
  const viso = (m: Intervalas) => ({ nuo: augantiSuma(m.nuo, g.nuo / 100, n), iki: augantiSuma(m.iki, g.iki / 100, n) });
  const formule = 'metinė suma, kasmet didinama brangimu: C × ((1 + g)^N − 1) ÷ g';
  const augimoZ = { pav: 'Brangimas kasmet', reiksme: intervalasTiksliai(g, '%') };
  if (b.tipas === 'namas') {
    const x = ik.namo_prieziura, met = { nuo: P * x.nuo, iki: P * x.iki };
    return [{
      id: 'bendrija', pav: `Namo priežiūra per ${n} metų`, vnt: '€', ...viso(met), formule,
      zingsniai: [{ pav: 'Per metus (C)', reiksme: `${intervalas(met)} (${tikslus(P)} m² × įkainis)` }, augimoZ], ikainiai: ['namo_prieziura', 'kainu_augimas'],
      pastaba: 'Smulkūs taisymai: latakai, katilo patikra, dažymas. Dideli darbai yra prie remonto.',
    }];
  }
  const x = ik.bendrija_men;
  const men = b.bendrijosMokestis !== null ? { nuo: b.bendrijosMokestis, iki: b.bendrijosMokestis } : { nuo: P * x.nuo, iki: P * x.iki };
  const e: Eilute[] = [{
    id: 'bendrija', pav: `Bendrija ir kaupimas per ${n} metų`, vnt: '€', ...viso({ nuo: men.nuo * 12, iki: men.iki * 12 }), formule,
    zingsniai: [{ pav: 'Per mėnesį', reiksme: b.bendrijosMokestis !== null ? `${tikslus(b.bendrijosMokestis)} €, jūsų įrašyta` : `${intervalas(men)} (${tikslus(P)} m² × įkainis)` }, augimoZ],
    ikainiai: [...(b.bendrijosMokestis !== null ? [] : ['bendrija_men']), 'kainu_augimas'], pastaba: 'Administravimas, bendrų patalpų priežiūra ir kaupimas remontui, be renovacijos įmokos.',
  }];
  if (b.bendrijosSkola) {
    e.push({ id: 'skola', pav: 'Bendrijos skola, tenkanti būstui', vnt: '€', nuo: b.bendrijosSkola, iki: b.bendrijosSkola, formule: 'jūsų įrašyta suma', zingsniai: [], ikainiai: [], pastaba: 'Geriausia susitarti, kad pardavėjas ją padengtų iki sandorio.' });
  }
  return e;
}

// ---------- Viskas kartu ----------

export interface TikrojiKaina {
  kaina: number;
  pirkimas: Grupe;
  remontas: Grupe;
  /** Tik namui */
  sklypas: Grupe | null;
  /** kaina + pirkimas + remontas + sklypas */
  isKarto: Intervalas;
  laikotarpis: Record<Metai, { eilutes: Grupe; viso: Intervalas }>;
  /** Neįtraukta į sumą */
  rizika: Eilute | null;
  kaupimas: Eilute | null;
  galimos: Record<Metai, Grupe>;
}

const SKLYPO_DARBAI = new Set(['darbas_rusys', 'samata_rusys', 'samata_vanduo_s', 'samata_nuotekos', 'samata_ribos', 'samata_kelias_t', 'samata_uzbaigimas_n', 'samata_uzliejimas', 'samata_priestatai']);
export function tikrojiKaina(
  b: Bustas, ik: Ikainiai, siemet: number, paskola: number,
  radiniai: Partial<Record<Elementas, ElementoBusena>> = {}, papildomi: Eilute[] = [],
  palukanos: (n: Metai) => Eilute | null = () => null, jauna = false,
): TikrojiKaina {
  const kaina = b.kaina ?? 0;
  const p = pirkimoIslaidos(b, ik, paskola, jauna);
  const r0 = remontas(b, ik, siemet, radiniai);
  // Relė yra elektros skydelyje: jei skaičiuojame visą elektrą, relės antrą kartą nepridedame.
  const rele = papildomi.find((x) => x.id.endsWith('_nuotekio_rele')), elektra = r0.eilutes.find((x) => x.id === 'elektra');
  if (rele && elektra) { papildomi = papildomi.filter((x) => x !== rele); r0.eilutes = r0.eilutes.map((x) => (x === elektra ? { ...x, nuo: Math.max(x.nuo, rele.nuo), iki: Math.max(x.iki, rele.iki), ikainiai: [...x.ikainiai, ...rele.ikainiai], zingsniai: [...x.zingsniai, { pav: 'Nuotėkio relė, įskaičiuota čia', reiksme: intervalas(rele) }] } : x)); }
  const yraSkl = (x: Eilute) => b.tipas === 'namas' && (SKLYPO.includes(x.id as Elementas) || SKLYPO_DARBAI.has(x.id)), vis = [...r0.eilutes, ...papildomi];
  const r = grupe(r0.id, r0.pav, vis.filter((x) => !yraSkl(x)));
  const skl = b.tipas === 'namas' ? grupe('sklypas', 'Namas ir sklypas', [...vis.filter(yraSkl), ...sklypoIslaidos(b, ik)]) : null;
  const isKarto = suma([{ nuo: kaina, iki: kaina }, p, r, ...(skl ? [skl] : [])]);
  const laik = (n: Metai) => {
    const e = [sildymas(b, ik, n), ...bendrija(b, ik, n), ...sklypoPrieziura(b, ik, n), renovacija(b, ik, n), palukanos(n)].filter((x): x is Eilute => !!x);
    const g = grupe('gyvenimas', `Gyvenimas per ${n} metų`, e);
    return { eilutes: g, viso: suma([isKarto, g]) };
  };
  return { kaina, pirkimas: p, remontas: r, sklypas: skl, isKarto, laikotarpis: { 10: laik(10), 20: laik(20) }, rizika: renovacijosRizika(b, ik), kaupimas: kaupimoRizika(b, ik, siemet), galimos: { 10: galiPrisideti(b, ik, siemet, paskola, 10, radiniai), 20: galiPrisideti(b, ik, siemet, paskola, 20, radiniai) } };
}
