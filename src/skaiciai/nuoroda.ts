import { isnarstyti } from './skelbimas';
import type { Bustas, Finansai, Radinys } from '../tipai';
import { PUNKTAI } from '../apziura/punktai';
import { perskaityti, PROGRAMA, VERSIJA } from '../duomenys/kopija';
import { naujasBustas, TUSCI_FINANSAI } from '../duomenys/saugykla';
import { miestas } from './ikainiai';
import { issiaiskinta } from './nuosprendis';
import { truksta } from './kaina';
import { MIESTAI, RAJONAI } from './vietos';

/** Ilgesnio kodo net neskaitome: tikras būna kelių šimtų ženklų. */
export const ILGIAUSIAS = 20000;
const NUORODOS_VERSIJA = 1;

/**
 * Kas keliauja nuorodoje. Surašyti VISI laukai: pridėjus naują, TypeScript neleis pamiršti nuspręsti, ar jį rodyti svetimam.
 * Kas keičia skaičius: taip. Kas pasako apie žmogų, jo pokalbius ar nuotraukas: ne.
 */
const BUSTO: Record<keyof Bustas, boolean> = {
  tipas: true, kaina: true, plotas: true, metai: true, kambariai: true, aukstas: true, aukstu: true, sienos: true, sildymas: true, klase: true, bukle: true,
  renovuotas: true, renovacijaPlanuojama: true, renovImoka: true, renovMetai: true, bendrijosSkola: true, bendrijosMokestis: true, sildymasMetams: true, kwhM2: true, objektai: true,
  sklypas: true, vanduo: true, nuoteku: true, matavimai: true, kelias: true, uzbaigta: true, rusys: true, remontoSamata: true, vertinimas: true, notaras: true, gyvens: true, mokestineVerte: true,
  elementai: true, apziurosTipas: true, panasus: true, nuoma: true, priedai: true,
  // Šiuos sutvarkome atskirai: vardas ir vieta pagal varnelę, iš apžiūros tik atsakymai ir sumos.
  pavadinimas: false, vieta: false, dalis: false, apziura: false,
  id: false, sukurta: false, pakeista: false, skelbimas: false, siusta: false, savininkas: false, apziurosVieta: false, klausimai: false, po: false, uzsakymas: false, buvusiKaina: false, kainaNuo: false,
};
const FINANSU: Record<keyof Finansai, boolean> = {
  pradinis: true, terminas: true, euribor: true, marza: true, budas: true, eile: true, jaunaSeima: true, suPaskola: true,
  pajamos: false, kitosImokos: false, turiu: false, gyvenimas: false, asmenys: false, metai: false, spejimai: false,
};

type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Obj) : {});
const pakeisti = <T extends object>(x: T, tuscias: T, leisti: Record<keyof T, boolean>): Obj => Object.fromEntries((Object.keys(leisti) as (keyof T & string)[])
  .filter((k) => leisti[k] && x[k] !== undefined && JSON.stringify(x[k]) !== JSON.stringify(tuscias[k])).map((k) => [k, x[k]]));

const lygiai = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const zodis = (z: string, v: string) => new RegExp(`(?<![\\p{L}])${lygiai(z)}(?![\\p{L}])`, 'u').test(v);
/** Iš laisvai įrašytos vietos palieka tik miestą arba rajoną. Kitų žodžių neperduodame, net jei jų neatpažinome. */
export function tikMiestas(vieta: string): string {
  const m = miestas(vieta);
  if (m) return m;
  const v = lygiai(vieta).replace(/[\p{L}-]+\s+(?:g|gatv\p{L}*|pl|plent\p{L}*|pr|prosp\p{L}*|al|alej\p{L}*|skg|skersg\p{L}*|tak\p{L}*|kel\p{L}*|a)(?!\p{L})\.?/gu, ' ');
  const raj = RAJONAI.find((r) => new RegExp(`(?<![\\p{L}])${lygiai(r)}\\s+(?:r|raj|rajon\\p{L}*|sav\\p{L}*)(?![\\p{L}])`, 'u').test(v));
  const kur = raj ? `${raj} r.` : MIESTAI.find(([vard, , viet]) => zodis(vard, v) || zodis(viet, v))?.[0] ?? '';
  return miestas(kur) ? '' : kur; // miestas pagal šilumos kainas turi likti toks pats, koks buvo
}

const iKoda = (t: string) => { let s = ''; for (const x of new TextEncoder().encode(t)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const isKodo = (k: string) => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0)));

const TRUMPAI = { gerai: 'g', blogai: 'b', nematau: 'n', nera: 'x' } as const;
/** Atsakymai sąrašais („g: langai stovai“): pilna apžiūra telpa į žinutę. Pastabų ir nuotraukų čia nėra. */
function apziuraTrumpai(a: Bustas['apziura']): Obj {
  const r: Record<string, string> = {}, d: Obj = {};
  for (const { id } of PUNKTAI) {
    const x = a[id];
    if (!x) continue;
    if (x.atsakymas) { const k = TRUMPAI[x.atsakymas]; r[k] = r[k] ? `${r[k]} ${id}` : id; }
    const s: Radinys = { ...(x.samata != null && { samata: x.samata }), ...(x.apimtis && { apimtis: x.apimtis }), ...(x.svarba && { svarba: x.svarba }), ...(x.saugu && { saugu: true }) };
    if (Object.keys(s).length) d[id] = s;
  }
  return { ...r, ...(Object.keys(d).length && { d }) };
}
function apziuraPilnai(y: unknown): Obj {
  const x = obj(y), r = new Map<string, Obj>();
  for (const [id, s] of Object.entries(obj(x.d))) r.set(id, { samata: obj(s).samata, apimtis: obj(s).apimtis, svarba: obj(s).svarba, saugu: obj(s).saugu });
  for (const [a, k] of Object.entries(TRUMPAI)) if (typeof x[k] === 'string') for (const id of (x[k] as string).split(' ')) r.set(id, { ...r.get(id), atsakymas: a });
  return Object.fromEntries(r);
}

