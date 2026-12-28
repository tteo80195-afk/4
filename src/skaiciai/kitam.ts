import type { Atsakymas, Bustas } from '../tipai';
import { punktaiBustui, type Punktas } from '../apziura/punktai';
import { suvienodinti } from './skelbimas';

/** Ko prašyti žmogaus, kuris apžiūrės vietoje mūsų: būtiniausios vietos tokia tvarka, kokia einama per namą. */
export const kitamPunktai = (b: Bustas): Punktas[] => punktaiBustui(b).filter((p) => p.butina);

/** Žinutė, kuriai atsakyti nereikia programos: užtenka parašyti numerį ir žodį. */
export const zinuteKitam = (b: Bustas, p: Punktas[]): string => [
  `Labas! Ar galėtumėte už mane apžiūrėti ${b.tipas === 'namas' ? 'namą' : 'butą'}${b.vieta ? ` (${b.vieta})` : ''}?`,
  `Prie kiekvieno numerio parašykite vieną žodį: gerai, blogai arba nemačiau. Jei blogai, trumpai kas, ir nufotografuokite.`,
  '',
  ...p.map((x, i) => `${i + 1}. ${x.klausimas} ${x.kaip}`),
  '',
  PAVYZDYS,
].join('\n');

const PAVYZDYS = 'Atsakykite taip: 1 gerai, 2 blogai dėmė kampe, 3 nemačiau';
export interface Atsake { nr: number; atsakymas: Atsakymas; pastaba: string }
/** Klausimai sudaryti taip, kad „taip“ reiškia gerai, todėl suprantame ir „taip“ / „ne“. */
const ZODIS: [RegExp, Atsakymas][] = [[/^(?:nema[ct]|nezin|nepat|neaisk|\?|\uE003)/, 'nematau'], [/^(?:blog|neger|ne$|b$|\uE002)/, 'blogai'], [/^(?:ger|taip|ok|g$|\uE001)/, 'gerai']];
const Z = String.raw`(?:(?:gerai|geras|gera|geri|geros|ger|taip|ok|blogai|blogas|bloga|blogi|blogos|blog|neger\w*|nemaciau|nematau|nemat\w*|nezinau|nezin\w*|nepatikrin\w*|neaisku|ne|\?|[gb](?=\s*(?:[,;.\n]|\s\d|$)))(?!\w)|[\uE001-\uE003])`;
const PO_NR = new RegExp(String.raw`^\s*[.):\-–]*\s*(ar\b[^\n?]{0,200}\?\s*[:\-]?\s*)?(?:(?:labai|tikrai|visai|visiskai|irgi|taip\s+pat|viskas|cia|atrodo)\s+)*(${Z})?`);
const PRIES_NR = new RegExp(String.raw`(?<!\w)${Z}(?:\s*[:-]\s*| *)$`);
const TRUKUMAS = /\b(?:bet|taciau|nors|isskyrus|pat|nebuvo|nelabai)\b|\b(?:trup|dem[eiu]|plys|skil|peles|dreg|sula|rud[iyzi]|neveik|nusilup|luz|suluz|kiaur|blog|prakiur|slapi|varva|skyl|itruk|atsilup|nesandar|pelij|smird|dvok)/;
/** „dėmių nėra“ ir „be plyšių“ yra geros žinios. */
const beNeiginiu = (s: string) => s.replace(/\b(?:nera|be|jokiu|nematau|nemaciau|nesimato)\s+\w+/g, '').replace(/\w+\s+(?:nera|nematau|nemaciau|nesimato|nerasta|neradau)\b/g, '');

