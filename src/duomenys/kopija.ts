import type { Bustas, Finansai, Isvada, Meistras, Radinys } from '../tipai';
import { PUNKTAI } from '../apziura/punktai';
import { NUMATYTIEJI, suSavais } from '../skaiciai/ikainiai';
import { truksta } from '../skaiciai/kaina';
import { skaitytiPora, type Pora } from '../skaiciai/pora';
import { suvestine } from '../skaiciai/viskas';
import { irasytiVisa, visi, type Nuotrauka } from './db';
import { dabar, ikelti, naujasBustas, naujasId, pranestiLangams, vienodiRaktai, type Savi } from './saugykla';

export const PROGRAMA = 'ar-verta-pirkti', VERSIJA = 1;
interface FNuotrauka { id: string; bustas: string; punktas: string; laikas: number; tipas: string; duomenys: string }
export interface Kopija { bustai: Bustas[]; nuotraukos: Nuotrauka[]; finansai: Finansai | null; savi: Savi | null; pora?: Pora | null; meistras?: Meistras | null; /** Vieno būsto faile žmonių skaičiaus nėra: savą paliekame */ beAsmenu?: boolean }

const iTeksta = (d: ArrayBuffer) => { const u = new Uint8Array(d); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const isTeksto = (s: string) => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u.buffer; };

/** Visos eilutės nuo–iki nesuapvalintos, kad skaičiavimą būtų galima patikrinti kitur. */
export function rezultatai(b: Bustas, f: Finansai, savi: Savi) {
  if (truksta(b).length) return null;
  const ik = suSavais(savi), s = suvestine(b, f, ik), e = (x: { id: string; pav: string; nuo: number; iki: number }) => ({ id: x.id, pav: x.pav, nuo: x.nuo, iki: x.iki });
  const laik = (n: 10 | 20) => ({ eilutes: s.tk.laikotarpis[n].eilutes.eilutes.map(e), viso: s.tk.laikotarpis[n].viso, neitraukta: s.tk.galimos[n].eilutes.map(e) });
  return {
    pirkimas: s.tk.pirkimas.eilutes.map(e), remontas: s.tk.remontas.eilutes.map(e), namasIrSklypas: s.tk.sklypas?.eilutes.map(e) ?? [], tikrojiPirkimoKaina: s.tk.isKarto, per10: laik(10), per20: laik(20),
    imoka: e(s.imoka), bustoMenuo: e(s.busto), nuolaida: s.siulyti.suma, siulyti: s.siulyti.pasiulymas ? { nuo: s.siulyti.pasiulymas.nuo, iki: s.siulyti.pasiulymas.iki } : null,
  };
}

/** Vieno būsto failas gali keliauti kitam žmogui, todėl pajamų ir kitų skolų į jį nededame. */
export async function eksportas(id?: string): Promise<string> {
  const { bustai, finansai, savi, pora, meistras } = dabar(), b = id ? bustai.filter((x) => x.id === id) : bustai, ids = new Set(b.map((x) => x.id));
  const n = (await visi<Nuotrauka>('nuotraukos')).filter((x) => ids.has(x.bustas));
  const kl = !!id && b.every((x) => x.uzsakymas); // Kliento būsto faile meistro asmeninių pinigų ir savų įkainių neturi būti.
  const f = kl ? undefined : id ? { ...finansai, pajamos: null, kitosImokos: null, turiu: null, gyvenimas: null, asmenys: null } : finansai;
  return JSON.stringify({
    programa: PROGRAMA, versija: VERSIJA, sukurta: new Date().toISOString(), apimtis: id ? 'vienas' : 'visi',
    pastaba: 'Tai ne turto vertinimas ir ne finansinė konsultacija.', bustai: b, finansai: f, savi: kl ? undefined : savi, ...(id || !pora ? {} : { pora }), ...(id || !(meistras.vardas || meistras.kontaktai || meistras.kvalifikacija) ? {} : { meistras }),
    rezultatai: Object.fromEntries((kl ? [] : b).map((x) => [x.id, rezultatai(x, finansai, savi)])), ikainiai: kl ? undefined : suSavais(savi),
    nuotraukos: n.map((x): FNuotrauka => ({ ...x, duomenys: iTeksta(x.duomenys) })),
  }, null, 1);
}

