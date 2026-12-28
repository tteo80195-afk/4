import type { Bukle, Bustas, Elementas, Klase, Nuotekos, Priedas, Sienos, Sildymas, Vanduo } from '../tipai';
import { euraiTiksliai, linksnis } from './formatas';
import { NUMATYTIEJI } from './ikainiai';
import { MIESTAI, MIKRORAJONAI, RAJONAI } from './vietos';

/** Vienas iš teksto ištrauktas dalykas: kas rasta ir kurioje teksto vietoje. */
export interface Radimas { laukas: keyof Bustas; pav: string; reiksme: Bustas[keyof Bustas]; rodyti: string; citata: string; /** Kai laukas sudėtinis (priedai): kiekviena dalis rodoma ir atžymima atskirai, `reiksme` turi visas */ dalys?: { id: string; pav: string; rodyti: string; citata: string }[] }
export interface Signalas { id: string; tekstas: string; citata: string; svoris: 1 | 2 | 3 }
/** Tekstas dviprasmiškas arba prieštarauja pats sau: klausiame žmogaus, o ne spėjame. */
export interface Abejone { laukas: keyof Bustas; pav: string; klausimas: string; variantai: { pav: string; reiksme: Bustas[keyof Bustas]; /** Kas dar pasikeičia taip atsakius */ dar?: Partial<Bustas> }[]; citata: string }
export interface Isnarstyta { radimai: Radimas[]; abejones: Abejone[]; signalai: Signalas[]; /** Visas tekstas netinka arba suprastas tik iš dalies */ perspejimas?: { id: 'nuoma' | 'kalba'; tekstas: string } }

/** Mažosios raidės be nosinių ir varnelių, po vieną ženklą: vieta tekste nepasikeičia, todėl galime cituoti originalą. */
export const suvienodinti = (t: string) => [...t].map((c) => {
  if (/\s/.test(c)) return c === '\n' ? '\n' : ' '.repeat(c.length);
  if ('–—−‒'.includes(c)) return '-'; if (c === '²') return '2'; if ('“”„"'.includes(c)) return '"';
  const x = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return x.length === c.length ? x : c;
}).join('');

const SK = String.raw`\d{1,3}(?:[ .']\d{3})+(?![\d])(?:,\d{1,2})?|\d+(?:[.,]\d+)?`;
const EUR = String.raw`(?:€|eur\w*|eu\b)`, KART = String.raw`(tukst\w*\.?|t\.?(?=\s*(?:€|eur))|k\b(?!\.|\s*(?:amb|bt|but|b\b|arba|ar\b|i\b))|mln\.?)`;
const M2 = String.raw`(?:m2\b|kv\.?\s*\/?\s*m(?:etr\w*)?\b\.?|kvm\b|kvadr\w*\.?(?:\s+metr\w*)?|kv\b\.?)`;
const SILD = String.raw`(?:s[iy]ld\w*\.?)`;