/** Būstas ir paskolos sąlygos viename žodyje. Be adreso lieka tik miestas, nes nuo jo priklauso šilumos kaina. */
/** Skelbimo teksto nesiunčiame, bet pavojų nutylėti negalima: keliauja tik ženklo vardas, o gavėjas mato mūsų sakinį. */
const ZENKLAI: Record<string, string> = {
  dalis: 'Parduodama 1/2 dalis.', arestas: 'Turtas areštuotas arba įkeistas.', neiregistruota: 'Pastatas neįregistruotas.', neuzbaigta: 'Butas, baigtumas 90 %.', bankrotas: 'Bankrotas.', uzufruktas: 'Uzufruktas.', aukcionas: 'Aukcionas.', patalpos: 'Negyvenamosios patalpos.', tik_grynais: 'Tik grynais.', nuomininkai: 'Gyvena nuomininkai.', sodai: 'Sodo namas.', pelesis: 'Pelėsis.', servitutas: 'Servitutas.',
};
const ZINO = ['d_ntr', 'd_dalis_d', 'd_bankas_d'];
export const ZENKLU_VARDAI = Object.keys(ZENKLAI);
const zenkluTekstas = (y: unknown) => (typeof y === 'string' ? y.split(' ').slice(0, 13).filter((k) => Object.hasOwn(ZENKLAI, k)).map((k) => `Siuntėjo skelbime: ${ZENKLAI[k]}`).join('\n') : '');

export function sukurtiKoda(b: Bustas, f: Finansai, suAdresu: boolean): string {
  const x = pakeisti(b, naujasBustas(), BUSTO), vieta = suAdresu ? b.vieta : tikMiestas(b.vieta), a = apziuraTrumpai(b.apziura);
  if (Array.isArray(x.panasus)) x.panasus = x.panasus.slice(0, 20);
  if (vieta) x.vieta = vieta;
  if (suAdresu && b.pavadinimas) x.pavadinimas = b.pavadinimas;
  // Laisvas tekstas: be adreso paliekame tik pačią dalį („1/2“).
  if (b.dalis) x.dalis = suAdresu ? b.dalis : /\d+\s*\/\s*\d+/.exec(b.dalis)?.[0] ?? 'dalis';
  if (Object.keys(a).length) x.apziura = a;
  const zen = b.skelbimas ? isnarstyti(b.skelbimas).signalai.map((q) => q.id).filter((q) => Object.hasOwn(ZENKLAI, q)) : [];
  if (zen.length) x.zenklai = zen.join(' ');
  // Kas jau išsiaiškinta, siunčiame tik vardais, be atsakymų: kitaip šeima matytų griežtesnį sakinį nei siuntėjas.
  const zino = [...zen.filter((q) => issiaiskinta(b, q)).map((q) => `${b.klausimai[`s_${q}`].isvada === 'hipoteka' ? 'h' : 's'}_${q}`), ...ZINO.filter((q) => b.klausimai[q]?.gauta)];
  if (zino.length) x.zino = zino.join(' ');
  return iKoda(JSON.stringify({ v: NUORODOS_VERSIJA, b: x, f: pakeisti(f, TUSCI_FINANSAI, FINANSU) }));
}

const tarp = (n: number | null, a: number, z: number) => n === null || (n >= a && n <= z);
/** Nuoroda svetima, todėl ją tikrina tas pats kodas kaip ir atsarginę kopiją. Bloga: null, klaidos nemeta. */
export function skaitytiKoda(kodas: string): { b: Bustas; f: Finansai } | null {
  try {
    if (typeof kodas !== 'string' || !kodas || kodas.length > ILGIAUSIAS || !/^[\w-]+$/.test(kodas)) return null;
    const x = obj(JSON.parse(isKodo(kodas)));
    if (x.v !== NUORODOS_VERSIJA) return null;
    // Imame tik tuos laukus, kuriuos patys dedame: kad ir ką kas įrašytų, pajamų ar užsakymo čia neatsiras.
    const y = obj(x.b), z = obj(x.f), tik = (o: Obj, l: Record<string, boolean>) => Object.fromEntries(Object.entries(o).filter(([k]) => Object.hasOwn(l, k) && l[k]));
    const k = perskaityti(JSON.stringify({
      programa: PROGRAMA, versija: VERSIJA, finansai: tik(z, FINANSU),
      bustai: [{ ...tik(y, BUSTO), pavadinimas: y.pavadinimas, vieta: y.vieta, dalis: y.dalis, apziura: apziuraPilnai(y.apziura), id: 'gauta', sukurta: Date.now(), pakeista: Date.now() }],
    }));
    const b = k.bustai[0], f = k.finansai;
    if (b) { b.skelbimas = zenkluTekstas(y.zenklai); if (typeof y.zino === 'string') for (const q of y.zino.split(' ').slice(0, 20)) { if (ZINO.includes(q)) b.klausimai[q] = { gauta: true }; else if (/^[sh]_/.test(q) && Object.hasOwn(ZENKLAI, q.slice(2))) b.klausimai[`s_${q.slice(2)}`] = { gauta: true, isvada: q[0] === 'h' ? 'hipoteka' : 'taip' }; } }
    if (!b || !f || truksta(b).length || !tarp(b.kaina, 1, 99999999) || !tarp(b.plotas, 1, 100000) || !tarp(b.metai, 1000, 2100)) return null;
    return { b, f };
  } catch { return null; }
}