// Ženklai virsta vienu simboliu to paties ilgio tekste: E001 gerai, E002 blogai, E003 nematė, E004 neaišku.
const TESIN = String.raw`(?:[\u{1F3FB}-\u{1F3FF}]|\uFE0F)*`;
const EMOJI: [RegExp, string][] = [['👍|👌|✅|✔|☑|🆗', '\uE001'], ['👎|❌|✖|✗|✘', '\uE002'], ['❓|❔', '\uE003']].map(([z, k]) => [new RegExp(`(?:${z})${TESIN}(?: *(?:${z})${TESIN})*`, 'gu'), k]);
const NEAISKUS = new RegExp(String.raw`(?<=\d[.):]? *)\p{Extended_Pictographic}${TESIN}`, 'gu');
const emoji = (f: string) => {
  f = f.replace(/\uFE0F?\u20E3/g, (x) => ' '.repeat(x.length)).replace(/🔟/gu, '10');
  for (const [z, k] of [...EMOJI, [NEAISKUS, '\uE004'] as const]) f = f.replace(z, (x) => k.padStart(x.length));
  return f;
};
/** „+“ ir „-“ po numerio. Minusas gali reikšti ir „nuo–iki“, pliusas – „ir“, todėl du galimus skaitymus turintis ženklas lieka neaiškus. */
function zenklai(f: string): string {
  const svarus = [...f.matchAll(/\d[.):]? *[+-](?= *(?:$|[,;\n]|\.(?:\s|$)))|\d[.):]?[+-](?= +\d)/g)].length, yra = svarus > 0 || /\d[.):]? *\+/.test(f);
  const vienTik = /^\s*(?:\d{1,2}[.):] *[+-](?:\s*[,;]\s*|\s+|$))+$/.test(f), vienodi = /^\s*(?:(?:\d{1,2}[.):]? *\+[\s,;]*)+|(?:\d{1,2}[.):]? *-[\s,;]*)+)$/.test(f), zodis = new RegExp(`^${Z}`);
  return f.replace(/(?<![\d:/]|\d[.,])(\d{1,2})([.):]?)( *)(\++|-+)( *)/g, (x, nr: string, sk: string, l: string, z: string, d: string, i: number) => {
    const po = f.slice(i + x.length), plius = z[0] === '+', k = (c: string) => `${nr}${sk}${l}${c.padEnd(z.length)}${d}`, savas = k(plius ? '\uE001' : '\uE002'), neaisku = k('\uE004');
    if (/^(?:$|[,;\n]|\.(?:\s|$))/.test(po)) { const toliau = po.replace(/^[\s,;.]+/, ''); return zodis.test(toliau) || (!plius && /^[,;.] *[a-z]/.test(po)) ? neaisku : savas; }
    if (/^\d/.test(po)) {
      const gretimas = parseInt(po, 10) === +nr + 1;
      if ((vienTik && d) || (vienodi && gretimas)) return savas;
      if (!l && d) return svarus > 1 && gretimas ? savas : neaisku;
      return plius || (l && !d) || (yra && (d || gretimas)) ? neaisku : x;
    }
    if (plius) return ZODIS[2][0].test(po.match(zodis)?.[0] ?? '') ? savas : neaisku;
    return /^\+/.test(po) ? neaisku : x;
  });
}
const VIEN_ZENKLAI = /^(?:[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0F]|[\s,;.!])+$/u;
const VISKAS = String.raw`\bvis(?:kas|ur|i|os)\s+(?:(?:yra|cia|ten|labai|tikrai|namuose|bute)\s+)*(?:(?:gerai|ok|tvarkoj\w*|puiku)\b|\uE001)`;
const ISIMTIS = new RegExp(String.raw`${VISKAS}\s*[,.;:(-]*\s*(?:tik|tiktai|bet|taciau|isskyrus)\s*$`);
/** „Viskas gerai“ be numerių: ne atsakymas, o proga paklausti pirkėjo. Vien „gerai“ ar 👍 gali reikšti tik „gerai, nuvažiuosiu“. */
export function sakoViskasGerai(t: string): boolean {
  const f = emoji(suvienodinti(t.replace(/^\s*\[[^\]\n]*\d:\d\d[^\]\n]*\]/gm, '')));
  return new RegExp(VISKAS).test(f) && !/[\d?\uE002-\uE004]/.test(f) && !TRUKUMAS.test(beNeiginiu(f))
    && !/\b(?:ne|beveik|jei|jeigu|kai|kad|ar|lyg|gal|turbut|tik|bus|buvo|rytoj|poryt|veliau|savaitgal\w*|nema[ct]\w*|nezin\w*|nepat\w*|neger\w*|neaisk\w*|\w+siu|\w+sime)\b/.test(f);
}