/** „89 000“, „89.000“, „51,23“ */
export function skaiciuoti(s: string): number {
  const t = s.replace(/[ ']/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) return Number(t.replace(/\./g, '').replace(',', '.'));
  return Number(t.replace(',', '.'));
}

/** Kaimyno ar kito parduodamo buto kaina ir plotas mums trukdo: tas vietas užtušuojame, ilgis nepasikeičia. */
function beKitu(f: string, t: string): string {
  const slepti = (x: string, i: number, g: number) => x.slice(0, i) + x.slice(i, g).replace(/[^\n]/g, ' ') + x.slice(g);
  for (const m of f.matchAll(/\bkaimyn\w*(?:\s+\w+){0,7}\s+pardav(?:e|inej|iau)\w*[^,;\n]*|\bkaimyn(?!yst)\w*\s+parduod\w*[^,;\n]*/g)) f = slepti(f, m.index!, m.index! + m[0].length);
  for (const m of f.matchAll(/\b(?:tame\s+pac\w*\s+(?:nam|laiptin|projekt)\w*|taip\s+pat)\s+(?:dar\s+)?(?:turime|parduodam\w*|parduodu|siulom\w*|siulau)\b/g)) {
    const g = /[.!?](?=\s+\p{Lu}|\s*$)|\n|$/u.exec(t.slice(m.index))!.index; f = slepti(f, m.index!, m.index! + Math.min(g, 220));
  }
  // „Už tiek pat perkam 2 k. butą“, „keičiu … į 3 kambarių“, „domintų keitimas į 2 k. butą“ yra apie kitą būstą.
  for (const m of f.matchAll(/\b(?:perku|perkam|perkame|ieskau|ieskom\w*)\b[^.\n]*/g)) f = slepti(f, m.index!, m.index! + m[0].length);
  for (const m of f.matchAll(/\bkeiciu\b[^.\n]*?\bi\s+(?=(?:\d|vieno|dvieju|triju|keturiu)\s*k)[^.\n]*/g)) f = slepti(f, m.index! + m[0].search(/\bi\s+(?=(?:\d|vieno|dvieju|triju|keturiu)\s*k)/), m.index! + m[0].length);
  for (const m of f.matchAll(/\b(?:keitim\w*|keisci\w*|mainai|mainyci\w*)\s+(?:i|su)\b[^.\n]*/g)) f = slepti(f, m.index!, m.index! + m[0].length);
  return f;
}

/** „Butas ir garažas kartu už 87 000, atskirai butas 79 000“: dvi teisingos kainos, tik už skirtingą pirkinį. */
function dviKainos(f: string, kitos: number[]): { tik: number; kartu: number; kuo: string; i: number; g: number } | null {
  const PRB = '(?:garaz|parkavim|parking|sandeliuk|stovejim|aikstel)\\w*(?:\\s+viet\\w*)?', PR = `(garaz|parkavim|parking|sandeliuk|stovejim|aikstel)\\w*(?:\\s+viet\\w*)?(?:\\s*(?:\\bir\\b|\\+|,)\\s*${PRB})*`, UZ = '\\s*(?:kartu\\s*)?(?:uz|kaina|kainuoja|kainuotu|-|:)?\\s*', KN = '(\\d{2,3}(?:[ .]\\d{3})(?![\\d])|\\d{5,6}(?!\\d)|\\d{2,3}(?:[.,]\\d)?(?=\\s*(?:k\\b|tukst|t\\b)))\\s*(k\\b|tukst\\w*|t\\b)?(?!\\s*(?:m2|kv|km))';
  const rasti = (r: string[]) => { for (const x of r) for (const m of f.matchAll(new RegExp(x, 'g'))) { const k = m.length - 2, v = Math.round(skaiciuoti(m[k]) * (m[k + 1] ? 1000 : 1)); if (v >= 10000) return { v, i: m.index!, g: m.index! + m[0].trimEnd().length, kuo: k > 1 ? m[1] : undefined }; } return null; };
  const kartu = rasti([`\\b(?:but|nam)\\w*\\s*(?:\\bir\\b|\\bsu\\b|\\bkartu\\s+su\\b|\\+)\\s*(?:\\w+\\s+)?${PR}${UZ}${KN}`, `(?<!\\bbe )\\bsu\\s+(?:[a-z]+\\s+){0,3}?${PR}${UZ}${KN}`, `\\bkartu\\s*(?:uz|-|:)?\\s*${KN}`]);
  if (!kartu) return null;
  const t = rasti([`\\b(?:atskirai|tik|vien|pats)\\s+(?:pat[is]\\w*\\s+)?(?:but|nam)\\w*${UZ}${KN}`, `\\bbe\\s+(?:\\w+\\s+)?${PR}${UZ}${KN}`, `\\b(?:jei|jeigu)\\s+${PR}\\s+ne\\w+${UZ}${KN}`, `\\b(?:but|nam)(?:as|a|o)\\s*(?:atskirai\\s*)?(?:uz|kaina|-|:)?\\s*${KN}`]);
  const liko = [...new Set(kitos)].filter((v) => v !== kartu.v), tik = t?.v ?? (liko.length === 1 ? liko[0] : null);
  if (!tik || tik >= kartu.v || kartu.v > tik * 1.6) return null;
  const kuo = kartu.kuo ?? /garaz|parkavim|parking|sandeliuk|stovejim|aikstel/.exec(f)?.[0] ?? '';
  return { tik, kartu: kartu.v, kuo: kuo === 'garaz' ? 'garažu' : kuo === 'sandeliuk' ? 'sandėliuku' : kuo ? 'parkavimo vieta' : 'priklausiniais', i: Math.min(kartu.i, t?.i ?? kartu.i), g: Math.max(kartu.g, t?.g ?? kartu.g) };
}

/** „Reikės įsirengti valymo įrenginį“, „projekte numatytas siurblys“: to dar nėra. */
const beAteities = (f: string) => f.replace(/\b(?:planuojam\w*|reikes|reiks|turesite|teks|projekte\s+numatyt\w*)\b[^.;,\n]{0,70}/g, (x) => x.replace(/[^\n]/g, ' '));

/** Ilgi tarpai ir ženklų eilės šablonus sulėtina iki minučių, o prasmės neturi. */
const suspausti = (x: string) => x.slice(0, 20000).replace(/\r/g, '').replace(/[^\S\n]{4,}/g, '   ').replace(/[^\S\n]*\n\s*\n\s*/g, '\n\n').replace(/\S{61,}/g, (y) => y.replace(/;/g, '; ').replace(/\S{61,}/g, (z) => z.slice(0, 60)));
/** „Gręžinio nėra“, „matavimai neatlikti“, „bus pakeisti“: žodis yra, o daikto dar ne. */
// Tik toje pačioje eilutėje ir sakinyje: „Rūsio nėra“ virš „Gręžinys“ gręžinio nepaneigia.
const neigta = (f: string, m: { 0: string; index: number }) => /\b(?:nera|nebuvo|niekada|bus|neatlikt\w*|neiregistr\w*)\b/.test(m[0])
  || /\b(?:nera|neturi\w*|nebuvo|truksta|be)[^\S\n]+(?:\w+[^\S\n]+)?$/.test(f.slice(Math.max(0, m.index - 30), m.index))
  || (!/[.;\n]\s*$/.test(m[0]) && /^[^\S\n]*(?:dar[^\S\n]+|siuo[^\S\n]+metu[^\S\n]+|kol[^\S\n]+kas[^\S\n]+)?(?:nera|nebuvo|ne[^\S\n]+vis|neatlikt|neiregistr|neiform|nepadaryt|nepriv|nepajung|bus|reiketu|reikia|planuoj|numat)\w*/.test(f.slice(m.index + m[0].length, m.index + m[0].length + 45)));
const teigiama = (r: RegExp, f: string): RegExpExecArray | null => ([...f.matchAll(new RegExp(r.source, 'g'))] as RegExpExecArray[]).find((m) => !neigta(f, m)) ?? null;

type PriedoKas = 'yra' | 'reikia' | 'nereikia';
interface PriedoRadimas { id: Priedas; kas: PriedoKas; suma: number | null; /** Tik siūloma: ar pirks, žino tik žmogus */ galima: boolean; i: number; g: number }
const PRIEDU: [Priedas, RegExp][] = [
  ['virtuve', /\bvirtuv(?:es|in\w*)\s+(?:\w+\s+)?(?:bald\w*|komplekt\w*|irang\w*)|\bvirtuv(?:e|es|ei|ine)\b/g],
  ['parkavimas', /\b(?:(?:automobili\w*|masin\w*|pozemin\w*)\s+)?(?:parkavim|stovejim|parking|garaz)\w*\s+viet(?:a|os|ai|as|u)\b|\bviet(?:a|os|as)\s+(?:automobili\w*|masin\w*|(?:\w+\s+)?(?:garaze|parkinge|aikstel\w*))\b|\bparking(?:as|o|a)\b|\bparkavim(?:as|o|a)\b/g],
  ['sandeliukas', /\bsandeliuk(?:as|o|a|u|ai|us|ais)\b/g],
];
/**
 * Kas įeina į naujo buto kainą. Sprendžiame po vieną sakinio dalį: jei toje pačioje dalyje yra ir „įeina“, ir „perkama atskirai“,
 * arba skirtingos vietos sako skirtingai, nepildome nieko. `kainos` yra paties buto kainos, kad jų nepalaikytume priedo kaina.
 */
function priedaiTekste(f: string, t: string, kainos: number[]): PriedoRadimas[] {
  const NE = /\b(?:neiskaiciuo\w*|neieina|neitrauk\w*|nepriklauso)\b|\bnera\s+(?:i\s+(?:\w+\s+)?kain\w*\s+)?(?:iskaiciuo|itrauk)\w*|\bisskyrus\b|\b(?:perk|pard|mok|isig|isigy|siulom|kain)\w*\s+(?:\w+\s+)?(?:atskirai|papildomai)\b|\b(?:atskirai|papildomai)\s+(?:\w+\s+)?(?:perk|pard|mok|isig|siulom|uz|kain|kainuo)\w*|\b(?:atskirai|papildomai)\s*(?:[:\-]?\s*\d|[:.)]?\s*$)|^\W*(?:atskirai|papildomai)\s*:|\buz\s+(?:atskir|papildom)\w*|\bpapildom\w*\s+(?:kain|mokest|sum)\w*|\b(?:butin|reik|privalo|teks)\w*\s+(?:\w+\s+){0,2}(?:isigyti|pirkti|nusipirkti|isirengti|irengti)\b/;
  const GAL = /\bgalim\w*\s+(?:\w+\s+){0,4}?(?:isigyti|isigij\w*|pirkti|nusipirkti|prisipirkti|pirkim\w*)\b|\b(?:isigyti|nusipirkti|pirkti)\s+(?:\w+\s+){0,4}?galim\w*|\bneprivalom\w*|\bpageidauj\w*/;
  const TAIP = /\b(?:iskaiciuo\w*|ieina|itraukt\w*)\b|\bkainoje\b|\bpriklauso\b(?!\s+(?:nuo|bendrij|miest|kaimyn|savivald|namui))|\bdovan\w*|\bparduodam\w*\s+kartu\b|\bkartu\s+su\s+but\w*/;
  const TARP = /[^\s\w]+|\b(?:kuri\w*|ji|jis|jie|jos|jas|juos|ja|viska|viskas|visi|visos|abu|abi|abieji|galim\w*|butina|reikia|reikes|privalu|taip|pat|ir|yra|jau|tai|buto|bendra|bendr\w*|sia|kaina|kainos|i|uz|po|nuo|papildom\w*|atskir\w*|isigyti|pirkti|perkam\w*|parduodam\w*|eur\w*|tukst\w*|vnt|pvm|su|is|statytojo|kaip|\d+)\b/g;
  // Sakiniai; po „Papildomai:“ einantis sąrašas su brūkšneliais yra to paties sakinio dalis.
  const sak: [number, number][] = []; let nuo = 0, sar = false;
  for (const m of f.matchAll(/[.!?;](?=\s|$)|\n/g)) {
    const i = m.index!, po = f.slice(i + 1, i + 6);
    if (m[0] === '\n') { if (/:[^\S\n]*$/.test(f.slice(nuo, i))) sar = true; if (sar && /^\s*[-•*✔✓·+]/.test(po)) continue; sar = false; }
    else if (m[0] === '.' && !/^\s+["(•-]*[\p{Lu}\d]|^\s*$|^\s*\n/u.test(t.slice(i + 1, i + 8)) && /(?:\b(?:kv|m|nr|g|a|k|t|r|d|eur|tukst|vnt|aukst|pvz|sav|proc|kamb|apie|virt|autom)|€)$/.test(f.slice(Math.max(0, i - 7), i))) continue;
    else if (m[0] === '.' && /\b(?:kv|m|nr|g|a|tukst)$/.test(f.slice(Math.max(0, i - 5), i)) && /^\s*\d/.test(po)) continue;
    sak.push([nuo, i]); nuo = i + 1;
  }
  sak.push([nuo, f.length]);
  const v: PriedoRadimas[] = [];
  interface Dalis { i: number; g: number; x: string; d: { id: Priedas; i: number; g: number; z: string }[]; kas: PriedoKas | 'galima' | 'ginc' | null; liko: string }
  for (const [a, b] of sak) {
    if (!/virtuv|parkavim|parking|stovejim|sandeliuk|viet/.test(f.slice(a, b))) continue;
    const dal: Dalis[] = []; let p = a;
    const deti = (i: number, g: number) => {
      const x = f.slice(i, g).replace(/\bbe\s+(?:jokio\s+)?papildom\w*\s+(?:mokes|kain)\w*|\bnemokam\w*/g, (y) => 'ieina'.padEnd(y.length)); if (!x.trim()) return;
      const d = PRIEDU.flatMap(([id, r]) => [...x.matchAll(r)].map((m) => ({ id, i: m.index!, g: m.index! + m[0].length, z: m[0] }))).sort((q, w) => q.i - w.i);
      const gal = GAL.test(x), ne = NE.test(x), taip = TAIP.test(x.replace(new RegExp(NE.source, 'g'), ' ')) && !/\b(?:i|prie)\s+(?:\w+\s+){0,2}plot/.test(x), issk = /\bisskyrus\b/.test(x);
      const kas = gal && !taip ? 'galima' : (ne || gal) && taip && !issk ? 'ginc' : ne ? 'reikia' : taip ? 'yra' : null;
      dal.push({ i, g, x, d, kas, liko: x.replace(new RegExp(`${NE.source}|${TAIP.source}|${GAL.source}`, 'g'), ' ').replace(new RegExp(EUR, 'g'), ' ').replace(TARP, ' ').trim() });
    };
    for (const m of f.slice(a, b).matchAll(/,(?!\d)|\n|;|\s(?:o|bet|taciau)\s/g)) { deti(p, a + m.index!); p = a + m.index! + m[0].length; }
    deti(p, b);
    // „X įeina ir Y perkama atskirai“: dalijame ties „ir“, kai kiekviena pusė turi savo atsakymą.
    for (let k = dal.length - 1; k >= 0; k--) if (dal[k].kas === 'ginc') {
      const { i, x } = dal[k], m = /\s(?:ir|bei)\s/g; let y: RegExpExecArray | null;
      while ((y = m.exec(x))) { const n = dal.length; deti(i, i + y.index); deti(i + y.index + y[0].length, i + x.length); const nauji = dal.splice(n); if (nauji.length === 2 && nauji.every((z) => z.d.length && z.kas && z.kas !== 'ginc')) { dal.splice(k, 1, ...nauji); break; } }
    }
    let veda: Dalis | null = null;
    dal.forEach((s, k) => {
      const grynas = (z: Dalis) => z.d.length > 0 && !z.kas && z.x.trim().split(/\s+/).length <= 7 && !/\b(?:yra|turi|nera|be|reik\w*|parduod\w*|liek\w*)\b/.test(z.x);
      if (s.kas && !s.d.length) { veda = /^\W*(?:i\s+(?:\w+\s+){0,2}kain\w*|kainoje|papildomai|atskirai|uz\s+papildom)/.test(s.x) && !/pvm|mokes/.test(s.x) ? s : null; return; }
      if (s.kas && s.d.length) veda = /^\W*(?:i\s+(?:\w+\s+){0,2}kain\w*|kainoje|papildomai|atskirai|uz\s+papildom)/.test(s.x) ? s : null;
      if (!s.d.length) return;
      // Atsakymas kitoje sakinio dalyje: „…, perkami atskirai“ arba „parkavimo vieta, sandėliukas ir virtuvė į kainą neįeina“.
      let kas = s.kas, iki = s.g, nuoI = s.i, uzkas: Dalis | null = null;
      if (!kas) {
        let n = k + 1; while (dal[n] && (grynas(dal[n]) || (!dal[n].kas && !dal[n].d.length && /^\W*[\d ]+|^\W*$|^\s*\(?(?:nr|kieme|rusyje)\b/.test(dal[n].x)))) n++;
        const z = dal[n];
        if (z?.kas && !z.d.length && !z.liko) { uzkas = z; kas = z.kas; iki = z.g; }
        else if (z?.kas && z.d.length && grynas(s) && !veda && !/\b(?:perkam|parduodam|iskaiciuot|neiskaiciuot|itraukt)(?:a|as)\b/.test(z.x) && z.d[0].i < 25) { kas = z.kas; iki = z.g; }
        else if (veda && grynas(s)) { kas = veda.kas; nuoI = veda.i; }
      }
      s.d.forEach((o, j) => {
        const iki2 = s.d[j + 1]?.i ?? s.x.length, po = s.x.slice(o.g, iki2), pr = s.x.slice(0, o.i), kitas = s.d.some((y) => y.id !== o.id), bald = /bald|komplekt|irang/.test(o.z), V = o.id === 'virtuve';
        if (/\bnuom|\/\s*men|\bper\s+men|\bkaimyn/.test(s.x)) return;
        const kr = new RegExp(String.raw`(?<![\d.,])(${SK})\s*(?:${KART}\s*${EUR}|(tukst\w*)|${EUR})(?!\s*(?:\/|uz\s+(?:1\s*)?(?:m2|kv)|per))`, 'g');
        const imti = (x: string) => [...x.matchAll(kr)].map((m) => ({ v: Math.round(skaiciuoti(m[1]) * (m[2] ?? m[3] ? 1000 : 1)), pr: x.slice(0, m.index), po: x.slice(m.index! + m[0].length) })).filter((m) => m.v >= 300 && m.v <= 80000 && !kainos.some((y) => y === m.v || m.v > y / 2));
        let sm = imti(po); if (!sm.length && !kitas) { const w = imti(pr).filter((m) => /^\s*(?:uz\s*)?(?:\w+\s+)?$/.test(m.po)); if (w.length && /\b(?:papildom|atskir)\w*|\buz\b/.test(s.x)) sm = w; }
        if (!sm.length && uzkas && s.d.length === 1) sm = imti(uzkas.x);
        const kita = dal[k + 1]; if (!sm.length && s.d.length === 1 && (s.kas === 'reikia' || s.kas === 'galima') && kita && !kita.d.length && !kita.liko) { sm = imti(kita.x); if (sm.length) iki = kita.g; }
        const bendra = kitas && (j < s.d.length - 1 ? !sm.length : s.d.slice(0, -1).some((y, q) => !imti(s.x.slice(y.g, s.d[q + 1].i)).length)); // „vieta ir sandėliukas – 20 000 €“
        const suma = sm.length === 1 && !bendra && !/\b(?:nuo|po|iki|apie)\s*$/.test(sm[0].pr) && !/^\s*(?:-|iki\b)/.test(sm[0].po) ? sm[0].v : null;
        const be = /\b(?:be|nera|neturi)\s+(?:\w+\s+)?$/.test(pr), ne = /^\s*:?\s*(?:(?:dar|deja|butui|prie\s+buto)\s+)?nera\b(?!\s+(?:i\b|iskaic|itrauk|privalom|butin|mokam|problem))/.test(po);
        let k2: Dalis['kas'] = s.kas ?? kas;
        if (be || ne) {
          if (s.kas === 'ginc' || s.kas === 'galima') return;
          if (V) { if (!bald && /\b(?:svetain|kambar|plot|zon)/.test(pr)) return; k2 = 'reikia'; }
          else if (s.kas !== 'reikia') k2 = be && /\bkain/.test(s.x) ? 'reikia' : /\b(?:be)\s+(?:\w+\s+)?$/.test(pr) && !/^(?:\w+\s+)*\w*(?:o|os|u)$/.test(o.z) ? null : 'nereikia';
        } else if (!k2 || (!s.kas && kas === 'yra' && sm.length)) {
          const su = /\bsu\s+(?:\w+\s+){0,2}$/.exec(pr);
          if (V) {
            const neg = /\b(?:bus|galim\w*|planuoj\w*|numat\w*|pagal|neirengt\w*|sen\w*)\b/.test(s.x);
            if (sm.length) k2 = bald ? 'reikia' : k2 && null;
            else if (!neg && ((bald && (su || /\b(?:liek|paliek)\w*|\b(?:irengt|sumontuot)(?:as|i|a)\b/.test(s.x))) || /\birengta\w*\s+(?:\w+\s+)?$/.test(pr) || (/^\s+(?:(?:yra|pilnai|jau|moderniai|naujai)\s+){0,2}irengta\b/.test(po) && /virtuve$/.test(o.z)))) k2 = 'yra';
          } else if (sm.length || (/^\s+(?:ir|bei|su)\s+$/.test(po) && j === s.d.length - 2 && imti(s.x.slice(s.d[j + 1].g)).length)) k2 = 'reikia';
          // „Uždaras kiemas su parkavimo vieta“ yra apie namą, „parduodamas su sandėliuku“ apie pirkinį.
          else if (su && /viet[ao]$|sandeliuku$/.test(o.z + (/^\w+/.exec(po)?.[0] ?? '')) && !/\b(?:nam|kiem|kvartal|teritor|projekt|aikstel|rus|laiptin|galimyb|pastat)\w*/.test(pr)) k2 = 'yra';
        }
        if (k2 && k2 !== 'ginc' && V && !bald && !be && !ne && /\bplot|\bm2|\bkv\b|\bsvetain/.test(s.x)) return;
        if (!k2 || k2 === 'ginc') return;
        const galima = k2 === 'galima'; v.push({ id: o.id, kas: galima ? 'reikia' : (k2 as PriedoKas), suma: k2 === 'reikia' || galima ? suma : null, galima, i: nuoI, g: iki });
      });
    });
  }
  return PRIEDU.flatMap(([id]) => {
    const r = v.filter((x) => x.id === id); if (!r.length || new Set(r.map((x) => x.kas)).size > 1) return [];
    const s = [...new Set(r.flatMap((x) => (x.suma ? [x.suma] : [])))], x = r.find((y) => y.suma) ?? r[0];
    return [{ ...x, suma: s.length === 1 ? s[0] : null, galima: r.some((y) => y.galima) }];
  });
}

/** „Garažas mūrinis“, „ūkinis pastatas (akmens mūro)“ nėra būsto sienos. */
const beUkiniu = (f: string) => f.replace(/\b(?:garaz\w*|ukin\w*\s+pastat\w*|tvart\w*|pirt\w*|sandeliuk\w*|dirbtuv\w*)\s*\(?\s*(?:\w+\s+)?(?:mur|medin|blok|karkas)\w*(?!\w*\s+nam)/g, (x) => ' '.repeat(x.length));

interface Vieta { v: number; i: number; g: number; m: RegExpExecArray }
const lt = (n: number) => String(n).replace('.', ',');

export function isnarstyti(tekstas: string, siemet = new Date().getFullYear()): Isnarstyta {
  const t = suspausti(tekstas), f = beKitu(suvienodinti(t), t).replace(/(?<=\d\s*)\(\s*(?:gyv\w*\.?\s*(?:plot\w*\s*)?)?\d{1,3}(?:[.,]\d{1,2})?\s*\)(?=\s*(?:m2|m²|kv))/g, (x) => ' '.repeat(x.length)) // „bendras 71,20 (gyv. 44,1) m²“
    .replace(/\bpradin\w*(?=\s+(?:pardavimo\s+)?kaina)/g, (x, i: number, v: string) => (/\baukcion|\bvarzytyn/.test(v) ? ' '.repeat(x.length) : x)); // aukcione pradinė kaina nėra sena kaina
  const radimai: Radimas[] = [], abejones: Abejone[] = [];
  const cit = (i: number, g: number) => t.slice(i, g).replace(/\s+/g, ' ').trim();
  const c = (m: RegExpExecArray) => cit(m.index, m.index + m[0].length);
  const deti = (laukas: keyof Bustas, pav: string, reiksme: Radimas['reiksme'], rodyti: string, citata: string) => { radimai.push({ laukas, pav, reiksme, rodyti, citata }); };
  const klausti = (laukas: keyof Bustas, pav: string, klausimas: string, variantai: Abejone['variantai'], citata: string) => { abejones.push({ laukas, pav, klausimas, variantai, citata }); };
  const visi = (r: string) => [...f.matchAll(new RegExp(r, 'g'))] as RegExpExecArray[];
  const yra = (r: RegExp) => r.exec(f);
  const pries = (i: number, n = 45) => f.slice(Math.max(0, i - n), i), po = (i: number, n = 45) => f.slice(i, i + n);
  const skirtingi = <T extends { v: unknown }>(x: T[]) => x.filter((a, k) => x.findIndex((b) => b.v === a.v) === k);

  // ---------- Tipas ----------
  const NAMAS = /\b(?:kotedz\w*|sublokuot\w*\s+nam\w*|(?:dvieju|triju|keturiu|[2-4])\s+but\w*\s+nam(?:as|a)\b|sodyb\w*|vienkiem\w*|sod\w*\s+nam\w*|sod[ao]s?\s+(?:su|ir)\s+\w*\s*nam\w*|namel\w*|puse\s+(?:\w+\s+)?namo|namo\s+(?:dal\w*|puse)|\d\s*\/\s*\d+\s*(?:\w+\s+){0,2}nam[oa]s?\b|(?:parduod\w*|siulo\w*|keic\w*)[^.\n]{0,60}?\bnam(?:as|a|uk\w*)\b)/, BUTAS = /\bloft\w*|\bstudij\w*|\bapartament\w*|\bbut(?:as|a|o|e|uk\w*|ai|ui)\b|\bbut\.|\bbt\b|\bk\.?\s?b\b\.?/;
  const nm = NAMAS.exec(f), bt = BUTAS.exec(f), nv = /\bnam(?:as|a|ai)\b(?!\s+(?:ne)?(?:renovuot|modernizuot))/.exec(f);
  const aukstoPora = new RegExp(String.raw`(?<![\d.,/+-])(\d{1,2})[ \t]*(?:a\b\.?|auk\w*\.?)?[ \t]*(?:\/|\(?\bis\s*)[ \t]*(\d{1,2})(?![\d/]|[.,]\d)(?![ \t]*(?:\w+[ \t]+)?keli(?:o|as)\b|[ \t]*(?:(?<!\bis\s*\d{1,2}[ \t]*)nam[oa]|but|dal|sklyp|kv|m2|eur|€|d\b|val|kambar))`, 'g');
  const poros = ([...f.matchAll(aukstoPora)] as RegExpExecArray[]).filter((m) => +m[1] >= 1 && +m[1] <= +m[2] && +m[2] <= 40);
  poros.push(...([...f.matchAll(/(?<![\d.,/])(\d{1,2})[ \t]*auks\w*\.?,?[ \t]*(\d{1,2})[ \t]*(?:a\b\.?|auks\w*\.?)[ \t]+nam(?:e|as)\b/g)] as RegExpExecArray[]).filter((m) => +m[1] >= 1 && +m[1] <= +m[2] && +m[2] <= 40)); // „1 aukšt., 5 a. name“
  let tipas: Bustas['tipas'] | null = null;
  // Skelbimas prasideda žodžiu „Namas“ ir turi sklypą: vėliau minimas „butas“ yra apie ką kita.
  const namasPirmas = !!nv && nv.index < 25 && !poros.length && (!bt || nv.index < bt.index) && /\bsklyp|\bar(?:ai|u|us)\b|\bsulin|\bseptik/.test(f), daugButu = !!nm && /\bbut\w*\s+nam/.test(nm[0]) && !!bt && bt.index >= nm.index;
  // „Parduodamas butas blokiniame name“: žodis „butas“ stovi pirmas arba tarp „parduodamas“ ir „namas“.
  if (bt && !namasPirmas && !daugButu && (!nm || bt.index <= nm.index + nm[0].length)) { tipas = 'butas'; deti('tipas', 'Tipas', 'butas', 'Butas', c(bt)); }
  else if (nm || (nv && !poros.length)) { tipas = 'namas'; deti('tipas', 'Tipas', 'namas', 'Namas', c((nm ?? nv)!)); }

  // ---------- Kaina ----------
  const neKaina = new RegExp(String.raw`^\s*(?:\/|uz|per)\s*(?:1\s*)?(?:m2|kv|a\b|ar[au]|men|met)`), KITKAM = /(?:(?<!\b(?:su|be) (?:[a-z]+ ){0,4}|\+ ?)(?:garaz|parkavim|parking|aikstel|sandeliuk|stovejim)|papildom|param[ao]|kompensac|subsid|dotac|uz\s+renovacij|finansuo|lengvat|avans|rankpinig|rezervac|(?<!\bis)nuom|skol|saskait|paskol|likut|kainav|investuot|priemok|imok|komis|vertint|vertinim|\bverte|mokestin|isleist|isleid|samat|virtuves? bald)\w*(?![^.;\n]*(?:\bkain|\b(?:butas|buta|butui|namas|nama)\s*(?:uz\s*)?[:\-]?\s*$))[^.;\n]{0,45}$/;
  const kv: (Vieta & { sena: boolean; dabar: boolean; nuo: boolean })[] = [];
  const kaina = (m: RegExpExecArray, sk: string, kart: string | undefined) => {
    if (/^\d{2,3}(?:,\d{3})+$/.test(sk)) sk = sk.replace(/,/g, ''); // „€134,000“
    const v = Math.round(skaiciuoti(sk) * (kart ? (kart.startsWith('m') ? 1e6 : 1000) : 1)), i = m.index, g = i + m[0].length;
    if (v < 3000 || v > 5e6 || neKaina.test(po(g)) || kv.some((x) => i < x.g && g > x.i)) return;
    const p = pries(i, 60);
    if (KITKAM.test(p) || /(?:garaz|parkavim|sandeliuk|stovejim|aikstel|viet)(?:o|io|os|es)\s+(?:viet\w*\s+)?kain\w*\s*[:\-]?\s*$/.test(p) || /^[ \t]*(?:uz|-|\(|\+)?[ \t]*(?:parkavim|garaz|sandeliuk)|^[ \t]*(?:papildom|atskirai)/.test(v >= 30000 ? po(g).replace(/^\s*\+.*/s, '') : po(g)) // „160 000 € + parkavimo vieta 12 000 €“: pirmoji yra buto kaina
      || (v < 30000 && (/[\d ](?:€|eur\w*)\s*\+\s*(?:\w+\s+){1,4}[-:]?\s*$/.test(p) || /(?<!\bsu\s+(?:\w+\s+)?)\bvirtuv(?:e|es\s+\w+)\s*[-:]?\s*$/.test(p)))) { kitos.push(m); return; }
    kv.push({ v, i, g, m, sena: /^\s*(?:→|➡|⇒|[-=]+>)/.test(po(g)) || /(?:sen(?:a|oji)|pradine|pirmine)\s+kaina\s*[:\-]?\s*$/.test(p) || /(?:\bbuv(?:o|us\w*)|ankstesn\w*|sen(?:a|oji)\s+kaina|(?:pradin|pirmin)e\s+kaina|(?:sumazin|nupigin|nuleist)\w*\s+nuo|\bpries\s+(?:\w+\s+){1,2}pras\w*)[^\d.;\n]{0,15}$/.test(p), dabar: /(?:dabar|nauj(?:a|oji)\s+kaina|\bnaujoji|akcij\w*)[^\d.;\n]{0,15}$/.test(p) || /(?:(?:sumazin|nupigin|nuleist|atpigin|krito|mazinam)\w*[^.;\n]*|\bnuo\s[^.;\n]*)\biki[^\d.;\n]{0,15}$/.test(p), nuo: /\bnuo\s*$/.test(p) || /\bnuo\s+[\d ]/.test(m[0]) });
  };
  const kitos: RegExpExecArray[] = [];
  for (const m of visi(String.raw`(?<![\d.,])(${SK})\s*${KART}?\s*${EUR}`)) kaina(m, m[1], m[2]);
  for (const m of visi(String.raw`€\s*(\d{2,3}(?:,\d{3})+(?!\d)|${SK})\s*${KART}?`)) kaina(m, m[1], m[2]);
  for (const m of visi(String.raw`\bkain\w*\s*(?:(?:tik|yra|nuo|galutine|buvo)\s*)*[:\-]?\s*(${SK})\s*${KART}?(?!\s*(?:${M2}|k\w*mb|a\b))`)) kaina(m, m[1], m[2]);
  for (const m of visi(String.raw`(?<![\d.,])(${SK})\s*(tukst\w*\.?|k\b(?!\.|\s*(?:amb|bt|but|b\b|arba|ar\b|i\b)))`)) kaina(m, m[1], m[2]);
  // „prašau 68t“, „26t.“: tūkstančiai be valiutos.
  for (const m of visi(String.raw`(?<![\d.,/])(\d{2,3}(?:[.,]\d)?)\s?(t)\b(?!\s*(?:svor|keliam|traktor))`)) kaina(m, m[1], m[2]);
  if (!kv.length) for (const m of visi(String.raw`(?<![\d.,+\-]|\d )(\d{5,6}|\d{2,3}[ .]\d{3})(?![\d]|[.,]\d| \d|\s*(?:${M2}|km|vnt|a\b))`)) kaina(m, m[1], undefined);
  // „Garažas mūrinis, 18 m², kaina 9 000 €“ šalia buto kainos.
  for (let k = kv.length - 1; k >= 0 && kv.length > 1; k--) { const s = pries(kv[k].i, 60).split(/[.;\n]/).pop()!; if (/\b(?:garaz|sandeliuk|parkavim)/.test(s) && !/\b(?:su|be|ir)\s|\+|\bbut|\bnam/.test(s)) kitos.push(...kv.splice(k, 1).map((x) => x.m)); }
  // „Kaina sumažinta 10 000 €“ yra nuolaida, jei šalia yra gerokai didesnė kaina.
  for (let k = kv.length - 1; k >= 0; k--) if (/(?:sumaz[ie][nj]|nupigin|nuleist|atpig[io])\w*\s*(?:net\s+)?$/.test(pries(kv[k].i)) && kv.some((y) => y.v > 3 * kv[k].v)) kv.splice(k, 1);
  // „Iš viso 5 400 €“ ar „įrengimas dar 35 000 €“ šalia aiškiai pavadintos kainos nėra kita kaina.
  const vardine = kv.filter((x) => !x.sena && (/^kain/.test(x.m[0]) || /\b(?:kaina|prasom\w*|prasau|parduod\w*\s+uz)[^.;\n\d]{0,20}$/.test(pries(x.i)))), riba = vardine.length ? 0.3 * Math.max(...vardine.map((x) => x.v)) : 0;
  const galioja = kv.filter((x) => !x.sena && (vardine.includes(x) || x.v >= riba)), aiski = galioja.filter((x) => x.dabar), suPvm = skirtingi(galioja.filter((x) => /\bsu\s+pvm\s*[:\-]?\s*$/.test(pries(x.i)) || /^\s*\(?(?:su|iskaitant|imtinai\s+su)\s+pvm/.test(po(x.g)))), pvmAiskus = suPvm.length === 1 && galioja.length > 1, kand = pvmAiskus ? suPvm : skirtingi(aiski.length === 1 && kv.length > 1 ? aiski : galioja.length ? galioja : []);
  const e = (n: number) => `${n.toLocaleString('lt-LT')} €`;
  const pvm = yra(/(?:\+|\bplius)\s*(?:21\s*%\s*)?pvm|\bbe\s+pvm|pvm\s+(?:neiskaiciuot|nera\s+iskaiciuot)\w*/);
  const m2k = visi(String.raw`(?<![\d.,])(${SK})\s*${EUR}\s*(?:\/|uz|per)\s*(?:1\s*)?(?:m2|kv)`)[0];
  const suKuo = (x: Vieta) => { const m = /\bsu\s+(?:\w+\s+)?(?:garaz|sandel|parking|parkavim|baldais|rus|vieta|aikstel)\w*(?=[^.;,\d\n]{0,14}$)/.exec(pries(x.i, 40)); return m ? ` ${cit(x.i - Math.min(40, x.i) + m.index, x.i - Math.min(40, x.i) + m.index + m[0].length)}` : ''; };
  const dvi_ = dviKainos(f, kand.some((x) => x.dabar) ? [] : kand.map((x) => x.v));
  if (dvi_) klausti('kaina', 'Kaina', 'Ką perkate?', [{ pav: `Tik ${tipas === 'namas' ? 'namą' : 'butą'}, ${e(dvi_.tik)}`, reiksme: dvi_.tik, dar: { objektai: null } }, { pav: `Kartu su ${dvi_.kuo}, ${e(dvi_.kartu)}`, reiksme: dvi_.kartu, dar: { objektai: tipas === 'namas' ? 3 : 2 } }, ...kand.filter((x) => x.v !== dvi_.tik && x.v !== dvi_.kartu).slice(0, 2).map((x) => ({ pav: `Kita kaina skelbime, ${e(x.v)}`, reiksme: x.v }))], cit(dvi_.i, dvi_.g));
  else if (kand.length === 1 && pvm && !pvmAiskus) { const v = kand[0].v; klausti('kaina', 'Kaina', 'Ar prie kainos reikia pridėti PVM?', [{ pav: `Taip, mokėčiau ${e(Math.round(v * 1.21))}`, reiksme: Math.round(v * 1.21) }, { pav: `Ne, galutinė kaina ${e(v)}`, reiksme: v }], cit(kand[0].i, Math.max(kand[0].g, pvm.index + pvm[0].length))); }
  else if (kand.length === 1) deti('kaina', 'Kaina', kand[0].v, e(kand[0].v), cit(kand[0].i, kand[0].g));
  else if (kand.length > 1) klausti('kaina', 'Kaina', 'Skelbime kelios kainos. Kurią imti?', kand.slice(0, 4).map((x) => ({ pav: `${e(x.v)}${suKuo(x)}`, reiksme: x.v })), kand.slice(0, 3).map((x) => cit(x.i, x.g)).join('“ ir „'));

  // ---------- Plotas ----------
  const KITAS = '(?:balkon|teras|sandel|rusy|rusio|lodz|lozi|garaz|ukin|pirt|kluon|tvart|darzin|sklyp|zem(?:e|es|ės)?\\b|kiem|virtuv|svetain|miegam|kambario\\s+plot|voni|pagalbin|gyvenam\\w*(?!\\w*\\s+nam)|siltnam|palep|pavesin|dirbtuv|priestat|stogin)';
  const priesKitas = new RegExp(`${KITAS}\\w*[^\\d\\n;.,]{0,24}$`), poKitas = new RegExp(`^ *(?:ploto\\s+|dydzio\\s+)?${KITAS}`);
  const lentele = new RegExp(`${KITAS}\\w*\\s+plotas\\s*[:\\-]?\\s*$`);
  const pv: Vieta[] = [], bendri: Vieta[] = [], gyv: Vieta[] = [], savi: Vieta[] = [], galbut: Vieta[] = [];
  const dalisF = yra(/\bvis(?:as|o)\s+nam\w*|\d\s*\/\s*\d\s*(?:nam|dal)/);
  let pora: { a: number; b: number; m: RegExpExecArray } | null = null;
  const uzimta: [number, number][] = [];
  for (const m of visi(String.raw`(?<![\d.,/])(${SK})\s*\/\s*(${SK})(?:\s*\/\s*(${SK}))?\s*${M2}`)) {
    const a = skaiciuoti(m[1]), b = skaiciuoti(m[2]); if (a < 10 || a > 2000) continue;
    uzimta.push([m.index, m.index + m[0].length]);
    if (/\bkambari\w*(?:\s+\w+)?\s*[:\-(]?\s*$/.test(pries(m.index))) continue;
    if (m[3] || /bendr\w*\s*(?:\/|ir)\s*gyv/.test(pries(m.index))) bendri.push({ v: a, i: m.index, g: m.index + m[0].length, m }); else pora = { a, b, m };
  }
  for (const m of [...visi(String.raw`(?<![\d.,/])(${SK})\s*${M2}`), ...visi(String.raw`\bplotas\s*(?:\(\s*m2\s*\)|,\s*m2)?\s*[:\-]?\s*(${SK})(?![\d]|\s*(?:a\b|ar|ha\b|${M2}))`)]) {
    const v = skaiciuoti(m[1]), i = m.index, g = i + m[0].length;
    if (v < 10 || v > 2000 || uzimta.some(([a, b]) => i < b && g > a)) continue;
    uzimta.push([i, g]);
    const p = pries(i), x = { v, i, g, m };
    if (/^[^.\n]{0,6}\(?\s*(?:i\s+)?(?:bendra\w*\s+)?(?:plota\w*\s+)?(?:neieina|neiskaic)/.test(po(g))) continue;
    if (/(?:daliai\s+tenka|jusu\s+dal\w*(?:\s+plot\w*)?|parduodam\w*\s+dal\w*(?:\s+plot\w*)?)[^\d.;\n]{0,14}$/.test(p)) savi.push(x);
    else if (/bendr\w*(?:\s+(?:nam|but)\w*)?(?:\s+plot\w*)?\s*[:\-]?\s*(?:yra\s*|apie\s*)?$/.test(p) || /^\s*bendr|^\s*ploto\s+(?:\w+\s+)?(?:but|nam|kotedz)/.test(po(g)) || (/(?:^|\n)\s*(?:namo\s+|buto\s+|busto\s+)?plotas\s*[:\-]?\s*$/.test(p) || /^plotas\s*[:\-]/.test(m[0]) && /(?:^|\n)\s*$/.test(p))) bendri.push(x);
    else if (/gyvenam\w*(?:\s+plot\w*)?\s*[:\-]?\s*$/.test(p)) gyv.push(x);
    else if (!priesKitas.test(p) && !lentele.test(p)) (poKitas.test(po(g)) ? galbut : pv).push(x);
  }
  // „49kv. vonia ir wc atskirai“: jei kito ploto nėra, tai buto plotas.
  if (!pv.length && !bendri.length && !gyv.length && !pora && galbut.length === 1 && galbut[0].v >= 16 && galbut[0].v < 400) pv.push(galbut[0]);
  // „51,3 m²“ ir „51 kv.“ yra tas pats plotas, tik suapvalintas.
  const didz = Math.max(...pv.map((x) => x.v)), antr = Math.max(0, ...pv.filter((x) => x.v !== didz).map((x) => x.v));
  // Antraštėje 186 m², o lentelėje 168 m²: tai prieštaravimas. Šalia didelio ploto minimi kambariai: ne.
  if (bendri.length && !savi.length && !dalisF) bendri.push(...pv.filter((x) => x.i < 160 && x.v > 25 && bendri.every((y) => Math.abs(y.v - x.v) >= 1 && x.v > y.v && x.v < 2 * y.v)));
  else if (!bendri.length && didz >= 25 && antr && didz >= 2 * antr && !dalisF) bendri.push(...pv.filter((x) => x.v === didz));
  const pk = skirtingi(savi.length ? savi : bendri.length ? bendri : pv).filter((x, _, v) => !v.some((y) => y !== x && Number.isInteger(x.v) && !Number.isInteger(y.v) && Math.abs(x.v - y.v) < 1));
  if (!bendri.length && pora && !pv.length) klausti('plotas', 'Plotas', 'Nurodyti du plotai. Kuris yra bendras būsto plotas?', [pora.a, pora.b].map((v) => ({ pav: `${lt(v)} m²`, reiksme: v })), c(pora.m));
  else if (pk.length === 1 && /^\s*(?:kartu\s+|iskaitant\s+|imtinai\s+)(?:su\s+)?(?:balkon|rusi|teras|lodz|sandel|garaz)/.test(po(pk[0].g))) klausti('plotas', 'Plotas', 'Į šį plotą įeina balkonas ar rūsys. Koks paties būsto plotas?', [{ pav: `Imti ${lt(pk[0].v)} m²`, reiksme: pk[0].v }], cit(pk[0].i, pk[0].g + 26));
  else if (pk.length === 1) deti('plotas', 'Plotas', pk[0].v, `${lt(pk[0].v)} m²`, cit(pk[0].i, pk[0].g));
  else if (pk.length > 1) klausti('plotas', 'Plotas', 'Skelbime skirtingi plotai. Kuris yra bendras būsto plotas?', pk.slice(0, 4).map((x) => ({ pav: `${lt(x.v)} m²`, reiksme: x.v })), pk.slice(0, 3).map((x) => cit(x.i, x.g)).join('“ ir „'));
  else if (gyv.length) klausti('plotas', 'Plotas', 'Nurodytas tik gyvenamasis plotas. Koks bendras?', [{ pav: `Toks pat, ${lt(gyv[0].v)} m²`, reiksme: gyv[0].v }], cit(gyv[0].i, gyv[0].g));
  if (!kand.length && m2k) {
    const p = radimai.find((x) => x.laukas === 'plotas'), v = p ? Math.round(skaiciuoti(m2k[1]) * (p.reiksme as number)) : 0;
    klausti('kaina', 'Kaina', 'Nurodyta tik kvadratinio metro kaina. Kokia visa suma?', v ? [{ pav: `Pagal plotą ${e(v)}`, reiksme: v }] : [], c(m2k));
  }

  // ---------- Statybos metai ----------
  const MT = String.raw`(1[89]\d\d|20[0-4]\d)`, tinka = (n: number) => n <= siemet + 4;
  const NES = /(?:renov|modern|remont|keist|pakeit|perdengt|apsiltint|atnaujin|sutvark|rekonstr|irengt|nauj\w*\s+nuo|sertifikat|numatyt|planuoj|darbai|laisv|perdav|uzdengt|galioja|langai|katil\w*|prade\w*)\w*[^\d.;\n]{0,22}$|(?<!\bstovi\s+)\b(?:nuo|iki)\b[^\d.,;\n]{0,14}$|\b(?:pirt|garaz|dirbtuv|ukin|teras|pavesin|siltnam|tvart|sandel)\w*\s*[(,]?\s*(?:\w+\s+)?$|\bnauj(?:as|a|i|os|us|a)\s+(?:stog|lang|katil|elektr|vamzd|santech|dur|fasad|instal|sildym)\w*[^\d.;\n]{0,15}$|\b(?:stogas|elektra|santechnika|instaliacija)\s*[-(,]?\s*$/;
  const NES2 = /^\s*(?:m\b\.?|metais|metu)?\s*,?\s*(?:renov|remont|atnauj|modern|rekonstr|apsilt|keist|pakeist|perdeng|suremont|sutvark|pavasar|ruden|vasar|ziem|sausi|vasari|kov[oa]|baland|geguz|birz|liep[oa]|rugp|rugs|spal|lapkri|gruod)/;
  const dvi = visi(String.raw`(?<!\d)${MT}\s*\/\s*${MT}(?!\d)`)[0], pradeta = yra(new RegExp(String.raw`statyb\w*\s+prad\w*\s*[:\-]?\s*${MT}`));
  const stipr: Vieta[] = [], silpn: Vieta[] = [];
  const met = (x: Vieta[], r: string) => { for (const m of visi(r)) { const k = m[0].indexOf(m[1]), i = m.index + k; if (tinka(+m[1]) && (/^\s*(?:m\b\.?|metu)?\s*(?:statyb|pastatyt)/.test(po(i + 4)) || !NES.test(pries(i, 40))) && !/(?<!statyt?|statyto?)\b(?!pastat|statyt)\w{3,}t(?:as|a|i|os|ai)\s*$/.test(pries(i, 25)) && (k > 4 || !NES2.test(po(i + 4, 30)))) x.push({ v: +m[1], i: m.index, g: m.index + m[0].length, m }); } };
  met(stipr, String.raw`(?<!\w)(?:pa)?stat(?:yt|yb|ym)\w*\s*(?:metai|pabaiga|m\.)?\s*[:\-]?\s*${MT}(?!\d)`);
  met(stipr, String.raw`(?<!\d)${MT}\s*(?:m\b\.?|metu|metais|metai)?\s*(?:statyb|statyt|pastatyt|st\b)(?!\w*\s+(?:\w+\s+)?(?:pirt|garaz|ukin|teras|pavesin|siltnam|tvart|sandel|klet|priestat))`);
  for (const m of visi(String.raw`\bstatyb\w*\s+(?:\w+\s+)?(?:uz|pa)?baigt\w*\s*[:\-]?\s*${MT}(?!\d)`)) if (tinka(+m[1])) stipr.push({ v: +m[1], i: m.index, g: m.index + m[0].length, m });
  met(stipr, String.raw`(?<!\d)${MT}\s*(?:m\b\.?|metu)\s*(?:\w+\s+){0,3}nam(?:as|e|o)\b`);
  met(stipr, String.raw`\bmetai\s*[:\-]\s*${MT}(?!\d|\s*(?:m\b\.?)?\s*(?:renov|rekonstr|modern))`);
  met(stipr, String.raw`(?:^|\n)\s*metai\s+${MT}(?=\s*(?:\n|$))`);
  met(stipr, String.raw`\bmetai(?:\s*\n\s*| {2,}|\t+)${MT}(?!\d|\s*(?:m\b\.?)?\s*(?:renov|rekonstr|modern))`);
  for (const m of visi(String.raw`(?<![\d.,])([3-9]\d)\s*(?:m\.?|metu|-?uju)\s*statyb\w*`)) stipr.push({ v: 1900 + +m[1], i: m.index, g: m.index + m[0].length, m });
  for (const m of visi(String.raw`\bnam(?:as|e|o)\s+(?:\w+\s+)?([3-9]\d)\s?m\b(?!\.?\s*(?:nuo|iki|ploto))`)) silpn.push({ v: 1900 + +m[1], i: m.index, g: m.index + m[0].length, m });
  met(stipr, String.raw`\bmuras\s+${MT}(?!\d)`);
  met(silpn, String.raw`(?<![\d/])${MT}\s*-?(?:uju\s+|aisiais\s+)?(?:m\b|metu|metais|metai)`);
  met(silpn, String.raw`(?<=[,;\n(]\s?)${MT}(?=\s*(?:[,;.\n)]|$))`);
  const mk = skirtingi(stipr.length ? stipr : silpn);
  if (dvi && !stipr.length) {
    klausti('metai', 'Statybos metai', `Skelbime „${dvi[1]}/${dvi[2]}“. Kada pastatytas?`, [dvi[1], dvi[2]].map((v) => ({ pav: `${v} m.`, reiksme: +v })), c(dvi));
    if (tipas !== 'namas') klausti('renovuotas', 'Renovacija', `Ar ${dvi[2]} m. renovuotas visas namas?`, RENOV, c(dvi));
  } else if (pradeta && !stipr.length) klausti('metai', 'Statybos metai', 'Statyba pradėta, bet nebaigta. Kuriuos metus rašyti?', [{ pav: `${pradeta[1]} m., pradžia`, reiksme: +pradeta[1] }], c(pradeta));
  else if (mk.length === 1) deti('metai', 'Statybos metai', mk[0].v, String(mk[0].v), cit(mk[0].i, mk[0].g));
  else if (mk.length > 1) klausti('metai', 'Statybos metai', 'Skelbime keli metai. Kada pastatytas?', mk.slice(0, 4).map((x) => ({ pav: `${x.v} m.`, reiksme: x.v })), mk.slice(0, 3).map((x) => cit(x.i, x.g)).join('“ ir „'));

  const karas = !mk.length && !dvi && !pradeta && yra(/\b(?:pries|po)\s*kar(?:a|o|ui|u|ini\w*)\b|\btarpukar\w*|\b(?:pries|po)kari\w*/);
  if (karas) klausti('metai', 'Statybos metai', 'Tikslių metų skelbimas nesako. Kokius imti skaičiavimui?', [{ pav: 'Prieš karą, imti 1938 m.', reiksme: 1938 }, { pav: 'Po karo, imti 1950 m.', reiksme: 1950 }].filter((x) => /^tarp/.test(karas[0]) || (x.reiksme === 1938) === /^pries/.test(karas[0])), c(karas));

  // ---------- Kambariai ----------
  const ZOD: Record<string, number> = { vien: 1, du: 2, dvie: 2, trys: 3, trij: 3, ketu: 4, penk: 5, sesi: 6 };
  const kb: Vieta[] = [], pusant = yra(/(?<!\d)(\d)[,.]5\s*k(?:amb\w*|\.)/);
  for (const m of [...visi(String.raw`\bkambari\w*\s*(?:sk\w*\.?|skaicius)?\s*[:\-]\s*(\d{1,2})(?!\d|[.,]\d)`), ...visi(String.raw`\bkambari\w*\s+(?:sk\w*\.?|skaicius)\s*(\d{1,2})(?!\d|[.,]\d)`), ...visi(String.raw`\bkambariai\s+(\d{1,2})(?=\s*(?:[,;\n]|$))`), ...visi(String.raw`(?<![\d/.,])(\d{1,2})[ -]*(?:iu|ju|ieju)?[ ]*(?:kamb\w*|kmb\w*|k\.?\s*(?:bt\b|but\w*|b\b)|k\.\s*(?=nam))`)]) if (+m[1] >= 1 && +m[1] <= 15) kb.push({ v: +m[1], i: m.index, g: m.index + m[0].length, m });
  for (const m of visi(String.raw`\b(vieno|dvieju|triju|keturiu|penkiu|sesiu|vienas|du|trys|keturi|penki|sesi)\s+(?:(?!voni|sanit|pagalb)\w+\s+)?kambar\w*`)) kb.push({ v: ZOD[m[1].slice(0, 4)], i: m.index, g: m.index + m[0].length, m });
  for (const m of visi(String.raw`\b(vieno|dvieju|triju|keturiu|penkiu|sesiu)\s+k\.?\s*(?:bt\b|but\w*|b\b)`)) kb.push({ v: ZOD[m[1].slice(0, 4)], i: m.index, g: m.index + m[0].length, m });
  if (!kb.length) for (const m of visi(String.raw`(?<![\d/.,])([1-6])\s?k\b(?!\s*(?:€|eur|w\b|g\b|\.?\s*(?:sild|rem)))`)) kb.push({ v: +m[1], i: m.index, g: m.index + m[0].length, m });
  if (!kb.length) for (const m of visi(String.raw`\bkambariu\s*[:\-]?\s*(vienas|du|trys|keturi|penki|sesi)\b`)) kb.push({ v: ZOD[m[1].slice(0, 4)], i: m.index, g: m.index + m[0].length, m });
  const visoK = kb.filter((x) => /\bis\s+viso\s*$/.test(pries(x.i))), kk = skirtingi(visoK.length ? visoK : kb), lygiai = kk.length === 2 && yra(/\b(?:palep|mansard|virsuj|virsutin|antrame\s+auks)\w*/);
  if (pusant) klausti('kambariai', 'Kambariai', `Parašyta „${c(pusant)}“. Kiek tikrų kambarių?`, [+pusant[1], +pusant[1] + 1].map((v) => ({ pav: String(v), reiksme: v })), c(pusant));
  else if (kk.length === 1) deti('kambariai', 'Kambariai', kk[0].v, String(kk[0].v), cit(kk[0].i, kk[0].g));
  else if (kk.length > 1) klausti('kambariai', 'Kambariai', 'Skelbime skirtingas kambarių skaičius. Kiek jų yra?', [...(lygiai ? [{ pav: `Iš viso ${kk[0].v + kk[1].v}`, reiksme: kk[0].v + kk[1].v }] : []), ...kk.slice(0, 4).map((x) => ({ pav: String(x.v), reiksme: x.v }))], kk.slice(0, 3).map((x) => cit(x.i, x.g)).join('“ ir „'));

  // ---------- Aukštai ----------
  const EIL = ['pirm', 'antr', 'trec', 'ketvirt', 'penkt', 'sest', 'septint', 'astunt', 'devint', 'desimt'], KIEK = ['vien', 'dvi', 'tri', 'keturi', 'penki', 'sesi', 'septyni', 'astuoni', 'devyni', 'desim', 'vienuolik', 'dvylik'];
  const kiek = (s: string) => { if (s === 'du') return 2; if (s === 'trys') return 3; const n = KIEK.map((x, k) => [x, k + 1] as const).filter(([x]) => s.startsWith(x) || (s.length >= 3 && x === `${s}i`)).sort((a, b) => b[0].length - a[0].length)[0]; return n ? n[1] : 0; };
  const nus = (laukas: 'aukstas' | 'aukstu', v: number, m: RegExpExecArray) => { if (v >= 1 && v <= 40 && !radimai.some((x) => x.laukas === laukas)) deti(laukas, laukas === 'aukstas' ? 'Aukštas' : 'Aukštų name', v, String(v), c(m)); };
  const visoA = yra(/auks(?:tu|ciu|tai)\s*(?:sk\w*\.?|skaicius)?\s*[:\-]\s*(\d{1,2})(?!\d|[.,]\d)/) ?? yra(/(?<![\d/.,])(\d{1,2})[ ]*(?:-?[ ]*(?:iu|ju)[ ]+)?auks(?:tu|tai|ciu)\b/) ?? yra(/auks(?:tu|tai)\s+(?:sk\w*\.?\s*|skaicius\s*)?(\d{1,2})(?=\s*(?:[,;\n]|$))/), visoZ = yra(/\b(vien\w*|dviej\w*|trij\w*|keturi\w*|penki\w*|sesi\w*|septyni\w*|astuoni\w*|devyni\w*)\s+auks(?:tas|to|tu|tai|ciu)\b/) ?? yra(/\b(du|trys|keturi|penki)\s+auks(?:tai|tus)\b/) ?? yra(/\b(vien|dvi|tri|keturi?|penki?|sesi?|septyni?|astuoni?|devyni?|desimt|dvylik)a?auks\w*/);
  const pusantro = yra(/\bpusantro\s+auks\w*|(?<!\d)1[.,]5\s*auks\w*/);
  if (tipas !== 'namas') {
    const zp = yra(/\b(pirm|antr|trec|ketvirt|penkt|sest|septint|astunt|devint|desimt)\w*\s+auks\w*\s+\(?is\s+(\w+)/), po2 = poros.filter((m) => m.index !== undefined);
    const pasA = yra(/\b(pirm|antr|trec|ketvirt|penkt|sest|septint|astunt|devint|desimt)(?:ias|as|iame|ame)\s*,?\s*(?:ir\s+)?paskutini\w*\s+auks(?:tas|te)\b/), vz = yra(/auks(?:tas|te)\s*[,(]?\s*(?:is\s+viso|viso|(?<=[,(]\s*)is)\s*[:\-]?\s*(\d{1,2})/);
    const eile = visi(String.raw`\b(pirm|antr|trec|ketvirt|penkt|sest|septint|astunt|devint|desimt)(?:as|ias|am|iam|ame|iame)\s+(?:paskutini\w*\s+)?auks(?:tas|te)\b(?!\s+(?:yra\s+)?(?:veikia|parduotuv|salon|kavin|komerc|rus))`).filter((m) => !/(?:parduotuv|garaz|sandel|parking|parkavim|mazg|virtuv|svetain|vonia|miegam|salon|kavin|komerc|biur)\w*\s*$/.test(pries(m.index, 24))), ev = skirtingi(eile.map((m) => ({ v: EIL.indexOf(m[1]) + 1, m })));
    const kitur = yra(/\b(pirm|antr|trec|ketvirt|penkt|sest|septint|astunt|devint|desimt)(?:ame|iame)\s+aukste\b/), kn = kitur ? EIL.indexOf(kitur[1]) + 1 : 0;
    if (po2.length && kn && kn !== +po2[0][1]) { klausti('aukstas', 'Aukštas', 'Skelbime du skirtingi aukštai. Kuriame yra butas?', [+po2[0][1], kn].map((v) => ({ pav: `${v} aukšte`, reiksme: v })), `${c(po2[0])}“ ir „${c(kitur!)}`); nus('aukstu', +po2[0][2], po2[0]); }
    else if (po2.length) { nus('aukstas', +po2[0][1], po2[0]); nus('aukstu', +po2[0][2], po2[0]); }
    else if (zp) { nus('aukstas', EIL.indexOf(zp[1]) + 1, zp); nus('aukstu', Number(zp[2]) || kiek(zp[2]), zp); }
    if (visoA) nus('aukstu', +visoA[1], visoA); else if (visoZ) nus('aukstu', kiek(visoZ[1]), visoZ); else if (vz) nus('aukstu', +vz[1], vz); else if (pasA) nus('aukstu', EIL.indexOf(pasA[1]) + 1, pasA);
    const a1 = yra(/auks(?:tas|te)\s*[:\-]?\s*(\d{1,2})(?!\d| *auks|[.,]\d|\s*(?:iu\s+)?(?:kamb|kv|m2|k\b|k\.|but))/) ?? yra(/(?<![\d/.,\-])(\d{1,2})[ -]*(?:as|ame|iame)? *auks(?:tas|te)\b/), az = yra(/\b(pirm|antr|trec|ketvirt|penkt|sest|septint|astunt|devint|desimt)(?:as|am|iam|ame|iame|ias)\s+(?:(?:\w+,?\s+){1,9}(?=aukste\b))?auks(?:tas|te)\b/), ab = yra(/\b(pirm|antr|trec|ketvirt|penkt|sest|septint|astunt|devint|desimt)i?o\s+auksto\s+(?:\w+\s+){0,2}but\w*/), pask = yra(/paskutin\w*\s+auks\w*/), aa = yra(/(?<![\d/.,])(\d{1,2})\s*a\b(?!\.?\s*(?:sklyp|zem|kiem))/);
    const v = radimai.find((x) => x.laukas === 'aukstu'), du = /\bper\s+(?:du|dvejus|2|abu)\s+auks\w*|\bdviej\w*\s+lyg\w*|\bduplex\b/.test(f) ? yra(/\b(pirm|antr|trec|ketvirt|penkt|sest|septint|astunt|devint|desimt)\w*\s+ir\s+(pirm|antr|trec|ketvirt|penkt|sest|septint|astunt|devint|desimt)\w*/) : null;
    if (du && !po2.length) klausti('aukstas', 'Aukštas', 'Butas per du aukštus. Kurį laikyti buto aukštu?', [du[1], du[2]].map((x) => ({ pav: `${EIL.indexOf(x) + 1} aukštą`, reiksme: EIL.indexOf(x) + 1 })), c(du));
    if (abejones.some((x) => x.laukas === 'aukstas')) { /* jau paklausta */ } else if (a1 && pasA && EIL.indexOf(pasA[1]) + 1 !== +a1[1] && !po2.length) klausti('aukstas', 'Aukštas', 'Skelbime du skirtingi aukštai. Kuriame yra butas?', [+a1[1], EIL.indexOf(pasA[1]) + 1].map((v) => ({ pav: `${v} aukšte`, reiksme: v })), `${c(a1)}“ ir „${c(pasA)}`); else if (pasA) nus('aukstas', EIL.indexOf(pasA[1]) + 1, pasA); else if (!po2.length && !a1 && ev.length > 1) klausti('aukstas', 'Aukštas', 'Skelbime du skirtingi aukštai. Kuriame yra butas?', ev.slice(0, 3).map((x) => ({ pav: `${x.v} aukšte`, reiksme: x.v })), ev.slice(0, 2).map((x) => c(x.m)).join('“ ir „')); else if (a1) nus('aukstas', +a1[1], a1); else if (az ?? ab) nus('aukstas', EIL.indexOf((az ?? ab)![1]) + 1, (az ?? ab)!); else if (pask && v) nus('aukstas', v.reiksme as number, pask); else if (aa && !/(?:sklyp|zem|kiem)\w*[^\d\n]{0,20}$/.test(pries(aa.index))) nus('aukstas', +aa[1], aa);
  } else if (pusantro) klausti('aukstu', 'Aukštai', 'Pusantro aukšto. Kaip įrašyti?', [{ pav: '1 aukštas ir pastogė', reiksme: 1 }, { pav: '2 aukštai', reiksme: 2 }], c(pusantro));
  else if (visoA) nus('aukstu', +visoA[1], visoA); else if (visoZ) nus('aukstu', kiek(visoZ[1]), visoZ);
  else { const m = yra(/(?<![\d.,\/])([1-3])\s?a\.?\s+(?:mur|blok|medin|karkas|nam)\w*/); if (m) nus('aukstu', +m[1], m); }

  // ---------- Iš sąrašo: jei tekste tinka keli, klausiame ----------
  // Ką pardavėjas sako jau pakeitęs. Vardininkas būtinas: „langai keisti“ yra atliktas darbas, „langus keisti“ dar ne.
  const PAK: [Elementas, string, RegExp, number][] = [
    ['langai', 'langai', /\b(?:pakeisti|keisti|nauji)\s+(?:\w+\s+)?langai\b|\blangai\s+(?:\w+\s+)?(?:pakeisti|keisti|nauji)\b/, 15],
    ['katilas', 'katilas', /\b(?:pakeistas|keistas|naujas)\s+(?:\w+\s+){0,2}katilas\b|\bkatilas\s+(?:\w+\s+)?(?:pakeistas|keistas|naujas)\b/, 8],
    ['stogas', 'stogas', /\b(?:pakeistas|keistas|naujas|perdengtas)\s+(?:\w+\s+)?stogas\b|\bstogas\s+(?:\w+\s+)?(?:pakeistas|keistas|naujas|perdengtas)\b/, 20],
    ['elektra', 'elektros laidai', /\b(?:pakeista|keista|nauja)\s+(?:\w+\s+)?(?:elektra\b|elektros\s+instaliacija\b)|\belektros\s+instaliacija\s+(?:\w+\s+)?(?:pakeista|keista|nauja)\b/, 20],
    ['vamzdynai', 'vamzdžiai', /\b(?:pakeisti|keisti|nauji)\s+(?:\w+\s+)?(?:vamzdynai|vamzdziai)\b|\b(?:vamzdynai|vamzdziai)\s+(?:\w+\s+)?(?:pakeisti|keisti|nauji)\b/, 20],
  ];
  const pak = PAK.filter(([el]) => tipas === 'namas' || (el !== 'katilas' && el !== 'stogas')).flatMap(([el, pav, r, m]) => {
    const x = yra(r); if (!x) return [];
    const uz = po(x.index + x[0].length, 24), met = /(?:19|20)\d\d/.exec(uz);
    if (neigta(f, x) || /\b(?:ne|reik\w*|planuoj\w*|numat\w*|tik|beveik)\b/.test(x[0]) || /^\s*(?:tik|issk|iss?kyrus|bet\s+ne)\b/.test(uz)) return [];
    return /\b(?:reik\w*|ne|turi\s+buti|planuoj\w*|numat\w*|ne\s+visi|dalis|teks|nor\w*)\s*:?\s+$/.test(pries(x.index)) || /^\s*(?:is\s+dalies|dalinai|reik|\?)/.test(uz) || (met && +met[0] < siemet - m) ? [] : [{ el, pav, c: c(x) }];
  });
  if (pak.length) deti('elementai', 'Jau pakeista', Object.fromEntries(pak.map((x) => [x.el, 'pakeista' as const])), pak.map((x) => x.pav).join(', '), pak.map((x) => x.c).join('“, „'));

  function rinktis<T extends string>(laukas: keyof Bustas, pav: string, klausimas: string, taisykles: [T, string, RegExp][], etikete?: RegExp, F = f) {
    const r = taisykles.flatMap(([v, p, x]) => { const m = laukas === 'sildymas' ? teigiama(x, F) : x.exec(F); return m && !(laukas === 'sildymas' && /duj\w*$/.test(m[0]) && /^\s*(?:yra\s+)?(?:gatve|prie\s+skl|salia|iki\s+skl)/.test(F.slice(m.index + m[0].length))) ? [{ v, p, m }] : []; });
    const zyma = etikete && etikete.exec(f), pag = zyma ? r.filter((x) => { const y = new RegExp(x.m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).exec(zyma[0]); return !!y; }) : [];
    // Namo „centrinis šildymas“ reiškia savo katilą, todėl svarbesnis kuras.
    const g = pag.length === 1 ? pag : tipas === 'namas' && r.length === 2 && r.some((x) => x.v === 'centrinis') ? r.filter((x) => x.v !== 'centrinis') : r;
    // „Senas kieto kuro katilas irgi stovi“ nėra pagrindinis, kai yra kitas.
    const ne = g.filter((x) => !/\b(?:sen|atsargin|papildom)(?:as|a|is|e)\s+$/.test(pries(x.m.index)) && !/^\s*(?:\w+\s+)?\(?(?:atsargin|papildom)/.test(po(x.m.index + x.m[0].length, 30))); if (g.length > 1 && ne.length === 1) g.splice(0, g.length, ne[0]);
    if (g.length === 1) deti(laukas, pav, g[0].v, g[0].p, c(g[0].m));
    else if (g.length > 1) klausti(laukas, pav, klausimas, g.map((x) => ({ pav: x.p, reiksme: x.v })), g.map((x) => c(x.m)).join('“ ir „'));
  }
  rinktis<Sienos>('sienos', 'Sienos', 'Skelbime minimos kelios medžiagos. Iš ko pastatytas namas?', [
    ['blokinis', 'Blokinis', /\bblok[iy]n\w*|\bblokas\b|\bbl\.\s*n\w*\.?|\bblok\.|stambiaplok\w*|\bplokstin\w*|\bbloknam\w*/], ['murinis', 'Mūrinis', /\bmur[iy]n\w*\b(?!\s*(?:garaz|ukin|pirt|tvor|sandel|priestat|rus|zidin))|\bmuryt\w*|\bmur\.|\bmuro\b|\bmuras\b|\bplyt\b\.?|\bsienos\s*[:\-]?\s*plyt\w*|\bplyt[iyu]n?\w*\s*(?:nam\w*)?(?<!plyteles?|plyteliu|plytelem\w*)|silikatin\w*|keramzit\w*|\bblokeli\w*|akyt\w*\s*beton\w*/],
    ['monolitinis', 'Monolitinis', /\bmonolit\w*|\bmon\./], ['karkasinis', 'Karkasinis', /\bkarkas\w*/], ['medinis', 'Medinis', /\brastin\w*|\bis\s+rastu\b|\bmediniai\s+rastai\b|\brastu\s+(?:nam|sien|sodyb|konstr)\w*|\bmedini(?:s|ame|o|u)\b(?!\s*(?:karkas|balk|dur|lang|tur|laipt|grind|fasad|sandel|tvor|garaz|ukin|pavesin|teras|apdail|pirt|lauko))|sienos\s*[:\-]?\s*medin\w*(?!\w*\s+karkas)|\bmedin\w*\s+(?:nam|sodyb|pastat|sien)\w*/],
  ], /(?:pastato\s+tipas|namo\s+tipas|sienos|konstrukcija|\bnamas)\s*:\s*[^\n.]{3,30}/,
  // „Medinis, apmūrytas plytomis“ yra medinis, „monolitinis su plytų užpildu“ monolitinis: apdaila ir užpildas nelaiko namo.
  /\bmedin\w*|\brast\w*|\bkarkas\w*|\bmonolit\w*/.test(f) ? beUkiniu(f).replace(/\bapmuryt\w*(?:\s+(?:\w+\s+)?plyt\w*)?|\bsu\s+(?:\w+\s+){1,2}uzpild\w*/g, (x) => ' '.repeat(x.length)) : beUkiniu(f));
  rinktis<Sildymas>('sildymas', 'Šildymas', 'Skelbime minimi keli šildymo būdai. Kuris pagrindinis?', [
    ['siurblys', 'Šilumos siurblys', /oras\s*[-\/ ]\s*(?:vand\w*|or\w*)|silumos\s+siurbl\w*|geotermin\w*|aeroterm\w*|oro\s+siurbl\w*/],
    ['centrinis', 'Centrinis', new RegExp(String.raw`\bsiluma\s*[:\-]?\s*(?:is\s+)?(?:miesto|centr\w*)|${SILD}\s*[:\-]?\s*(?:is\s+)?miesto\s+tinkl\w*|${SILD}\s*(?:tipas|budas)?\s*[:\-]?\s*(?:\w+\s+){0,2}?(?:cen?tr\w*\.?(?!\s*vand)|miesto\b(?!\s*(?:vand|kanal|nuot|komun|tinkl))|(?<!duj\w*\s)kolektorin\w*(?!\s*(?:[,(-]\s*)?duj))|\bcen?tr\w*\.?\s*(?:kolektorin\w*\s+)?${SILD}|centralizuot\w*\s+${SILD}|miesto\s+${SILD}|miesto\s+centrin\w*\s+(?:tinkl|silum)\w*|\bc\s*[\/.]\s*s\b|\bc\.?\s*${SILD}`)],
    ['dujos', 'Dujos', new RegExp(String.raw`${SILD}\s*[:\-]?\s*(?:\w+\s+){0,2}?duj\w*|\bduj\w*\s*(?:${SILD}|katil\w*)|autonomin\w*\s+duj\w*|kuren\w*\s+dujom\w*`)],
    ['kietas', 'Kietas kuras', /kiet\w*\s+kur\w*|\bmalkom\w*\b(?!\s+(?:ne|jau\s+ne)\w*)|\bmalkin(?:is|iu)\b|\bmalku\b(?!\s+ne)|\bkrosn\w*\b(?!\s+(?:isardyt|nugriaut|neveik|nenaudoj|dekorat))|\bsildym\w*[^.\n]{0,25}\bmalkos\b|\bgranul\w*|\bpec(?:ius|iu|in)\w*|\banglim\w*|\bbriket\w*/],
    ['elektra', 'Elektra', new RegExp(String.raw`${SILD}\s*[:\-]?\s*(?:\w+\s+){0,1}?elektr\w*|\belektr\w*\s+(?:${SILD}|grindin\w*)`)],
  ], /\bsildymas\s*:\s*[^\n.]{3,40}/, beAteities(f));
  const kl = skirtingi([...visi(String.raw`\bkl(?:as\w*\b|\.)\s*[:\-]?\s*(a\+\+|a\+|[a-g])(?![a-z+])`), ...visi(String.raw`(?<![a-z\d+]|\d )(a\+\+|a\+|[a-g])\s*(?:-\s*)?(?:energ\w*\.?\s+)?(?:naudingumo\s+)?kl(?:as(?!ik|iu)\w*|\.)`)].map((m) => ({ v: m[1].toUpperCase(), m })));
  const plika = kl.length ? null : yra(/(?<![\w+])(a\+\+?)(?![\w+])/); if (plika) kl.push({ v: plika[1].toUpperCase(), m: plika });
  if (kl.length === 1) deti('klase', 'Energinė klasė', kl[0].v as Klase, kl[0].v, c(kl[0].m));
  else if (kl.length > 1) klausti('klase', 'Energinė klasė', 'Skelbime kelios energinės klasės. Kuri teisinga?', kl.map((x) => ({ pav: x.v, reiksme: x.v as Klase })), kl.map((x) => c(x.m)).join('“ ir „'));

  // ---------- Būklė ----------
  const KAP = String.raw`kap(?:ital\w*|\.)?\s*rem\w*\.?`, bk = (v: Bukle, pav: string, m: RegExpExecArray | null) => { if (m) deti('bukle', 'Būklė', v, pav, c(m)); return !!m; };
  const kapReikia = yra(new RegExp(String.raw`\b(?:reik\w*|butin\w*|prasosi|laukia)\s*(?:\w+\s+){0,2}?${KAP}|(?:${KAP}|kapital\w*)\s+(?:reik|butin)\w*|kapitaliniam\s+remontui|avarin\w*\s+bukl\w*`));
  const nauja = yra(new RegExp(String.raw`\bnauj\w*\s+(?:irengt|irengim|suremont|isreng)\w*|\bpo\s+${KAP}|${KAP}\s+(?:ka\s+tik\s+)?(?:daryt|atlikt|padaryt)\w*|(?:atlikt|padaryt|daryt)\w*\s+(?:${KAP}|kapital\w*\s+\w+\s+remont\w*)|irengt\w*\s+is\s+naujo|(?:suremont|sutvark|ireng|atnauj|remont)\w*\s+(?:is|nuo)\s+(?:pagrindu|nulio|pamatu)|\bviskas\s+nauja\b|kapitaliskai\s+(?:suremont|sutvark|ireng|atnauj)\w*|niekas\s+negyven\w*`));
  const nauja_sena = nauja && /(?:19|20)\d\d/.exec(f.slice(nauja.index, nauja.index + nauja[0].length + 12));
  // „Pilnai įrengtas 2022 m.“ naujas tik tada, kai metai neseni; be metų sakome „tvarkingas“.
  const irg0 = yra(/\b(?:pilnai|moderniai|kokybiskai|stilingai|skoningai|but(?:as)|namas)\s+(?:\w+\s+)?irengtas\b(?:\s*,?\s*(20\d\d))?/), irg = irg0 && !neigta(f, irg0) ? irg0 : null, stat = radimai.find((x) => x.laukas === 'metai')?.reiksme;
  // Šių ar praėjusių metų namas, kuris „pilnai įrengtas“, dar nenaudotas.
  const pilnai = irg && ((irg[1] && +irg[1] >= siemet - 6) || (!irg[1] && typeof stat === 'number' && stat >= siemet - 2)) ? irg : null;
  const nereik = yra(/remont\w*\s+nereik\w*|nereik\w*\s+(?:\w+\s+)?remont\w*/), kosm = yra(/(?<!\b(?:po|atlikt\w*|daryt\w*|padaryt\w*)\s+(?:\w+\s+)?)\bkosm(?:etin\w*|\.)?\s*rem\w*\b\.?(?!\s*(?:atlikt|padaryt|daryt))/);
  const neaiskus = yra(/\bdalin\w*\s+remont\w*|\bbe\s+remonto\s+(?:nuo|jau)\b|\breik\w*\.?\s*(?:\w+\s+){0,2}?rem(?:ont\w*|\.)|\brem(?:ont\w*|\.)\s+reik\w*|remontuotin\w*|(?:sovietin|sen)\w*\s+(?:bukl|irengim|remont)\w*/), kapNeaiskus = yra(new RegExp(String.raw`\b${KAP}`));
  const dalA = yra(/\bdalin\w*\s+apdail\w*|\bapdaila\s*[:\-]\s*dalin\w*|\bbe\s+(?:vidaus\s+)?apdail\w*|(?<!\b(?:lift|rus|palep|pastog|mansard|pirt|garaz|balkon|lodz|teras|kiem|sandel|aukst|sklyp)\w*\s+(?:(?:dar|yra|nera|kol|kas)\s+){0,2})\bneirengt(?:as|a|ame)\b(?!\s+(?:palep|pastog|mansard|rus|pirt|garaz|antr|sandel|priestat))|\b(?:pilk|balt)\w*\s+apdail\w*|irengimas\s*[:\-]\s*(?:nebaigtas|pamat\w*)/), irAnt = dalA && (nauja ?? yra(/\bpo\s+remonto|\bpirmas\s+aukstas\s+(?:jau\s+)?(?:pilnai\s+)?ireng\w*/));
  const vidB = yra(/\bbukl\w*\s*[:\-]?\s*(?:yra\s+)?vidutin\w*|\bvidutin\w*\s+bukl\w*/), vid = yra(/\bvidutini\w*\s+remont\w*|\bremont\w*\s+(?:reik\w*\s+)?vidutin\w*/);
  if (dalA && irAnt) klausti('bukle', 'Būklė', 'Dalis įrengta, dalis be apdailos. Ko reikės?', [{ pav: 'Baigti įrengti, dalinė apdaila', reiksme: 'daline' }, { pav: 'Vidutinio remonto', reiksme: 'vidutinis' }], `${c(irAnt)}“ ir „${c(dalA)}`);
  else if (!bk('daline', 'Dalinė apdaila', dalA) && !bk('vidutinis', 'Reikia vidutinio remonto', vid) && !bk('kapitalinis', 'Reikia kapitalinio remonto', kapReikia)) {
    if (nauja && nauja_sena && +nauja_sena[0] < siemet - 8) klausti('bukle', 'Būklė', `Remontas darytas ${nauja_sena[0]} m. Kokia būklė dabar?`, [{ pav: 'Tvarkinga, galima gyventi', reiksme: 'tvarkingas' }, { pav: 'Reikia kosmetinio remonto', reiksme: 'kosmetinis' }], c(nauja));
    else if (!bk('naujas', 'Naujai įrengtas', nauja ?? pilnai) && !bk('kosmetinis', 'Reikia kosmetinio remonto', nereik ? null : kosm)) {
      if (neaiskus && !nereik) klausti('bukle', 'Būklė', 'Skelbimas nesako, kokio remonto reikia. Ką matote nuotraukose?', [{ pav: 'Kosmetinio: sienos, grindys', reiksme: 'kosmetinis' }, { pav: 'Vidutinio: dar ir vonia', reiksme: 'vidutinis' }, { pav: 'Kapitalinio: viską, ir laidus su vamzdžiais', reiksme: 'kapitalinis' }], c(neaiskus));
      else if (vidB) klausti('bukle', 'Būklė', 'Būklė vidutinė. Ko, jūsų nuomone, reikės?', [{ pav: 'Kosmetinio remonto', reiksme: 'kosmetinis' }, { pav: 'Vidutinio: dar ir vonia', reiksme: 'vidutinis' }], c(vidB));
      else if (kapNeaiskus) klausti('bukle', 'Būklė', `„${c(kapNeaiskus)}“: ar remontas jau padarytas, ar jo reikia?`, [{ pav: 'Jau padarytas', reiksme: 'naujas' }, { pav: 'Jo reikia', reiksme: 'kapitalinis' }], c(kapNeaiskus));
      else bk('tvarkingas', 'Tvarkingas', nereik ?? irg ?? yra(/\birengimas\s*[:\-]?\s*irengtas|\b(?:pastatai|namai|kambariai|butai)\s+tvarkingi\b|\btvarking(?!i\b)\w*(?!\s*(?:laiptin|kaimyn|dokument|kiem|aplink|sklyp|stog|rus))|\b(?:labai\s+)?ger\w*\s+bukl\w*|(?<!(?:stog|laiptin|fasad|nam|rus)\w*\s+)\bsuremontuot\w*|galima\s+(?:is\s*kart\w*|is\s+karto|tuoj\w*)?\s*(?:isikelti|gyventi)|\bpo\s+(?:\w+\s+)?kosmetin\w*\s+rem\w*|kosmetin\w*\s+rem\w*\s+(?:atlikt|padaryt|daryt)\w*|(?:atlikt|padaryt|daryt)\w*\s+(?:\w+\s+)?kosmetin\w*/));
    }
  }

  // ---------- Renovacija: tik daugiabučiui ----------
  if (tipas !== 'namas') {
    const RN = String.raw`(?:renov|modernizu|modernizac|modernizav)\w*`;
    const neR = yra(new RegExp(String.raw`\bne\s?(?:renov|modernizuot|apsiltint)\w*|\bneren\.|${RN}\s+(?:dar\s+)?(?:nebuvo|nera|neatlikt|nedaryt)\w*|(?:nebuvo|nera)\s+(?:${RN})`));
    const PL = String.raw`(?<!\bne(?:be)?(?:si)?)(?:planuoj|numat|pritar|nubalsav|nubalsuot|balsav|patvirtint|vyks|laukia|ruosia|\bbus\b|prasides)\w*`;
    const plan = yra(new RegExp(String.raw`${PL}[^.\n]{0,35}?(?<!ne)${RN}|(?<!ne)${RN}[^.\n]{0,35}?${PL}`));
    const taip = yra(new RegExp(String.raw`\b(?:nam(?:as|e|ui)|daugiabut\w*|pastatas)[^.;\n,]{0,25}?,?\s*(?<!ne)(?:renovuot|modernizuot|apsiltint)\w*|(?<!ne)(?:renovuot|modernizuot|apsiltint)\w*\s+(?:\w+\s+)?(?:nam|daugiabut|pastat)\w*|\bpo\s+(?:pilnos\s+)?renovacijos|(?:atlikt|padaryt|baigt|ivykdyt)\w*\s+(?:\w+\s+)?renovac\w*|\brenovac\w*\s+(?:atlikt|padaryt|baigt|imok|paskol|likut)\w*|(?:19|20)\d\d\s*(?:m\.?\s*)?renovac\w*|uz\s+renovac\w*\s+(?:mok|liko)\w*`));
    const plika = yra(/(?<!ne)\brenovuot\w*(?!\s*but)/);
    const dalR = yra(/\bdalin\w*\s+renovac\w*|\bdalinai\s+renovuot\w*|\brenovuot\w*\s+dalinai/);
    const dabarR = yra(/\brenovuojam(?:as|a)\b|\brenovacij\w*\s+(?:vyksta|vykdoma)\b|\bvyksta\s+(?:namo\s+)?renovacij\w*/);
    if (dabarR) klausti('renovuotas', 'Renovacija', 'Namas renovuojamas dabar. Kaip skaičiuoti šildymą?', [{ pav: 'Kaip jau renovuoto', reiksme: 'taip' }, { pav: 'Kaip dar nerenovuoto', reiksme: 'ne' }], c(dabarR));
    // „Balsavimas planuojamas pavasarį“: savininkai dar nenusprendė.
    const bals = yra(/\bbalsavim\w*[^.;\n]{0,30}\b(?:planuoj|numat|vyks|bus)\w*|\b(?:planuoj|numat|vyks|bus)\w*[^.;\n]{0,30}\bbalsav\w*/);
    if (bals && !dabarR && /renov|moderniz/.test(f)) klausti('renovacijaPlanuojama', 'Renovacija', 'Ar butų savininkai jau nubalsavo už renovaciją?', [{ pav: 'Taip, nubalsavo', reiksme: 'taip' }, { pav: 'Dar ne', reiksme: 'ne' }], c(bals));
    else if (plan && !dabarR) deti('renovacijaPlanuojama', 'Renovacija', 'taip', 'Planuojama', c(plan));
    if (dabarR) { /* jau paklausta */ } else if (neR) deti('renovuotas', 'Namas renovuotas', 'ne', 'Ne', c(neR));
    else if (dalR && !plan) klausti('renovuotas', 'Renovacija', 'Renovacija tik dalinė. Ar namo sienos apšiltintos?', [{ pav: 'Taip, apšiltintos', reiksme: 'taip' }, { pav: 'Ne', reiksme: 'ne' }], c(dalR));
    else if (taip && !plan) deti('renovuotas', 'Namas renovuotas', 'taip', 'Taip', c(taip));
    else if (plika && !plan && !abejones.some((x) => x.laukas === 'renovuotas')) klausti('renovuotas', 'Renovacija', 'Kas renovuota: visas namas ar tik butas?', RENOV, c(plika));
    const men = String.raw`\s*${EUR}\s*(?:\/|per)?\s*men`;
    const ri = visi(String.raw`renovac\w*(?:(?!bendrij|komunal|sild)[^\n€]){0,75}?(?<![\d.,])(${SK})${men}`)[0], rm = yra(/\b(?:lik\w*|dar)\s*(?:moketi\s*)?(?:dar\s*)?[:\-]?\s*(\d{1,2})\s*m(?:et\w*|\b)/);
    if (ri) deti('renovImoka', 'Renovacijos įmoka', skaiciuoti(ri[1]), `${ri[1]} €/mėn.`, c(ri));
    if (rm && (ri || /renov|paskol/.test(f)) && +rm[1] <= 30) deti('renovMetai', 'Renovacijos liko mokėti', +rm[1], `${rm[1]} m.`, c(rm));
    const bm = visi(String.raw`\b(?:mokes\w*|bendrij\w*|administrav\w*|eksploatac\w*)[^.\n€]{0,40}?(?<![\d.,])(${SK})${men}`).find((m) => !/renov|sild|komunal/.test(pries(m.index, 28).split(/[.\n]/).pop() + m[0]) && !/komunal\w*\s*$/.test(pries(m.index)));
    if (!bm) { const x = visi(String.raw`\bmenesin\w*\s+(?:\w+\s+){0,2}mokest\w*\s*[:\-]?\s*(${SK})\s*${EUR}`).find((m) => !/renov|sild|komunal/.test(m[0])); if (x) deti('bendrijosMokestis', 'Mokestis bendrijai', skaiciuoti(x[1]), `${x[1]} €/mėn.`, c(x)); }
    const bn = !bm && !radimai.some((x) => x.laukas === 'bendrijosMokestis') && visi(String.raw`\b(?:bendrij\w*\s+mokes\w*|mokes\w*\s+bendrij\w*|(?:administrav|eksploatav|eksploatac)\w*\s+mokes\w*)\s*[:\-]?\s*(?:apie\s+|~\s*)?(${SK})\s*${EUR}(?!\s*\/?\s*(?:m2|m²|kv|per\s+met))`).find((m) => skaiciuoti(m[1]) <= 400);
    if (bn) deti('bendrijosMokestis', 'Mokestis bendrijai', skaiciuoti(bn[1]), `${bn[1]} €/mėn.`, c(bn));
    if (bm) deti('bendrijosMokestis', 'Mokestis bendrijai', skaiciuoti(bm[1]), `${bm[1]} €/mėn.`, c(bm));
  }

  // ---------- Sklypas, dalis, vanduo, nuotekos ----------
  if (tipas !== 'butas') {
    const skl: Vieta[] = [], ha = visi(String.raw`(?<![\d.,])(${SK})\s*ha\b(?:\s*(?:ir\s*)?(${SK})\s*(?:a\b|ar\w*))?`);
    for (const m of ha) skl.push({ v: +(skaiciuoti(m[1]) * 100 + (m[2] ? skaiciuoti(m[2]) : 0)).toFixed(2), i: m.index, g: m.index + m[0].length, m });
    for (let k = skl.length - 1; k >= 0; k--) if (/\bpapildom\w*[^.;\n]{0,45}$/.test(pries(skl[k].i))) skl.splice(k, 1);
    for (const m of visi(String.raw`(?<![\d.,/])(${SK})\s*(aru|arai|aro|arus|ar\b|a\b)\.?`)) {
      const i = m.index, g = i + m[0].length; if (skl.some((x) => i < x.g && g > x.i) || skaiciuoti(m[1]) < 0.5) continue;
      if (/\bis\s+(?:ju|jo|kuri\w*)\s*$/.test(pries(i))) continue; // „2,3 ha, iš jų 40 arų“
      if (m[2] === 'a' && !/(?:sklyp|zem|kiem)\w*[^\d\n]{0,22}$|\bsklypo\s+plotas\s*$|\b(?:parduodama|priklauso|tenka)\s*$|dokument\w*\s*:?\s*$/.test(pries(i)) && !/^\s*(?:ploto\s+|dydzio\s+)?(?:nam\w+\s+vald|sklyp|zem|kiem)/.test(po(g))) continue;
      if (/\b(?:papildom|salia|greta)\w*[^.;\n]{0,45}$/.test(pries(i))) continue;
      const kvm = new RegExp(String.raw`^\s*(\d{1,2})\s*${M2}`).exec(po(g)); // „6 arai 38 kv. m“
      skl.push({ v: +(skaiciuoti(m[1]) + (kvm ? +kvm[1] / 100 : 0)).toFixed(2), i, g: g + (kvm?.[0].length ?? 0), m });
    }
    const sm = visi(String.raw`\bsklyp\w*(?:[^\d\n]{0,20}|\s+plotas\s*)(?<![\d.,])(${SK})\s*${M2}`)[0]; if (sm && !skl.length) skl.push({ v: skaiciuoti(sm[1]) / 100, i: sm.index, g: sm.index + sm[0].length, m: sm });
    const zymetas = skl.filter((x) => /sklypo\s+plotas\s*[:\-]?\s*$/.test(pries(x.i))), visas = skl.filter((x) => /\bvis(?:as|o)\s+sklyp\w*\s*[:\-]?\s*$/.test(pries(x.i)));
    const s = skirtingi(zymetas.length ? zymetas : visas.length && skl.length > visas.length ? skl.filter((x) => !visas.includes(x)) : skl), vien = visi(String.raw`(?<![\d.,/])(\d{1,2})\s*a\b\.?(?=\s*(?:[,;\n]|$))`).filter((m) => !poros.some((p) => m.index >= p.index && m.index < p.index + p[0].length))[0];
    if (!s.length && vien) {
      const v = +vien[1], a = radimai.some((x) => x.laukas === 'aukstu');
      if (v > 3 || a) deti('sklypas', 'Sklypas', v, `${v} a`, c(vien));
      else if (v) { klausti('aukstu', 'Aukštai', `„${c(vien)}“: ar tai aukštai, ar sklypo arai?`, [{ pav: `${v} ${linksnis(v, 'aukštas', 'aukštai', 'aukštų')}`, reiksme: v }], c(vien)); klausti('sklypas', 'Sklypas', `Koks sklypas? „${c(vien)}“ gali būti ir aukštai.`, [{ pav: `${v} ${linksnis(v, 'aras', 'arai', 'arų')}`, reiksme: v }], c(vien)); }
    }
    if (s.length === 1) deti('sklypas', 'Sklypas', s[0].v, `${lt(s[0].v)} a`, cit(s[0].i, s[0].g));
    else if (s.length > 1) klausti('sklypas', 'Sklypas', 'Skelbime skirtingi sklypo plotai. Koks yra dokumentuose?', s.slice(0, 4).map((x) => ({ pav: `${lt(x.v)} a`, reiksme: x.v })), s.slice(0, 3).map((x) => cit(x.i, x.g)).join('“ ir „'));
    const dl = yra(/(?<![\d/])(\d{1,2})\s*\/\s*(\d{1,3})\s*(?:\w+\s+)?(?:nam[oa]|dal\w*|but[oa]|sodyb\w*|kotedz\w*)/), dp = yra(/(?<!\b(?:sklypo|kelio|zemes)\s+)\bdal(?:is|i|yje)\s*[(:\-]?\s*(?:yra\s+)?(\d{1,2})\s*\/\s*(\d{1,3})(?!\d|[.,]\d)/), ps = yra(/(?<!\bpo\s+)\bpuse\s+(?:\w+\s+)?(?:nam\w*|kotedz\w*|sodyb\w*)/);
    const dd = [dl, dp].find((x) => x && +x[1] < +x[2]); if (dd) deti('dalis', 'Parduodama dalis', `${dd[1]}/${dd[2]}`, `${dd[1]}/${dd[2]}`, c(dd)); else if (ps) deti('dalis', 'Parduodama dalis', '1/2', '1/2', c(ps));
    const fA = beAteities(f);
    const tk = tinklai(fA), vv = teigiama(/(?<!laist\w*\s+(?:\w+\s+){0,4})\bgrezin\w*(?![^.;,\n]{0,25}\blaist)/, fA), vs = teigiama(/(?<!laist\w*\s+(?:\w+\s+){0,4})\bsulin\w*(?![^.;,\n]{0,25}\blaist)/, fA), nv = teigiama(/\bvalymo\s+ireng\w*|\bbiologin\w*|\bbiovalykl\w*/, fA), ns = /\bseptik\w*|\bissemiam\w*|\bissiurbiam\w*|\bnuotek\w*\s+(?:duob|rezervuar)\w*|\bsrutu\w*|\bisgrieb\w*|\b(?:kanaliz|nuotek)\w*[^.;,\n]{0,20}\bduob\w*|\bnuotek\w*[^.;\n]{0,40}\btalp\w*|\bkaupimo\s+(?:duob|rezervuar)\w*/.exec(fA);
    const inz = <T extends string>(laukas: 'vanduo' | 'nuoteku', pav: string, d: TinkluDalis, miesto: [T, string], kiti: [T, string, RegExpExecArray | null][], keli: string, viet: string, neaisku: string) => {
      const r = kiti.filter((x) => x[2]) as [T, string, RegExpExecArray][];
      if (d.miesto && !(d.vietinis && !r.length)) r.unshift([...miesto, d.miesto] as [T, string, RegExpExecArray]);
      const visos = (v: [T, string, unknown][]) => v.map(([reiksme, p]) => ({ pav: p, reiksme }));
      if (r.length === 1) deti(laukas, pav, r[0][0], r[0][1], c(r[0][2]));
      else if (r.length > 1) klausti(laukas, pav, keli, visos(r), r.map((x) => c(x[2])).join('“ ir „'));
      else if (d.vietinis) klausti(laukas, pav, d.miesto ? keli : viet, visos(d.miesto ? [[...miesto, null], ...kiti] : kiti), c(d.vietinis));
      else if (d.galima ?? d.plikas) klausti(laukas, pav, d.galima ? `Miesto tinklai minimi tik kaip galimybė. ${neaisku}` : neaisku, visos([[...miesto, null], ...kiti]), c((d.galima ?? d.plikas)!));
    };
    inz<Vanduo>('vanduo', 'Vanduo', tk.vanduo, ['miesto', 'Miesto vandentiekis'], [['grezinys', 'Gręžinys', vv], ['sulinys', 'Šulinys', vs]], 'Skelbime minimi keli vandens šaltiniai. Kuris namui tiekia vandenį?', 'Vanduo vietinis, ne miesto. Iš kur jis?', 'Iš kur vanduo namui dabar?');
    inz<Nuotekos>('nuoteku', 'Nuotekos', tk.nuotekos, ['miesto', 'Miesto tinklai'], [['valymo', 'Valymo įrenginys', nv], ns && /duob|issemiam|issiurbiam|rezervuar|talp|srut|isgrieb/.test(ns[0]) && !/\bseptik/.test(fA) ? ['duobe', 'Duobė, kurią išveža', ns] : ['septikas', 'Septikas', ns], ...(ns ? [] : [['duobe', 'Duobė, kurią išveža', null] as [Nuotekos, string, null]])], 'Kur teka nuotekos?', 'Nuotekos vietinės. Kas tiksliai įrengta?', 'Kur nuotekos teka dabar?');
    const pre = yra(/\bpreliminar\w*\s+matav\w*|\bmatav\w*\s*[:\-]?\s*preliminar\w*/), kad = yra(/\bkadastrin\w*\s+matav\w*|\bmatav\w*\s*[:\-]?\s*kadastrin\w*|\bgeodezin\w*\s+matav\w*/);
    const bg = yra(/\bbaigtum\w*\s*(?:yra\s*)?[:\-]?\s*(\d{1,3})\s*(?:%|proc)|(?<!\d)(\d{1,3})\s*(?:%|proc\w*\.?)\s*baigtum/); if (bg && +(bg[1] ?? bg[2]) <= 100) { const v = +(bg[1] ?? bg[2]) === 100; deti('uzbaigta', 'Registre baigta', v ? 'taip' : 'ne', v ? 'Taip' : 'Ne', c(bg)); }
    if (pre) deti('matavimai', 'Sklypo matavimai', 'preliminarus', 'Preliminarūs', c(pre)); else if (kad && !neigta(f, kad) && !/^\s*(?:dar\s+)?ne[a-z]/.test(po(kad.index + kad[0].length))) deti('matavimai', 'Sklypo matavimai', 'kadastriniai', 'Kadastriniai', c(kad));
    // Servitutas „per kaimyną iki jūsų“ yra privažiavimas; „per sklypą eina servitutas“ juo nėra.
    const ber = yra(/\b(?:be\s+rusio|rusio(?:\s*,\s*\w+)?\s+nera|nera\s+rusio)\b/), rus = yra(/\brus(?:ys|yje|iu|iai|io)\b(?!\s+(?:nera|kieme|lauke|sode))/), sv = yra(/\b(?:ivazi|privazi)[au]\w*[^.;\n]{0,90}\bservitut\w*|\b(?:patenk\w*|per\s+kaimyn\w*)[^.;\n]{0,70}\bservitut\w*|\bservitut\w*[^.;\n]{0,30}\b(?:ivazi|privazi)[au]\w*/);
    if (ber) deti('rusys', 'Rūsys', 'ne', 'Nėra', c(ber)); else if (rus) deti('rusys', 'Rūsys', 'taip', 'Yra', c(rus));
    const kb2 = yra(/\bkelias\b(?!\s+(?:\w+\s+)?bendrij)[^.;\n]{0,20}\bbendr(?:as|o)\b|\bbendr(?:as|o)\s+(?:privaziavim|keli)\w*|(?<![\d/])\d\s*\/\s*\d+\s+(?:\w+\s+)?keli(?:o|as)\b/);
    const beSv = yra(/\bservitut\w*\s+(?:\w+\s+){0,2}(?:nera|neiregistr\w*|neiform\w*|nesutvark\w*)\b|\b(?:be|nera|neturi\w*)\s+(?:\w+\s+)?servitut\w*/), svetimas = yra(/\b(?:per|pro)\s+(?:kaimyn|svetim)\w*/);
    if (beSv && (svetimas || /privazi|ivazi/.test(f))) klausti('kelias', 'Privažiavimas', 'Rašoma, kad servituto nėra. Kaip patenkama iki sklypo?', [{ pav: 'Bendras kelias arba gatvė', reiksme: 'bendras' }, { pav: 'Per svetimą sklypą, servituto nėra', reiksme: 'privatus' }], c(beSv));
    else if (sv && !beSv) deti('kelias', 'Privažiavimas', 'servitutas', 'Per svetimą sklypą, yra servitutas', c(sv)); else if (kb2 && !neigta(f, kb2)) deti('kelias', 'Privažiavimas', 'bendras', 'Bendras su kaimynais', c(kb2));
    else { const sk = yra(/\bservitut\w*\s+(?:\w+\s+)?keli(?:ui|o)\b|\bkelio\s+servitut\w*/); if (sk && !/\b(?:be|nera|neturi)\s+$/.test(pries(sk.index))) klausti('kelias', 'Privažiavimas', 'Kam skirtas kelio servitutas?', [{ pav: 'Mums: važiuosime per svetimą sklypą', reiksme: 'servitutas' }, { pav: 'Kitiems: jie važiuoja per šį sklypą', reiksme: 'privatus' }], c(sk)); }
  }

  // ---------- Priedai: kas įeina į naujo buto kainą ----------
  const priedai = tipas === 'namas' ? [] : priedaiTekste(f, t, [...kand.map((x) => x.v), ...(dvi_ ? [dvi_.tik, dvi_.kartu] : [])])
    // Kai kainų kelios, neaišku, į kurią iš jų vieta įeina. Kol neaišku dėl PVM, neaiški ir priedo suma.
    .filter((x) => x.id === 'virtuve' || (!dvi_ && !(kand.length > 1 && x.kas === 'yra'))).map((x) => (pvm && !pvmAiskus ? { ...x, suma: null } : x));
  const PAV: Record<Priedas, [string, string]> = { virtuve: ['Virtuvė', 'virtuvę'], parkavimas: ['Parkavimo vieta', 'parkavimo vietą'], sandeliukas: ['Sandėliukas', 'sandėliuką'] };
  const irase = priedai.filter((x) => !x.galima), siulo = priedai.filter((x) => x.galima), reiksmes = (x: PriedoRadimas[], kas?: PriedoKas) => Object.fromEntries(x.map((y) => [y.id, { kas: kas ?? y.kas, suma: kas === 'nereikia' ? null : y.suma }])) as Bustas['priedai'];
  if (irase.length) {
    const dalys = irase.map((x) => ({ id: x.id, pav: PAV[x.id][0], rodyti: x.kas === 'yra' ? 'įeina į kainą' : x.kas === 'nereikia' ? 'nėra' : x.suma ? `perkama atskirai, ${euraiTiksliai(x.suma)}` : 'į kainą neįeina', citata: cit(x.i, x.g).replace(/^[\s•*✔✓·+-]+/, '') }));
    radimai.push({ laukas: 'priedai', pav: 'Kas įeina į kainą', reiksme: reiksmes(irase), rodyti: dalys.map((x) => `${x.pav.toLowerCase()}: ${x.rodyti}`).join('; '), citata: [...new Set(dalys.map((x) => x.citata))].join('“, „'), dalys });
  }
  // „Yra galimybė įsigyti sandėliuką“: ar pirks, žino tik pirkėjas. Senam namui tai skaičiaus nekeičia, todėl neklausiame.
  const statyta = radimai.find((x) => x.laukas === 'metai')?.reiksme;
  if (siulo.length && !(typeof statyta === 'number' && statyta < siemet - 2 && !radimai.some((x) => x.laukas === 'bukle' && x.reiksme === 'daline'))) klausti('priedai', 'Kas įeina į kainą', `${siulo.length === 1 ? PAV[siulo[0].id][0] : 'Šie priedai'} į kainą neįeina, bet galima pirkti atskirai. Ar pirksite?`, [
    { pav: siulo.length === 1 ? 'Taip, pirksiu' : 'Pirksiu viską', reiksme: reiksmes(siulo) }, ...(siulo.length > 1 ? siulo.map((x) => ({ pav: `Tik ${PAV[x.id][1]}`, reiksme: { ...reiksmes(siulo, 'nereikia'), ...reiksmes([x]) } })) : []), { pav: 'Nereikia', reiksme: reiksmes(siulo, 'nereikia') },
  ], [...new Set(siulo.map((x) => cit(x.i, x.g).replace(/^[\s•*✔✓·+-]+/, '')))].join('“, „'));

  // ---------- Vieta ----------
  const et = /(?:^|\n|[.;•✔-])[ \t]*(?:adresas|vieta|gyvenvietė|miestas)\s*[:–-]\s*(?!\d)([^\n]{3,60})/iu.exec(t), sl = (x: string) => suvienodinti(x);
  const raj = visi(String.raw`\b(\w+)\s+(?:raj(?:on\w*)?\b\.?|r\.|r\b(?=\s*(?:sav|,|$)))`).map((m) => ({ m, r: RAJONAI.find((x) => sl(x) === m[1]) })).find((x) => x.r);
  const gat = String.raw`(?!\s*(?:g\b|gatv|pl\b|plent|pr\b|al\b|r\b|raj|m\.\s*r))`;
  const mst = (k: number[]) => MIESTAI.flatMap((x) => k.flatMap((j) => { const m = new RegExp(String.raw`(?<!(?:\biki|\blink|\bnetoli|\bnuo|\bsalia|\bprie|\bkm\s+uz)\s+)\b${sl(x[j]).replace(/je$/, 'je?')}\b${gat}`).exec(f); return m ? [{ v: x[0], m }] : []; })).sort((a, b) => a.m.index - b.m.index || b.v.length - a.v.length)[0];
  const ms = mst([0, 2]) ?? mst([1]);
  const salia = MIESTAI.flatMap((x) => { const m = new RegExp(String.raw`\b(?:prie|km\s+uz)\s+${sl(x[1])}\b${gat}`).exec(f); return m && RAJONAI.some((r) => r === x[1]) ? [{ x, m }] : []; })[0];
  // Kai visas skelbimas vienoje eilutėje, adresas baigiasi ten, kur prasideda kambariai, plotas ar kaina.
  const adr: string[] = []; for (const x of et?.[1].split(/(?<=[,;])\s*/) ?? []) { if (/\d\s*(?:kamb|k\.|kv|m²|m2|€|eur|a\.|aukšt)|kain|plot|\bbut|\bnam|aukšt|kambar|parduod/iu.test(x)) break; adr.push(x); }
  const adresas = adr.join(' ').replace(/[\s,;.]+$/, '');
  if (et && /\p{L}{3}/u.test(adresas)) deti('vieta', 'Vieta', adresas, adresas, cit(et.index, et.index + et[0].indexOf(et[1]) + adresas.length).replace(/^[\s.;•✔-]+/, ''));
  else if (raj) { const v = `${raj.r} r.${ms && !raj.r!.startsWith(ms.v.slice(0, 4)) ? `, ${ms.v}` : ''}`; deti('vieta', 'Vieta', v, v, c(raj.m)); }
  else if (ms) deti('vieta', 'Vieta', ms.v, ms.v, c(ms.m));
  else if (salia) klausti('vieta', 'Vieta', `Skelbime „${c(salia.m)}“. Kur yra būstas?`, [{ pav: `${salia.x[1]} rajone`, reiksme: `${salia.x[1]} r.` }, { pav: `Pačiame mieste (${salia.x[0]})`, reiksme: salia.x[0] }], c(salia.m));
  else for (const [pav, kur] of MIKRORAJONAI) {
    // Kamienas be galūnės: „Dainavoj“, „Dainavos“, „Naujamiestyje“. Gatvė „Antakalnio g.“ taip pat rodo į tą patį rajoną.
    const m = yra(new RegExp(String.raw`\b${sl(pav).replace(/(?:ai|as|is|os|es|e|a)$/, '')}(?:ai|as|is|os|es|e|a|u|iu|io|o|yje|uose|iuose|ose|ese|oje|oj|eje|ej|e)\b`));
    if (m) { klausti('vieta', 'Miestas', `Kuriame mieste yra ${pav}? Nuo miesto priklauso šilumos kaina.`, kur.map((x) => ({ pav: x, reiksme: `${x}, ${pav}` })), c(m)); break; }
  }

  if (!tipas && radimai.length + abejones.length >= 2) { const m = yra(/\bbust\w*|\bparduod\w*/); abejones.unshift({ laukas: 'tipas', pav: 'Tipas', klausimas: 'Ką parduoda: butą ar namą?', variantai: [{ pav: 'Butą', reiksme: 'butas' }, { pav: 'Namą ar jo dalį', reiksme: 'namas' }], citata: m ? c(m) : '' }); }

  const sg = signalai(f, cit).filter((x) => !(x.id === 'pirmas' && tipas === 'namas'));
  // 10 % galioja tik antstolių varžytynėms: kiti aukcionai turi savo taisykles.
  const auk = sg.find((x) => x.id === 'aukcionas'), prad = radimai.find((x) => x.laukas === 'kaina')?.reiksme;
  if (auk && /\bantstol\w*(?!\w*\s+(?:arest|aprib|nera))/.test(f)) auk.tekstas = `Antstolio varžytynės: dalyvio mokestis paprastai ${NUMATYTIEJI.varzytyniu_mokestis.nuo} % pradinės kainos${typeof prad === 'number' ? `, čia apie ${euraiTiksliai((prad * NUMATYTIEJI.varzytyniu_mokestis.nuo) / 100)}` : ''}. Kaina gali kilti, o bute gali likti gyventojų.`;
  const zyme = (id: string, m: RegExpExecArray | undefined | null, tekstas: string, svoris: 1 | 2 | 3) => { if (m) sg.push({ id, tekstas, svoris, citata: c(m) }); };
  if (tipas === 'butas') {
    const nb = nebaigtas(f, siemet);
    if (nb) {
      // „Baigtumas 92 %“ bendras ženklas pasako silpniau: lieka vienas, tikslesnis.
      const k = sg.findIndex((x) => x.id === 'neiregistruota' && /baigt|pridu|pridav/.test(suvienodinti(x.citata))); if (k >= 0) sg.splice(k, 1, ...signalai(f.replace(/\b(?:baigtum|nebaigt|neprid)\w*/g, (x) => ' '.repeat(x.length)), cit).filter((x) => x.id === 'neiregistruota'));
      if (nb.m) sg.unshift({ id: 'neuzbaigta', tekstas: nb.tekstas(c), svoris: nb.svoris, citata: c(nb.m) });
    }
  }
  zyme('kaina_nuo', kand.find((x) => x.nuo)?.m, 'Kaina nurodyta „nuo“: jūsų būstas gali kainuoti daugiau.', 2);
  if (!dvi_) zyme('kaina_atskirai', kitos.find((m) => !irase.some((x) => (m.index >= x.i && m.index < x.g && x.kas === 'yra') || (x.suma !== null && [...m[0].matchAll(new RegExp(String.raw`(${SK})\s*${KART}?`, 'g'))].some((y) => Math.round(skaiciuoti(y[1]) * (y[2] ? 1000 : 1)) === x.suma))) && !/\b(?:ieina|iskaiciuot|iskaitant|imtinai|verte)\w*[^.;\n]{0,40}$/.test(pries(m.index, 60)) && /parkavim|garaz|sandeliuk|stovejim|aikstel/.test(pries(m.index, 60) + po(m.index, 60))), 'Ši suma mokama atskirai, į kainą jos neįtraukėme.', 2);
  zyme('kaina_mazinta', kv.find((x) => x.sena)?.m ?? yra(/\bkain\w*\s+(?:sumazin|nupigin|nuleist)\w*|\b(?:sumazint|nupigint)\w*\s+kain\w*/), 'Kaina jau mažinta. Paklauskite, kiek laiko skelbiama: tai argumentas derybose.', 1);
  const nuomosM = visi(String.raw`\b(?:nuom(?:a|os)|nuomojam\w*|isnuomot\w*|nuominink\w*|pajamos)\b[^.\n\d]{0,30}(${SK})\s*${EUR}\s*(?:\/|per)?\s*men`).find((m) => skaiciuoti(m[1]) >= 50 && skaiciuoti(m[1]) <= 5000);
  if (nuomosM && (kand.length || /\bparduo/.test(f))) deti('nuoma', 'Nuoma', skaiciuoti(nuomosM[1]), `${nuomosM[1]} €/mėn.`, c(nuomosM));
  // Nuomos skelbimo kaina būtų mėnesio nuoma, o ne pirkimo kaina.
  const nuoma = yra(/\b(?:is)?nuomoj(?:am|u|a)\w*|\bnuomai\b/);
  if (nuoma && !/\bparduo|\bpirk/.test(f) && !kand.length) return { radimai: [], abejones: [], signalai: [], perspejimas: { id: 'nuoma', tekstas: 'Tai nuomos skelbimas. Ši programa skaičiuoja, kiek kainuoja pirkti, todėl iš jo nieko neperkeliame.' } };
  const svet = [...f.matchAll(/\b(?:for\s+sale|apartment|flat|house|rooms?|bedrooms?|built|heating|price|floor|balcony|wohnung|zimmer|mieszkanie|pokoj\w*)\b/g)].length + [...f.matchAll(/[а-я]{4,}/g)].length, liet = [...f.matchAll(/\b(?:parduod|but[aou]|kamb|nam[aeou]|aukst|sildym|statyb|kain|plot|bukl|remont)\w*/g)].length;
  const perspejimas = svet >= 2 && svet > liet ? { perspejimas: { id: 'kalba' as const, tekstas: 'Tekstas nelietuviškas, todėl dalies dalykų nesupratome. Patikrinkite viską ir trūkstamus įrašykite ranka.' } } : {};
  return { ...perspejimas, radimai, abejones, signalai: sg.sort((a, b) => b.svoris - a.svoris) };
}
/** Ar daugiabutis dar statomas. `m` null: tekstas sako, kad baigtumas 100 %. */
function nebaigtas(f: string, siemet: number): { m: RegExpExecArray | null; svoris: 2 | 3; tekstas: (c: (m: RegExpExecArray) => string) => string } | null {
  const PABAIGA = ' Paklauskite, kada butas bus įregistruotas ir kas nutiks jūsų pinigams, jei statyba vėluos.';
  const visi = (r: RegExp) => [...f.matchAll(r)] as RegExpExecArray[];
  const pr = visi(/\bbaigtum\w*\s*(?:\w+\s+){0,3}?[:\-(]?\s*(\d{1,3})(?:[.,]\d+)?\s*(?:%|proc)\w*|(?<![\d.,])(\d{1,3})(?:[.,]\d+)?\s*(?:%|proc\w*\.?)\s*(?:\w+\s+)?baigtum\w*/g).map((m) => ({ m, v: +(m[1] ?? m[2]) })), maz = pr.find((x) => x.v < 100);
  if (maz) return { m: maz.m, svoris: 3, tekstas: () => `Namas dar nebaigtas: skelbime baigtumas ${maz.v} %.${PABAIGA}` };
  const KA = String.raw`(?:pridav\w*|pridu(?:ot|od)\w*|statyb\w*\s+(?:pabaig|baig|uzbaig)\w*|(?:pabaig|uzbaig)\w*\s+statyb\w*|raktu\s+(?:perdav|iteik)\w*|ikurtuv\w*)`, NUM = String.raw`(?:numat|planuoj|bus\b|zadam|tikim)\w*`;
  const d = visi(new RegExp(String.raw`(?:\b${NUM}\s+(?:\w+\s+){0,2})?\b${KA}[^.;,\n\d]{0,40}?(20\d\d)(?:\s*m\.?)?(?:\s*(?:[iv]+|[1-4])\s*(?:-?\w+\s+)?ketv\w*\.?)?|\b${NUM}\s+(?:\w+\s+){0,2}(20\d\d)\s*m?\.?\s*(?:[iv]+\s*ketv\w*\.?\s*)?${KA}|\b(20\d\d)\s*m?\.?[^.;,\n\d]{0,25}\b(?:bus|planuojam\w*|numatom\w*)\s+(?:\w+\s+)?(?:pridu|baigt|uzbaigt|pridav|statyb\w*\s+pabaig)\w*`, 'g'))
    .map((m) => ({ m, v: +(m[1] ?? m[2] ?? m[3]), num: new RegExp(`\\b${NUM}`).test(m[0]) })).filter((x) => x.v > siemet || (x.v === siemet && (x.num || /pabaig|ketv/.test(x.m[0]))) || (x.v === siemet - 1 && x.num)).sort((a, b) => b.v - a.v)[0];
  if (d) {
    const kas = /pridu|pridav/.test(d.m[0]) ? 'pridavimas' : /raktu/.test(d.m[0]) ? 'raktų perdavimas' : /ikurtuv/.test(d.m[0]) ? 'įkurtuvės' : 'statybos pabaiga', tikras = d.v > siemet || (d.v === siemet && d.num);
    return { m: d.m, svoris: tikras ? 3 : 2, tekstas: () => `${tikras ? 'Namas dar nebaigtas' : 'Namas gali būti dar nebaigtas'}: skelbime ${kas} ${kas === 'įkurtuvės' ? 'numatomos' : /pabaiga/.test(kas) ? 'numatoma' : 'numatomas'} ${d.v} m.${PABAIGA}` };
  }
  if (pr.length) return { m: null, svoris: 3, tekstas: () => '' };
  const st = visi(/\bbut\w*\s+(?:\w+\s+){0,2}(?:statomame|nebaigtame)\s+(?:\w+\s+){0,2}(?:nam|daugiabut|projekt|kvartal)\w*/g)[0];
  return st ? { m: st, svoris: 3, tekstas: (c) => `Namas dar nebaigtas: skelbime parašyta „${c(st)}“.${PABAIGA}` } : null;
}
const RENOV: Abejone['variantai'] = [{ pav: 'Visas namas', reiksme: 'taip' }, { pav: 'Tik butas', reiksme: 'ne' }];

interface TinkluDalis { miesto?: RegExpExecArray; vietinis?: RegExpExecArray; /** Tik galimybė prisijungti */ galima?: RegExpExecArray; /** Paminėta be paaiškinimo */ plikas?: RegExpExecArray }
/**
 * „Miesto“ ar „vietinis“ priskiriama vandeniui, nuotekoms arba abiem: „vietinis vandentiekis ir nuotekos“,
 * „vanduo miesto, kanalizacija vietinė“, „komunikacijos vietinės“. Miesto tinklai gatvėje dar nereiškia, kad namas prijungtas.
 */
export function tinklai(f: string): { vanduo: TinkluDalis; nuotekos: TinkluDalis } {
  const M = String.raw`(?:miest\w*|komunalin\w*|(?:kaimo|miestelio)(?=\s+vandentiek)|(?<=vandentiekis )(?:kaimo|miestelio)|centraliz\w*|centrin\w*|centr\.)`, V = String.raw`(?:vietin\w*|nuosav\w*|savas|sava|savi|savos|autonomin\w*|lokal\w*|individual\w*)`, B = String.raw`(?:${M}|${V})\b`;
  const D = String.raw`(?:geriam\w*\s+)?(?:vandentiek\w*|vand(?:uo|ens|eni|eniu)\b(?:\s+(?:tiekim\w*|ivad\w*))?|nuotek\w*(?:\s+(?:sistem\w*|salinim\w*|tinkl\w*))?|kanaliz\w*|komunikacij\w*|(?:inzinerin\w*\s+)?tinkl(?:ai|us|u|ais|uose)\b)`;
  const J = String.raw`\s*(?:,|\/|\+|&|\bir\b|\bbei\b|\bar\b)\s*(?:ir\s+)?`, SALT = String.raw`\s*(?:yra|taip\s+pat|is|irgi|prijungt\w*\s+prie|pajungt\w*\s+prie)?\s*[:\-(]?\s*(?:yra\s+|is\s+|prijungt\w*\s+prie\s+|pajungt\w*\s+prie\s+)?`;
  // Priekyje stovintis „miesto“ negalioja daiktavardžiui, kuris turi savo paaiškinimą: „miesto vandentiekis, nuotekos vietinės“.
  const SAVA = String.raw`(?:${B}|septik|valymo|biolog|issiurb|issemia|grezin|sulin)`, G = String.raw`(?:${D}\b(?:${J}${D}\b(?!${SALT}${SAVA}))*)`, G2 = String.raw`(?:${D}\b(?:${J}${D}\b)*)`, r = { vanduo: {} as TinkluDalis, nuotekos: {} as TinkluDalis }, uzimta: [number, number][] = [];
  const deti = (grupe: string, budas: string, m: RegExpExecArray) => {
    const i = m.index, g = i + m[0].length; if (uzimta.some(([a, b]) => i < b && g > a)) return; uzimta.push([i, g]);
    const pries = f.slice(Math.max(0, i - 40), i), po = f.slice(g, g + 45), abu = !/vand|nuotek|kanaliz/.test(grupe);
    if (/^\s*(?:(?:kol\s+kas|dar|deja)\s+){0,2}(?:nera|neatvest|neprijungt)/.test(po)) return; // „miesto kanalizacijos kol kas nėra“
    // „Prisijungti galima“, „gatvėje“, „planuojama“: tinklai šalia, namas neprijungtas. „Prijungta“ reiškia, kad jau veikia.
    const tikGalima = /^miest|^centr/.test(budas) && (/(?:galim\w*|prisijung(?:ti|im\w*)|planuoj\w*|numat\w*|atved\w*\s+iki|bus)\b[^.;\n]{0,28}$/.test(pries) || /^[^.;\n]{0,24}\b(?:planuoj|numat|zadam|bus\b|galim|salia|gatvej|prie\s+(?:sklyp|rib)|netoli|uz\s+\d+\s*m|(?:at|pri)vest\w*\s+iki)/.test(po)) && !/\b(?:prijungt|pajungt|ivest)\w*[^.;\n]{0,20}$/.test(pries);
    const raktas = tikGalima ? 'galima' : new RegExp('^' + V).test(budas) ? 'vietinis' : 'miesto';
    if (abu || /vand/.test(grupe)) r.vanduo[raktas] ??= m;
    if (abu || /nuotek|kanaliz/.test(grupe)) r.nuotekos[raktas] ??= m;
  };
  const visi = (x: string) => [...f.matchAll(new RegExp(x, 'g'))] as RegExpExecArray[];
  // „vanduo iš miesto tinklų“
  for (const m of visi(String.raw`\b(${G2})${SALT}(${B})\s+(?:inzinerin\w*\s+)?(?:tinkl|sistem)\w*`)) deti(m[1], m[2], m);
  // „vietinis vandentiekis ir nuotekos“
  for (const m of visi(String.raw`\b(${B})(?: +${B})? +(?:(?!sild|silum|duj|elektr|katil|ryki|kiem|garaz|sklyp|parkav)\w+\s+)?(${G})(?!${SALT}${SAVA})`)) deti(m[2], m[1], m);
  // „vandentiekis ir kanalizacija – miesto“
  for (const m of visi(String.raw`\b(${G2})${SALT}(${B})(?! +${D})`)) deti(m[1], m[2], m);
  // Likę pavieniai: „miesto vandentiekis, nuotekos vietinės“, „vanduo miesto kanalizacija vietinė“
  for (const m of visi(String.raw`\b(${D})${SALT}(${B})`)) deti(m[1], m[2], m);
  for (const m of visi(String.raw`\b(?:vandentiek\w*|kanalizac\w*)\b(?!\s+(?:nera|ne\w+))`)) if (!uzimta.some(([a, b]) => m.index < b && m.index + m[0].length > a) && !/\b(?:be|nera)\s+$/.test(f.slice(Math.max(0, m.index - 6), m.index))) r[/^v/.test(m[0]) ? 'vanduo' : 'nuotekos'].plikas ??= m;
  return r;
}

/** Tekstas čia jau suvienodintas: be nosinių, mažosiomis. */
const SIGNALAI: [string, RegExp, string, 1 | 2 | 3][] = [
  ['dalis', /\d\s*\/\s*\d+\s*(?:dal\w*|nam[oa]\b|but[oa]\b)|\bpuse\s+(?:\w+\s+)?nam\w*|\b(?:namo|buto|sklypo)\s+dal(?:is|i)\b|\bidealioj\w*\s+dal\w*/, 'Parduodama dalis, ne visas turtas. Paklauskite apie naudojimosi tvarką ir kitų savininkų pirmumo teisę.', 3],
  ['arestas', /\barest\w*|\bantstol\w*|\bvarzytyn\w*|\bikeist\w*|\bhipotek\w*/, 'Minimas įkeitimas, areštas ar varžytynės. Būtinas naujas Registrų centro išrašas.', 3],
  ['neiregistruota', /\bneiregistruot\w*|\bneiteisint\w*|\bnelegal\w*|(?<!100\s*(?:%|proc\w*\.?)\s*)\bbaigtum\w*\b(?!\s*(?:yra\s*)?[:\-]?\s*100)|\bnebaigt\w*\s+(?:\w+\s+)?(?:statyb|statyt|nam)\w*|\bneprid(?:uot|avim)\w*/, 'Statyba gali būti nebaigta arba neįteisinta. Bankas gali neduoti paskolos.', 3],
  ['bankrotas', /\bbankrot\w*|\bbankrutav\w*|\bbankrutuoj\w*|\bnemokum\w*/, 'Minimas bankrotas arba nemokumas. Parduoda administratorius arba pardavėjas nemokus, todėl prieš avansą pasitarkite su teisininku.', 3],
  ['uzufruktas', /\buzufrukt\w*|\biki\s+gyvos\s+galvos/, 'Kitas žmogus gali turėti teisę čia gyventi iki gyvos galvos. Pažiūrėkite registro išraše.', 3],
  ['aukcionas', /\baukcion\w*|\bvarzytyn\w*/, 'Parduodama aukcione. Kaina gali kilti, galioja kitos taisyklės ir terminai, todėl pirma perskaitykite sąlygas.', 3],
  ['nuomininkai', /\bnuominink\w*|\bnuomojam(?:as|a)\s+(?:\w+\s+)?(?:but|nam)\w*|\bisnuomot\w*|\bsu\s+nuomos\s+sutart\w*/, 'Čia gyvena nuomininkai. Paklauskite, ar sutartis įregistruota, iki kada galioja ir kas perduos depozitą, o ką tai reiškia jums, pasitikslinkite su notaru.', 2],
  ['sodai', /\bsodu\s+(?:bendrij|g\.|gatv)\w*|\bsodo\s+nam\w*|\bsod[oa]s?\s+su\s+nam\w*|\bsb\s+"/, 'Sodų bendrija: pasitikrinkite kelio priežiūrą, vandenį, nuotekas ir ar pastatas įregistruotas gyvenamuoju.', 2],
  ['patalpos', /\bkurybin\w*\s+dirbtuv\w*|\bnegyvenam\w*|\badministracin\w*\s+patalp\w*|\bloft\w*|\bapartament\w*/, 'Paskirtis gali būti negyvenamoji: kitokie mokesčiai, deklaravimas ir paskolos sąlygos.', 3],
  ['pirmas', /\bpirm(?:as|ame)\s+aukst(?:as|e)\b|(?<!\d)1\s*(?:-?as|-?ame)?\s*aukst(?:as|e)\b|(?<![\d.,/])1\s*\/\s*\d{1,2}\s*(?:a\b|aukst)/, 'Pirmas aukštas: patikrinkite rūsį po butu, drėgmę ir triukšmą.', 1],
  ['skubiai', /\bskub(?:iai|us)\w*/, 'Pardavėjas skuba. Tai argumentas derybose, bet paklauskite kodėl.', 1],
  ['derinama', /\b(?:derinam|deram|derinsim|derybos|nedidel\w*\s+deryb)\w*|galima\s+deretis/, 'Pats skelbimas sako, kad derėtis galima.', 1],
  ['tik_grynais', /\btik\s+(?:uz\s+)?gryn\w*|\bbe\s+(?:banko\s+)?paskolos\b(?!\s+(?:bendrij|nam(?:o|ui)\b|renovac|uz\s+(?:renovac|nam|bendrij)))/, 'Prašoma tik grynųjų arba be paskolos. Dažnai tai ženklas, kad bankas šio turto nekredituoja.', 3],
  ['pelesis', /\bpeles\w*|\bdregm\w*|\bdregn\w*/, 'Tekste minima drėgmė arba pelėsis. Apžiūroje pradėkite nuo kampų ir rūsio.', 2],
  ['servitutas', /\bservitut\w*/, 'Minimas servitutas: kiti žmonės arba tinklai turi teisę naudotis dalimi sklypo. Pažiūrėkite registro išraše, kur ir kam.', 2],
];
function signalai(f: string, cit: (i: number, g: number) => string): Signalas[] {
  return SIGNALAI.flatMap(([id, r, tekstas, svoris]) => {
    for (const m of f.matchAll(new RegExp(r.source, 'g'))) {
      // „be areštų“, „nėra pelėsio“, „neįkeistas“ nėra įspėjimas.
      // Po „be“ ir po kablelio paneigtas tik kilmininkas: „be remonto, areštuotas“ yra įspėjimas.
      const ng = id === 'tik_grynais' ? null : /\b(be|nera|neturi|nei|jokiu?|nebuvo)[^\S\n]+((?:(?!(?:bet|taciau|o|tik)\b)\w+[^\S\n]*,?[^\S\n]*){0,3})$/.exec(f.slice(Math.max(0, m.index! - 45), m.index));
      if (ng && ((ng[1] !== 'be' && !ng[2].includes(',')) || /(?:[ou]|[oe]s)$/.test(m[0]))) continue;
      if (/\b(?:tai\s+)?ne\s+$/.test(f.slice(Math.max(0, m.index! - 8), m.index))) continue;
      // Kaimynystė ir garažo dalis nėra šis būstas.
      if (id === 'patalpos' && /\b(?:salia|netoli|greta|kaimynyst\w*|aplink)\s+(?:(?!parduod|centr)\w+\s+){0,4}$/.test(f.slice(Math.max(0, m.index! - 60), m.index))) continue;
      if (id === 'dalis' && /^\s*(?:(?!(?:su|ir|bei|plius|kartu)\b)\w+\s+)?(?:garaz|parkav|sandeliuk|rusio|kelio|aikstel)/.test(f.slice(m.index! + m[0].length))) continue;
      return [{ id, tekstas, svoris, citata: cit(m.index!, m.index! + m[0].length) }];
    }
    return [];
  });
}
