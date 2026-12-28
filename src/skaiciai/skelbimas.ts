import type { Bukle, Bustas, Klase, Sienos, Sildymas } from '../tipai';

/** Vienas iš teksto ištrauktas dalykas: kas rasta ir kurioje teksto vietoje. */
export interface Radimas { laukas: keyof Bustas; pav: string; reiksme: Bustas[keyof Bustas]; rodyti: string; citata: string }
export interface Signalas { id: string; tekstas: string; citata: string; svoris: 1 | 2 | 3 }
export interface Isnarstyta { radimai: Radimas[]; signalai: Signalas[] }

const SK = String.raw`\d{1,3}(?:[ \u00a0.]\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d+)?`;
const i = (s: string) => new RegExp(s, 'iu');

/** „89 000“, „89.000“, „51,23“ */
export function skaiciuoti(s: string): number {
  const t = s.replace(/[ \u00a0]/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) return Number(t.replace(/\./g, '').replace(',', '.'));
  return Number(t.replace(',', '.'));
}

function rasti(t: string, taisykles: RegExp[], tinka: (n: number, m: RegExpExecArray) => boolean): { n: number; m: RegExpExecArray } | null {
  for (const r of taisykles) {
    const g = new RegExp(r.source, r.flags.includes('g') ? r.flags : r.flags + 'g');
    for (let m = g.exec(t); m; m = g.exec(t)) {
      const n = skaiciuoti(m[1]);
      if (tinka(n, m)) return { n, m };
      if (m[0] === '') g.lastIndex++;
    }
  }
  return null;
}
const citata = (m: { 0: string }) => m[0].replace(/\s+/g, ' ').trim();