export class KopijosKlaida extends Error {}
type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Obj) : {});
const sk = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 && x < 1e10 ? x : null);
const tx = (x: unknown, n: number) => (typeof x === 'string' ? x.slice(0, n) : '');
const ID = /^[\w-]{1,64}$/;
const is = <T extends string>(x: unknown, s: readonly T[], k: T): T => (s.includes(x as T) ? (x as T) : k);
const TAIP = ['taip', 'ne', 'nezinoma'] as const, ELEM = ['langai', 'elektra', 'vamzdynai', 'vonia', 'stogas', 'katilas', 'fasadas', 'nuotekos', 'vanduo'] as const;
const SK_LAUKAI = ['kaina', 'plotas', 'metai', 'kambariai', 'aukstas', 'aukstu', 'renovImoka', 'renovMetai', 'bendrijosSkola', 'bendrijosMokestis', 'sildymasMetams', 'kwhM2', 'objektai', 'vertinimas', 'remontoSamata', 'mokestineVerte', 'sklypas', 'nuoma'] as const;

const diena = (x: unknown) => { const s = tx(x, 10), d = /^20\d\d-\d\d-\d\d$/.test(s) ? new Date(`${s}T00:00:00Z`) : null; return d && !Number.isNaN(+d) && d.toISOString().slice(0, 10) === s ? s : null; };
/** Iš svetimo failo imame tik pažįstamus laukus ir leistinas reikšmes. */
function bustas(y: unknown, yraNuotrauka: (id: string, bustas: string) => boolean): Bustas | null {
  const x = obj(y);
  if (typeof x.id !== 'string' || !ID.test(x.id)) return null;
  const b = naujasBustas({ id: x.id, sukurta: sk(x.sukurta) ?? (Number(x.sukurta) || Date.now()), pakeista: Number(x.pakeista) || Date.now() });
  for (const k of SK_LAUKAI) b[k] = sk(x[k]);
  b.pavadinimas = tx(x.pavadinimas, 90); b.vieta = tx(x.vieta, 90); b.skelbimas = tx(x.skelbimas, 20000);
  b.tipas = is(x.tipas, ['butas', 'namas'], 'butas');
  b.sienos = is(x.sienos, ['blokinis', 'murinis', 'monolitinis', 'karkasinis', 'medinis', 'nezinoma'], 'nezinoma');
  b.sildymas = is(x.sildymas, ['centrinis', 'dujos', 'elektra', 'siurblys', 'kietas', 'nezinoma'], 'nezinoma');
  b.klase = is(x.klase, ['A++', 'A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'nezinoma'], 'nezinoma');
  b.bukle = is(x.bukle, ['naujas', 'tvarkingas', 'kosmetinis', 'vidutinis', 'kapitalinis', 'daline', 'nezinoma'], 'nezinoma');
  b.renovuotas = is(x.renovuotas, TAIP, 'nezinoma'); b.renovacijaPlanuojama = is(x.renovacijaPlanuojama, TAIP, 'nezinoma'); b.gyvens = is(x.gyvens, TAIP, 'nezinoma');
  b.notaras = is(x.notaras, ['per_puse', 'pirkejas'], 'pirkejas');
  { const k = obj(x.buvusiKaina), v = sk(k.kaina), d = sk(k.data ? Number(k.data) / 1000 : null); b.buvusiKaina = v && d ? { kaina: v, data: Number(k.data) } : null; const n = Number(x.kainaNuo); b.kainaNuo = n > 0 && n < 1e14 ? n : null; }
  for (const p of ['virtuve', 'parkavimas', 'sandeliukas'] as const) { const y = obj(obj(x.priedai)[p]); if (['yra', 'reikia', 'nereikia'].includes(y.kas as string)) b.priedai[p] = { kas: y.kas as 'yra', suma: sk(y.suma) }; }
  b.dalis = tx(x.dalis, 90); b.uzbaigta = is(x.uzbaigta, TAIP, 'nezinoma'); b.rusys = is(x.rusys, TAIP, 'nezinoma');
  b.vanduo = is(x.vanduo, ['miesto', 'grezinys', 'sulinys', 'nezinoma'], 'nezinoma'); b.nuoteku = is(x.nuoteku, ['miesto', 'valymo', 'septikas', 'duobe', 'nezinoma'], 'nezinoma');
  b.matavimai = is(x.matavimai, ['kadastriniai', 'preliminarus', 'nezinoma'], 'nezinoma'); b.kelias = is(x.kelias, ['bendras', 'servitutas', 'privatus', 'nezinoma'], 'nezinoma');
  b.apziurosTipas = is(x.apziurosTipas, ['blokinis', 'murinis', 'karkasinis', 'medinis', 'naujas', ''], '') || null;
  b.panasus = Array.isArray(x.panasus) ? x.panasus.map(sk).filter((n): n is number => !!n).slice(0, 20) : [];
  const el = obj(x.elementai);
  for (const k of ELEM) if (['pakeista', 'sena', 'nezinoma'].includes(el[k] as string)) b.elementai[k] = el[k] as never;
  const sv = obj(x.savininkas);
  for (const k of ELEM) { const z = obj(sv[k]), m = sk(z.metai); if (['taip', 'ne', 'nezino'].includes(z.keista as string)) (b.savininkas ??= {})[k] = { keista: z.keista as never, metai: m && m >= 1800 && m <= 2100 ? m : null, ...(['pakeista', 'sena', 'nezinoma'].includes(z.buvo as string) && { buvo: z.buvo as never }) }; }
  const ap = obj(x.apziura);
  if (x.uzsakymas && typeof x.uzsakymas === 'object' && !Array.isArray(x.uzsakymas)) {
    const u = obj(x.uzsakymas);
    b.uzsakymas = { klientas: tx(u.klientas, 90), data: diena(u.data) ?? new Date().toLocaleDateString('sv'), isvada: tx(u.isvada, 3000), savi: (Array.isArray(u.savi) ? u.savi : []).map(obj).filter((s) => /^sav_[\w-]{1,60}$/.test(tx(s.id, 64))).filter((s, k, v) => v.findIndex((y) => y.id === s.id) === k).slice(0, 100).map((s) => ({ id: s.id as string, pav: tx(s.pav, 90) })) };
  }
  for (const { id, galiNebuti } of [...PUNKTAI, ...(b.uzsakymas?.savi ?? [])] as { id: string; galiNebuti?: boolean }[]) {
    const r = obj(ap[id]), n: Radinys = {};
    if (['gerai', 'blogai', 'nematau', ...(galiNebuti ? ['nera'] : [])].includes(r.atsakymas as string)) n.atsakymas = r.atsakymas as Radinys['atsakymas'];
    if (tx(r.pastaba, 500)) n.pastaba = tx(r.pastaba, 500);
    if (sk(r.samata) !== null) n.samata = sk(r.samata);
    if (r.saugu === true) n.saugu = true;
    if (['smulku', 'viskas', 'nezinau'].includes(r.apimtis as string)) n.apimtis = r.apimtis as Radinys['apimtis'];
    if ([1, 2, 3].includes(r.svarba as number)) n.svarba = r.svarba as Radinys['svarba'];
    if (Array.isArray(r.nuotraukos)) n.nuotraukos = r.nuotraukos.filter((i): i is string => typeof i === 'string' && yraNuotrauka(i, x.id as string)).filter((i, k, v) => v.indexOf(i) === k);
    if (Object.keys(n).length) b.apziura[id] = n;
  }
  if (Array.isArray(x.siusta)) b.siusta = x.siusta.filter((i): i is string => PUNKTAI.some((p) => p.id === i)).slice(0, 60);
  const v = obj(x.apziurosVieta);
  if (PUNKTAI.some((p) => p.id === v.id)) b.apziurosVieta = { rezimas: is(v.rezimas, ['butini', 'visi', 'likusios'], 'butini'), id: v.id as string };
  for (const [k, w] of Object.entries(obj(x.klausimai)).slice(0, 300)) if (ID.test(k) && k !== '__proto__') b.klausimai[k] = { gauta: obj(w).gauta === true, atsakymas: tx(obj(w).atsakymas, 300), ...(['taip', 'ne', 'hipoteka'].includes(obj(w).isvada as string) && { isvada: obj(w).isvada as Isvada }) };
  b.klausimai = vienodiRaktai(b.klausimai);
  if (x.po && typeof x.po === 'object') {
    const p = obj(x.po), r = (o: unknown) => Object.entries(obj(o)).slice(0, 60).filter(([k]) => ID.test(k) && k !== '__proto__');
    b.po = { data: diena(p.data), atlikta: Object.fromEntries(r(p.atlikta).filter(([, v]) => v === true).map(([k]) => [k, true])), rodmenys: Object.fromEntries(r(p.rodmenys).map(([k, v]) => [k, tx(v, 90)])) };
  }
  return b;
}

export function perskaityti(tekstas: string): Kopija {
  if (!tekstas.trim()) throw new KopijosKlaida('Failas tuščias. Pasirinkite kitą atsarginę kopiją.');
  let x: Obj;
  try { x = JSON.parse(tekstas); } catch { throw new KopijosKlaida('Failas sugadintas arba ne iki galo atsisiųstas. Atsisiųskite kopiją iš naujo.'); }
  if (!x || obj(x).programa !== PROGRAMA) throw new KopijosKlaida('Tai ne „Ar verta pirkti?“ kopija. Jos vardas prasideda „ar-verta-pirkti“.');
  if (typeof x.versija !== 'number' || !Array.isArray(x.bustai)) throw new KopijosKlaida('Kopija sugadinta: joje nėra būstų sąrašo.');
  if (x.versija > VERSIJA) throw new KopijosKlaida('Kopija padaryta naujesne programos versija. Atnaujinkite programą ir bandykite dar kartą.');
  const nuotraukos: Nuotrauka[] = [];
  for (const y of Array.isArray(x.nuotraukos) ? x.nuotraukos : []) {
    const n = obj(y);
    if (typeof n.id !== 'string' || !ID.test(n.id) || typeof n.bustas !== 'string' || typeof n.duomenys !== 'string' || nuotraukos.some((z) => z.id === n.id)) continue;
    try { nuotraukos.push({ id: n.id, bustas: n.bustas, punktas: tx(n.punktas, 64), laikas: sk(n.laikas) ?? Date.now(), tipas: is(n.tipas, ['image/jpeg', 'image/png', 'image/webp'], 'image/jpeg'), duomenys: isTeksto(n.duomenys) }); } catch { throw new KopijosKlaida('Kopijoje sugadinta nuotrauka. Atsisiųskite kopiją iš naujo.'); }
  }
  const kieno = new Map(nuotraukos.map((n) => [n.id, n.bustas]));
  const bustai = x.bustai.map((b) => bustas(b, (i, id) => kieno.get(i) === id));
  if (bustai.some((b) => !b)) throw new KopijosKlaida('Kopija sugadinta: vieno būsto duomenų perskaityti nepavyko.');
  let finansai: Finansai | null = null, savi: Savi | null = null;
  if (x.finansai) {
    const f = obj(x.finansai), n = (k: string) => sk(f[k]), proc = (k: string) => { const v = n(k); return v !== null && v <= 20 ? v : null; }, sveikas = (k: string, d: number, maks: number) => Math.min(maks, Math.max(1, Math.round(n(k) ?? d)));
    finansai = {
      pradinis: n('pradinis'), terminas: Math.min(30, Math.max(1, n('terminas') ?? 30)), euribor: proc('euribor'), marza: proc('marza'), budas: is(f.budas, ['anuitetas', 'linijinis'], 'anuitetas'), eile: is(f.eile, ['pirmas', 'turi', 'antra'], 'pirmas'), jaunaSeima: f.jaunaSeima === true,
      pajamos: n('pajamos'), kitosImokos: n('kitosImokos'), turiu: n('turiu'), gyvenimas: n('gyvenimas'), asmenys: sveikas('asmenys', 2, 12), suPaskola: f.suPaskola !== false, metai: sveikas('metai', 10, 25),
      spejimai: Object.fromEntries((['bustoAug', 'nuomosAug', 'graza'] as const).flatMap((k) => { const v = obj(f.spejimai)[k]; return typeof v === 'number' && v >= -5 && v <= 15 ? [[k, v]] : []; })),
    };
  }
  if (x.savi) { savi = {}; const s = obj(x.savi); for (const k of Object.keys(NUMATYTIEJI)) { const v = obj(s[k]), a = sk(v.nuo), z = sk(v.iki); if (a !== null && z !== null && a <= z) savi[k] = { nuo: a, iki: z }; } }
  return { bustai: bustai as Bustas[], nuotraukos, finansai, savi, pora: skaitytiPora(x.pora), meistras: x.meistras ? { vardas: tx(obj(x.meistras).vardas, 90), kontaktai: tx(obj(x.meistras).kontaktai, 90), kvalifikacija: tx(obj(x.meistras).kvalifikacija, 90) } : null, beAsmenu: x.apimtis === 'vienas' || sk(obj(x.finansai).asmenys) === null };
}

/** Įrašo vienu veiksmu. `esami`: ką daryti su būstais, kurie čia jau yra. */
export async function importuoti(k: Kopija, esami: 'keisti' | 'palikti', suFinansais: boolean) {
  const yra = new Set(dabar().bustai.map((b) => b.id)), b = k.bustai.filter((x) => esami === 'keisti' || !yra.has(x.id)), ids = new Set(b.map((x) => x.id));
  const senos = (await visi<Nuotrauka>('nuotraukos')), trinti = senos.filter((n) => ids.has(n.bustas)).map((n) => n.id);
  // Jei tokia nuotraukos žyma jau priklauso kitam būstui, duodame naują.
  const svetimos = new Set(senos.filter((n) => !ids.has(n.bustas)).map((n) => n.id)), kita = new Map<string, string>();
  const nuotraukos = k.nuotraukos.filter((n) => ids.has(n.bustas)).map((n) => { if (!svetimos.has(n.id)) return n; const id = naujasId(); kita.set(n.id, id); return { ...n, id }; });
  if (kita.size) for (const x of b) for (const r of Object.values(x.apziura)) if (r.nuotraukos) r.nuotraukos = r.nuotraukos.map((i) => kita.get(i) ?? i);
  // Vieno būsto faile pajamų nėra: savų neištriname.
  const d = dabar().finansai, f = k.finansai && { ...k.finansai, asmenys: k.beAsmenu ? d.asmenys : k.finansai.asmenys, pajamos: k.finansai.pajamos ?? d.pajamos, kitosImokos: k.finansai.kitosImokos ?? d.kitosImokos, turiu: k.finansai.turiu ?? d.turiu, gyvenimas: k.finansai.gyvenimas ?? d.gyvenimas };
  // Meistro vardas: tuščią užpildome visada, savo pakeičiame tik paprašius.
  const mv = k.meistras && (suFinansais || !dabar().meistras.vardas.trim()) ? [['meistras', k.meistras] as [string, unknown]] : [];
  await irasytiVisa(b, nuotraukos, [...mv, ...(suFinansais ? [...(f ? [['finansai', f] as [string, unknown]] : []), ...(k.pora ? [['pora', k.pora] as [string, unknown]] : []), ...(k.savi ? [['savi', k.savi] as [string, unknown]] : []), ] : [])], trinti);
  await ikelti(); pranestiLangams();
  globalThis.navigator?.storage?.persist?.().catch(() => {});
  return b.length;
}