/** Kas neaišku, to nespėjame: tokie numeriai grąžinami atskirai, kad pirkėjas atsakymą pažymėtų pats. */
export function skaitytiZinute(t: string, kiek: number): { atsake: Atsake[]; neaisku: number[] } {
  // Atsakydami žmonės dažnai palieka visą gautą žinutę: mūsų pavyzdys ir adresas joje nėra atsakymas.
  t = t.replace(PAVYZDYS, '').replace(/Ar galėtum(?:ėte)? už mane apžiūrėti[^\n]*/g, '');
  // „1,2,3 gerai“: trys ir daugiau skaičių per kablelį yra sąrašas, o ne trupmena.
  const f = zenklai(emoji(suvienodinti(t))).replace(/(?<![\d.,])\d{1,2}(?:,\d{1,2}){2,}(?![\d,])/g, (x) => x.replace(/,/g, ';')), neaisku = new Set<number>(), tinka = (n: number) => n >= 1 && n <= kiek;
  // „Gerai: 1, 2, 3. Blogai: 4“: vienas žodis visam sąrašui.
  const SAR = String.raw`(${Z})\s*[:\-]?\s*(\d{1,2}(?:\s*(?:[,;]|\bir\b|[-–]|\s)\s*\d{1,2})*)`;
  if (new RegExp(String.raw`^\s*${SAR}(?:\s*[.,;\n]+\s*${SAR})*\s*[.;,]*\s*$`).test(f)) {
    const r = new Map<number, Atsake>();
    for (const m of f.matchAll(new RegExp(SAR, 'g'))) for (const d of m[2].matchAll(/(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?/g)) for (let n = +d[1]; n <= +(d[2] ?? d[1]); n++) if (tinka(n)) { if (r.has(n)) { r.delete(n); neaisku.add(n); } else if (!neaisku.has(n)) r.set(n, { nr: n, atsakymas: ZODIS.find(([z]) => z.test(m[1]))![1], pastaba: '' }); }
    return { atsake: [...r.values()].sort((a, b) => a.nr - b.nr), neaisku: [...neaisku].sort((a, b) => a - b) };
  }
  // „Gerai: 1, 2, 3. Blogai: 4 dėmė“: žodis su dvitaškiu eina prieš sąrašą, o pastaba lieka prie paskutinio numerio.
  const DALIS = new RegExp(String.raw`(?:^|[.;\n])\s*(?:viskas\s+)?(${Z})\s*:?\s*(\d{1,2}(?:\s*(?:[,;]|\bir\b|[-–])\s*\d{1,2}(?!\d))*)(?!\d)`, 'g'), dalys = [...f.matchAll(DALIS)];
  if (dalys.length && new RegExp(String.raw`^\s*(?:viskas\s+)?${Z}\s*(?::|\d{1,2}\s*[,;]\s*\d)`).test(f)) {
    const r = new Map<number, Atsake>();
    dalys.forEach((m, i) => {
      const po = m.index + m[0].length, galas = dalys[i + 1]?.index ?? t.length, nr: number[] = [], ats = ZODIS.find(([z]) => z.test(m[1]))![1];
      for (const d of m[2].matchAll(/(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?/g)) for (let n = +d[1]; n <= +(d[2] ?? d[1]); n++) if (tinka(n)) nr.push(n);
      const pastaba = t.slice(po, galas).replace(/^[\s,;:.\-–(]+|[\s,;(]+$/g, '').slice(0, 500), liek = f.slice(po, galas), abejotina = ats === 'gerai' && (TRUKUMAS.test(beNeiginiu(liek)) || /[\uE002-\uE004]/.test(liek));
      nr.forEach((n, k) => { if (r.has(n) || neaisku.has(n) || abejotina) { r.delete(n); neaisku.add(n); } else r.set(n, { nr: n, atsakymas: ats, pastaba: k === nr.length - 1 ? pastaba : '' }); });
      for (const x of liek.matchAll(/(?<![\d.,])\d{1,2}(?![\d.,]*\d|\s*(?:mm|cm|m|m2|kg|vnt|val|min|proc|eur|a|metu|%|€))/g)) if (tinka(+x[0]) && !r.has(+x[0])) neaisku.add(+x[0]);
    });
    return { atsake: [...r.values()].sort((a, b) => a.nr - b.nr), neaisku: [...neaisku].filter((n) => !r.has(n)).sort((a, b) => a - b) };
  }
  // „Gerai 1, blogai 2“: žodis prieš numerį. Skaitome tik tada, kai taip parašyta visa žinutė.
  if (new RegExp(String.raw`^\s*${Z}\s+\d{1,2}\s*(?:[,;.\n]|\s${Z}|$)`).test(f) && !/^\s*\d/.test(f)) {
    const e = f.split(/[,;\n]|\.(?=\s|$)/).map((x) => x.trim()).filter(Boolean), m = e.map((x) => x.match(new RegExp(String.raw`^(${Z})\s+(\d{1,2})$`)));
    if (m.every(Boolean)) return { atsake: m.filter((x) => tinka(+x![2])).map((x) => ({ nr: +x![2], atsakymas: ZODIS.find(([z]) => z.test(x![1]))![1], pastaba: '' })).sort((a, b) => a.nr - b.nr), neaisku: [] };
    return { atsake: [], neaisku: [...new Set([...f.matchAll(/(?<!\d)\d{1,2}(?!\d)/g)].map((x) => +x[0]).filter(tinka))].sort((a, b) => a - b) };
  }
  const rasta: { nr: number[]; zodis: string; nuo: number; po: number }[] = [];
  let laukia: number[] = [], pask = 0, pries1 = false; // „1, 2, 3 gerai“: žodis tinka visam sąrašui prieš jį
  for (const x of f.matchAll(/(?<![\d:/]|\d[.,-])(\d{1,2})(?: *[-–] *(\d{1,2}))?(?![\d/]|[.,:]\d)/g)) {
    const a = +x[1], b = x[2] ? +x[2] : a, pries = f.slice(0, x.index), po = f.slice(x.index + x[0].length);
    if (!tinka(a) || !tinka(b) || b < a || /(?:[a-z]{3,}\s+g|\b(?:gatve|pr|al|pl|nr|namo|buto|but|kv))\.?\s*$/.test(pries) || /^\s*(?:mm|cm|m|m2|kg|vnt|val|min|proc|eur|a|metu|menesi\w*)\b|^\s*[%€]/.test(po)) continue;
    const m = po.match(PO_NR)!, pr = rasta[rasta.length - 1], isimtis = ISIMTIS.test(pries), atskirta = isimtis || /(?:^|[\n,;:.(])\s*\(?$/.test(pries);
    // „Labas, gerai 1 blogai 2“: žodis prieš numerį niekam nepriklauso, todėl po numerio einantis žodis gali būti jau kito numerio.
    pries1 ||= PRIES_NR.test(f.slice(pr?.po ?? 0, x.index));
    if (pries1 || (!m[2] && /(?:(?:^|[\s,;(])[+-]|\uE004)\s*$/.test(pries)) || /^ *[.):]? *\uE004/.test(po) || (isimtis && m[2] && ZODIS[2][0].test(m[2]))) { for (let n = a; n <= b; n++) laukia.push(n); laukia.forEach((n) => neaisku.add(n)); laukia = []; pask = b; continue; }
    const eile = a === pask + 1 || laukia.length > 0; pask = b;
    if (!m[2] && (atskirta || eile) && /^\s*(?:[,;]|\bir\b)\s*\d{1,2}(?!\d)/.test(po)) { for (let n = a; n <= b; n++) laukia.push(n); continue; }
    const sar = laukia; laukia = [];
    if (!m[2]) { if (isimtis || sar.length) neaisku.add(a); if ((atskirta || eile) && !m[1] && /^\s*[.):\-–]*\s*\w/.test(po)) [...sar, a].forEach((n) => neaisku.add(n)); else sar.forEach((n) => neaisku.add(n)); continue; }
    if (!atskirta && !sar.length && !(eile && /\uE004\s*$/.test(pries)) && !(pr ? a === pr.nr[pr.nr.length - 1] + 1 || /^\s*$/.test(f.slice(pr.po, x.index)) : a === 1)) { neaisku.add(a); continue; }
    rasta.push({ nr: [...sar, ...Array.from({ length: b - a + 1 }, (_, i) => a + i)], zodis: m[2], nuo: x.index, po: x.index + x[0].length + m[0].length });
  }
  const r = new Map<number, Atsake>();
  rasta.forEach((x, i) => {
    const eil = f.indexOf('\n', x.po), galas = Math.min(rasta[i + 1]?.nuo ?? t.length, eil < 0 ? t.length : eil), n = f.slice(x.po, galas).trim(), ats = ZODIS.find(([z]) => z.test(x.zodis))![1];
    const pastaba = t.slice(x.po, galas).replace(VIEN_ZENKLAI, '').replace(/^[\s,;:.\-–(]+|[\s,;(]+$/g, '').slice(0, 500);
    const abejotina = ats !== 'nematau' && /^\s*\?/.test(n) ? true : ats === 'gerai' ? TRUKUMAS.test(beNeiginiu(n)) || /[\uE002-\uE004]/.test(n) : ats === 'blogai' && (/^\s*[\uE001\uE003]/.test(n) || /^(?:nebuvo|nera|nesimato|ne)\b/.test(n) || (x.zodis === 'ne' && /^(?:blog|ger)|\bnera\b/.test(n)));
    for (const nr of x.nr) { if (abejotina) { r.delete(nr); neaisku.add(nr); } else { neaisku.delete(nr); r.set(nr, { nr, atsakymas: ats, pastaba }); } }
  });
  return { atsake: [...r.values()].sort((a, b) => a.nr - b.nr), neaisku: [...neaisku].filter((n) => !r.has(n)).sort((a, b) => a - b) };
}
export const skaitytiAtsakyma = (t: string, kiek: number): Atsake[] => skaitytiZinute(t, kiek).atsake;