export function isnarstyti(tekstas: string, siemet = new Date().getFullYear()): Isnarstyta {
  const t = tekstas.replace(/\u00a0/g, ' ').replace(/m2|kv\.?\s*\/?\s*m\b\.?|kvadrat\w*\s+metr\w*/giu, 'm²').replace(/\beur(?:\.|ų|ai|us)?(?![\p{L}])/giu, '€');
  const radimai: Radimas[] = [];
  const deti = (laukas: keyof Bustas, pav: string, reiksme: Radimas['reiksme'], rodyti: string, c: string) => radimai.push({ laukas, pav, reiksme, rodyti, citata: c });

  // Kaina: ne kaina už m², ne mokestis per mėnesį.
  const poNeTinka = String.raw`(?!\s*(?:\/|už|per)\s*(?:m²|a\b|arą|mėn|met))`;
  const k = rasti(t, [i(String.raw`kaina\s*(?:tik|yra|nuo)?\s*[:\-–]?\s*(${SK})\s*(tūkst\.?)?\s*€${poNeTinka}`), i(String.raw`(${SK})\s*(tūkst\.?)?\s*€${poNeTinka}`), i(String.raw`kaina\s*[:\-–]?\s*(${SK})\s*(tūkst\.?)?${poNeTinka}`)],
    (n, m) => { const v = m[2] ? n * 1000 : n; return v >= 3000 && v <= 5_000_000; });
  if (k) { const v = k.m[2] ? k.n * 1000 : k.n; deti('kaina', 'Kaina', v, `${v.toLocaleString('lt-LT')} €`, citata(k.m)); }

  // Plotas: sklypas ir balkonas atmetami.
  const p = rasti(t, [i(String.raw`bendras\s+(?:plotas\s*)?[:\-–]?\s*(${SK})\s*m²`), i(String.raw`(${SK})\s*\/\s*[\d.,]+(?:\s*\/\s*[\d.,]+)?\s*m²`), i(String.raw`(?:bendras\s+|naudingas\s+|gyvenamasis\s+|buto\s+|namo\s+)?plotas\s*[:\-–]?\s*(${SK})\s*m²`), i(String.raw`(?<!(?:balkon|teras|sandėliuk|loži|lodž|sklyp|garaž|rūs)\p{L}*[^\d.;\n]{0,15})(${SK})\s*m²(?!\s*(?:ploto\s+)?(?:balkon|teras|sandėl|lodž|loži|sklyp|garaž|rūs))`)],
    (n, m) => { const pries = t.slice(Math.max(0, m.index - 3), m.index); return n >= 10 && n <= 1000 && !/[/€]\s*$/.test(pries); });
  if (p) deti('plotas', 'Plotas', p.n, `${String(p.n).replace('.', ',')} m²`, citata(p.m));

  const mt = rasti(t, [i(String.raw`(?:statybos\s+)?metai\s*[:\-–]?\s*((?:18|19|20)\d\d)`), i(String.raw`((?:18|19|20)\d\d)\s*(?:m\.?|metų|metais)?\s*(?:statyb|statyt|pastatyt|st\.)`), i(String.raw`(?:statyt|pastatyt|statyb)\p{L}*\s*(?:pabaiga\s*)?[:\-–]?\s*((?:18|19|20)\d\d)`), i(String.raw`nam(?:as|e|o)\s*,?\s*((?:18|19|20)\d\d)\s*m`)],
    (n) => n >= 1800 && n <= siemet + 3);
  if (mt) deti('metai', 'Statybos metai', mt.n, String(mt.n), citata(mt.m));

  const kb = rasti(t, [i(String.raw`kambari[ųu]\s*(?:sk\p{L}*\.?|skaičius)?\s*[:\-–]\s*(\d{1,2})`), i(String.raw`(\d{1,2})\s*(?:-?\s*(?:ių|jų|iejų))?\s*(?:kamb\p{L}*|k\.\s*(?=but|nam|bt))`)], (n) => n >= 1 && n <= 15);
  if (kb) deti('kambariai', 'Kambariai', kb.n, String(kb.n), citata(kb.m));
  else {
    const z = /(vieno|dviej[ųu]|trij[ųu]|keturi[ųu]|penki[ųu])\s+kambari/iu.exec(t);
    if (z) { const n = { v: 1, d: 2, t: 3, k: 4, p: 5 }[z[1][0].toLowerCase()]!; deti('kambariai', 'Kambariai', n, String(n), citata(z)); }
  }

  const au = /(\d{1,2})\s*(?:\/|\s+iš\s+)\s*(\d{1,2})\s*(?:a\b|aukšt)/iu.exec(t) ?? /(\d{1,2})\s*aukšt(?:as|e)\s+iš\s+(\d{1,2})/iu.exec(t) ?? /aukštas\s*[:\-–]?\s*(\d{1,2})\s*(?:\/|iš)\s*(\d{1,2})/iu.exec(t) ?? /(\d{1,2})\s*aukšte\s+(\d{1,2})\s*(?:-?\p{L}{0,3}\s*)?aukšt/iu.exec(t);
  const zau = /(?<!\p{L})(pirm|antr|treč|ketvirt|penkt|šešt|septint|aštunt|devint)(?:as|ame|iame|ias)\s+aukšt(?:as|e)(?!\p{L})/iu.exec(t);
  if (au && +au[1] <= +au[2]) { deti('aukstas', 'Aukštas', +au[1], au[1], citata(au)); deti('aukstu', 'Aukštų name', +au[2], au[2], citata(au)); }
  else if (zau) { deti('aukstas', 'Aukštas', EIL.findIndex((e) => zau[1].toLowerCase().startsWith(e)) + 1, zau[1], citata(zau)); }
  else {
    const a1 = /aukštas\s*[:\-–]?\s*(\d{1,2})(?!\d)/iu.exec(t) ?? /(\d{1,2})(?:-?(?:ame|iame))?\s+aukšte/iu.exec(t);
    if (a1) deti('aukstas', 'Aukštas', +a1[1], a1[1], citata(a1));
    const a2 = /aukštų\s*(?:sk\p{L}*\.?|skaičius)?\s*[:\-–]?\s*(\d{1,2})(?!\d)/iu.exec(t) ?? /(\d{1,2})\s*(?:-?\s*ių\s+)?aukšt(?:ų|ai)\b/iu.exec(t);
    if (a2) deti('aukstu', 'Aukštų name', +a2[1], a2[1], citata(a2));
  }

  const pirmas = <T,>(x: [RegExp, T, string][]): { v: T; pav: string; m: RegExpExecArray } | null => {
    for (const [r, v, pav] of x) { const m = r.exec(t); if (m) return { v, pav, m }; }
    return null;
  };
  // „Pastato tipas: mūrinis“ svarbiau už atsitiktinį žodį tekste.
  const sTipai: [string, Sienos, string][] = [
    ['blo(?:k|ck)in|bloknam|blokin|stambiaplokš|plokštin', 'blokinis', 'Blokinis'], ['mūrin|mūro|mūr\\.|plytin|plytų\\s+(?:mūr|nam|sien)', 'murinis', 'Mūrinis'],
    ['monolit|(?<!\\p{L})mon\\.', 'monolitinis', 'Monolitinis'], ['karkas', 'karkasinis', 'Karkasinis'], ['rąstin|rąstų|medin\\p{L}*\\s+(?:nam|pastat|sien|sod)', 'medinis', 'Medinis'],
  ];
  const s = pirmas<Sienos>([
    ...sTipai.map(([r, v, n]) => [i(String.raw`(?:pastato\s+tipas|namo\s+tipas|sienos|konstrukcija)\s*[:\-–]?\s*(?:${r}|${v === 'medinis' ? 'medin' : r})\p{L}*`), v, n] as [RegExp, Sienos, string]),
    ...sTipai.map(([r, v, n]) => [i(`(?:${r})\\p{L}*(?:\\s+nam\\p{L}*)?`), v, n] as [RegExp, Sienos, string]),
  ]);
  if (s) deti('sienos', 'Sienos', s.v, s.pav, citata(s.m));

  const sl = pirmas<Sildymas>([
    [i(String.raw`oras[\s–\-/]*vandu\p{L}*|šilumos\s+siurbl\p{L}*|geotermin\p{L}*|oro\s+siurbl\p{L}*`), 'siurblys', 'Šilumos siurblys'],
    [i(String.raw`šildymas\s*[:\-–]?\s*(?:centrin|miesto|kolektorin)\p{L}*|centrin\p{L}*\s+(?:\p{L}+\s+)?šildym\p{L}*|centralizuot\p{L}*\s+šildym\p{L}*|miesto\s+šildym\p{L}*|centr\.\s*šild\p{L}*`), 'centrinis', 'Centrinis'],
    [i(String.raw`šildymas\s*[:\-–]?\s*(?:autonominis\s+)?duj\p{L}*|duj\p{L}*\s+(?:šildym|katil)\p{L}*|šildom\p{L}*\s+dujomis`), 'dujos', 'Dujos'],
    [i(String.raw`šildymas\s*[:\-–]?\s*(?:kiet\p{L}*\s+kur|malk|krosn|granul|anglim|pečius)\p{L}*|kiet\p{L}*\s+kur\p{L}*|krosnin\p{L}*|pečin\p{L}*|granulin\p{L}*\s+katil\p{L}*`), 'kietas', 'Kietas kuras'],
    [i(String.raw`šildymas\s*[:\-–]?\s*elektr\p{L}*|elektr\p{L}*\s+šildym\p{L}*|šildom\p{L}*\s+elektra`), 'elektra', 'Elektra'],
  ]);
  if (sl) deti('sildymas', 'Šildymas', sl.v, sl.pav, citata(sl.m));

  const kl = /(?:energij\p{L}*|energin\p{L}*|naudingumo|šilumos)[^.\n]{0,45}?klas\p{L}*\s*[:\-–]?\s*(A\+\+|A\+|[A-G])(?![\p{L}+])/iu.exec(t) ?? /(?<![\p{L}+])(A\+\+|A\+|[A-G])\s*(?:energin\p{L}*\s+)?(?:naudingumo\s+)?klas(?!i[ųk])/u.exec(t) ?? /klasė\s*[:\-–]?\s*(A\+\+|A\+|[A-G])(?![\p{L}+])/iu.exec(t);
  if (kl) deti('klase', 'Energinė klasė', kl[1].toUpperCase() as Klase, kl[1].toUpperCase(), citata(kl));

  const bk = pirmas<Bukle>([
    [i(String.raw`(?:dalin\p{L}*\s+apdail\p{L}*|be\s+(?:vidaus\s+)?apdailos|neįrengt\p{L}*|baldin\p{L}*\s+apdail\p{L}*|pilka\s+apdaila|įrengimas\s*[:\-–]?\s*(?:nebaigtas|pamat\p{L}*))`), 'daline', 'Dalinė apdaila'],
    [i(String.raw`(?:reik\p{L}*|būtin\p{L}*)\s+(?:\p{L}+\s+)?kapital\p{L}*\s*remont\p{L}*|kapitaliniam\s+remontui|(?:sovietin|sen)\p{L}*\s+(?:būkl|įrengim|remont)\p{L}*|avarin\p{L}*\s+būkl\p{L}*`), 'kapitalinis', 'Reikia kapitalinio remonto'],
    [i(String.raw`(?:reik\p{L}*|reikaling\p{L}*)\s+(?:kosmetini\p{L}*\s+)?(?:remont|atnaujin)\p{L}*|kosmetini\p{L}*\s+remont\p{L}*|remontuotin\p{L}*`), 'kosmetinis', 'Reikia kosmetinio remonto'],
    [i(String.raw`nauj\p{L}*\s+įrengt\p{L}*|naujai\s+suremontuot\p{L}*|kapitališkai\s+suremontuot\p{L}*|po\s+kapitalinio\s+remonto`), 'naujas', 'Naujai įrengtas'],
    [i(String.raw`įrengimas\s*[:\-–]?\s*įrengtas|tvarking\p{L}*|geros\s+būklės|suremontuot\p{L}*`), 'tvarkingas', 'Tvarkingas'],
  ]);
  if (bk) deti('bukle', 'Būklė', bk.v, bk.pav, citata(bk.m));

  const neR = /(?:ne|dar\s+ne)(?:renovuot|modernizuot|apšiltint)\p{L}*|(?:renovuot|modernizuot)\p{L}*\s+(?:nebuvo|nėra)|renovacij\p{L}*\s+(?:nebuvo|neatlikt|nedaryt)\p{L}*|(?:nebuvo|nėra)\s+(?:renovuot|modernizuot)\p{L}*/iu.exec(t);
  const planR = /(?:planuojam|numatom|patvirtint|vyks|laukia|bus)\p{L}*\s+(?:namo\s+|daugiabučio\s+)?(?:renovacij|modernizav|renovuo)\p{L}*|(?:renovacij|modernizacij|modernizavim)\p{L}*\s+(?:planuojam|numatom|jau\s+patvirtint|patvirtint)\p{L}*/iu.exec(t);
  const taipR = /(?<!ne)(?:renovuot|modernizuot|apšiltint)(?:as|ame|ą|a|o)[^.\n]{0,20}|(?:19|20)\d\d\s*(?:m\.?\s*)?renovacij\p{L}*|po\s+renovacijos|(?:atlikt|padaryt|baigt)\p{L}*\s+(?:namo\s+)?renovacij\p{L}*/iu.exec(t);
  if (planR) { deti('renovacijaPlanuojama', 'Renovacija', 'taip', 'Planuojama', citata(planR)); }
  if (neR) deti('renovuotas', 'Namas renovuotas', 'ne', 'Ne', citata(neR));
  else if (taipR && !planR) deti('renovuotas', 'Namas renovuotas', 'taip', 'Taip', citata(taipR));

  const tipas = /(?:parduodam\p{L}*|siūlom\p{L}*)[^.\n]{0,60}?(?<![\p{L}])(but\p{L}*|nam(?:as|ą|o\s+dalis|elis)|kotedž\p{L}*|sodyb\p{L}*|sodo\s+nam\p{L}*)/iu.exec(t);
  if (tipas) { const nm = !/^but/iu.test(tipas[1]); deti('tipas', 'Tipas', nm ? 'namas' : 'butas', nm ? 'Namas' : 'Butas', citata({ 0: tipas[1] })); }
  else if (/(?<![\p{L}])but(?:as|ą|o|e)(?![\p{L}])/iu.test(t)) deti('tipas', 'Tipas', 'butas', 'Butas', /(?<![\p{L}])but(?:as|ą|o|e)(?![\p{L}])/iu.exec(t)![0]);
  else if (/(?:sodyb|kotedž|(?:gyvenamas\p{L}*|rąstin\p{L}*|medin\p{L}*|mūrin\p{L}*|karkasin\p{L}*)\s+nam)\p{L}*/iu.test(t)) deti('tipas', 'Tipas', 'namas', 'Namas', /(?:sodyb|kotedž|(?:gyvenamas\p{L}*|rąstin\p{L}*|medin\p{L}*|mūrin\p{L}*|karkasin\p{L}*)\s+nam)\p{L}*/iu.exec(t)![0]);

  const mk = rasti(t, [i(String.raw`(?:mokes\p{L}*|bendrij\p{L}*|administrav\p{L}*)[^.\n€]{0,40}?(${SK})\s*€\s*(?:\/|per)?\s*mėn`)], (n) => n >= 2 && n <= 400);
  if (mk && b2(mk.m[0])) deti('bendrijosMokestis', 'Mokestis bendrijai', mk.n, `${mk.n} €/mėn.`, citata(mk.m));
  const ri = rasti(t, [i(String.raw`renovacij\p{L}*[^.\n€]{0,40}?(${SK})\s*€\s*(?:\/|per)?\s*mėn`)], (n) => n >= 2 && n <= 600);
  if (ri) deti('renovImoka', 'Renovacijos įmoka', ri.n, `${ri.n} €/mėn.`, citata(ri.m));

  const v = /(?:adresas|vieta|gyvenvietė|miestas)\s*[:\-–]\s*([^\n]{3,60})/iu.exec(t);
  const raj = /(?<!\p{L})(\p{Lu}\p{L}+(?:io|ės|os|ų|aus|o))\s+(?:raj\p{L}*\.?|r\.)(?!\p{L})/u.exec(t);
  if (v) deti('vieta', 'Vieta', v[1].trim(), v[1].trim(), citata(v));
  else if (raj) deti('vieta', 'Vieta', `${raj[1]} r.`, `${raj[1]} r.`, citata(raj));
  else {
    const m = /(?<![\p{L}])(Viln(?:ius|iuje|iaus)|Kaun(?:as|e|o)|Klaipėd(?:a|oje|os)|Šiauli(?:ai|uose|ų)|Panevėž(?:ys|yje|io)|Alyt(?:us|uje|aus)|Marijampol(?:ė|ėje|ės)|Mažeiki(?:ai|uose|ų)|Jonav(?:a|oje|os)|Uten(?:a|oje|os)|Palang(?:a|oje|os))(?![\p{L}])/u.exec(t);
    if (m) { const g = MIESTAI.find((x) => m[1].startsWith(x.slice(0, -2))) ?? m[1]; deti('vieta', 'Vieta', g, g, m[1]); }
  }
  return { radimai, signalai: signalai(t) };
}
const b2 = (x: string) => !/renovacij|šildym/iu.test(x);
const EIL = ['pirm', 'antr', 'treč', 'ketvirt', 'penkt', 'šešt', 'septint', 'aštunt', 'devint'];
const MIESTAI = ['Vilnius', 'Kaunas', 'Klaipėda', 'Šiauliai', 'Panevėžys', 'Alytus', 'Marijampolė', 'Mažeikiai', 'Jonava', 'Utena', 'Palanga'];

const SIGNALAI: [string, RegExp, string, 1 | 2 | 3][] = [
  ['dalis', /(?:\d\s*\/\s*\d+\s*(?:dalis|dalį|namo|buto)|(?:namo|buto|sklypo)\s+dal(?:is|į)|idealioj\p{L}*\s+dal\p{L}*)/iu, 'Parduodama dalis, ne visas turtas. Paklauskite apie naudojimosi tvarką ir kitų savininkų pirmumo teisę.', 3],
  ['arestas', /arešt\p{L}*|antstol\p{L}*|varžytyn\p{L}*|įkeist\p{L}*|hipotek\p{L}*/iu, 'Minimas įkeitimas, areštas ar varžytynės. Būtinas naujas Registrų centro išrašas.', 3],
  ['neiregistruota', /neįregistruot\p{L}*|neįteisint\p{L}*|nelegal\p{L}*|baigtum\p{L}*|nebaigt\p{L}*\s+statyb\p{L}*|neprid(?:uot|avimo)\p{L}*/iu, 'Statyba gali būti nebaigta arba neįteisinta. Bankas gali neduoti paskolos.', 3],
  ['nuomininkai', /nuominink\p{L}*|išnuomot\p{L}*|su\s+nuomos\s+sutart\p{L}*/iu, 'Bute gyvena nuomininkai. Sutarkite, kada jie išsikels, ir pažiūrėkite nuomos sutartį.', 2],
  ['sodai', /sodų\s+(?:bendrij|g\.|gatv)\p{L}*|sodo\s+nam\p{L}*|SB\s+[„"]/iu, 'Sodų bendrija: pasitikrinkite kelio priežiūrą, vandenį, nuotekas ir ar pastatas įregistruotas gyvenamuoju.', 2],
  ['patalpos', /(?:kūrybin\p{L}*\s+dirbtuv\p{L}*|negyvenam\p{L}*|administracin\p{L}*\s+patalp\p{L}*|loft\p{L}*|apartament\p{L}*)/iu, 'Paskirtis gali būti negyvenamoji: kitokie mokesčiai, deklaravimas ir paskolos sąlygos.', 3],
  ['pirmas', /(?:pirmas|1)\s*(?:-as|-ame)?\s*aukšt(?:as|e)\b/iu, 'Pirmas aukštas: patikrinkite rūsį po butu, drėgmę ir triukšmą.', 1],
  ['skubiai', /skub(?:iai|us)\p{L}*/iu, 'Pardavėjas skuba. Tai argumentas derybose, bet paklauskite kodėl.', 1],
  ['derinama', /(?:kaina\s+)?(?:derinam|deram|galima\s+derėtis|derybos)\p{L}*/iu, 'Pats skelbimas sako, kad derėtis galima.', 1],
  ['tik_grynais', /tik\s+(?:už\s+)?gryn\p{L}*|be\s+paskol\p{L}*/iu, 'Prašoma tik grynųjų arba be paskolos. Dažnai tai ženklas, kad bankas šio turto nekredituoja.', 3],
  ['pelesis', /pelės\p{L}*|drėgm\p{L}*|drėgn\p{L}*/iu, 'Tekste minima drėgmė arba pelėsis. Apžiūroje pradėkite nuo kampų ir rūsio.', 2],
];
function signalai(t: string): Signalas[] {
  return SIGNALAI.flatMap(([id, r, tekstas, svoris]) => { const m = r.exec(t); return m ? [{ id, tekstas, svoris, citata: citata(m) }] : []; }).sort((a, b) => b.svoris - a.svoris);
}
