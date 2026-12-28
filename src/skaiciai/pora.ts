import type { Bustas, Intervalas } from '../tipai';

export type Svarba = 'butina' | 'svarbu' | 'nesvarbu';
export const SVARBOS: [Svarba, string][] = [['butina', 'Būtina'], ['svarbu', 'Svarbu'], ['nesvarbu', 'Nesvarbu']];
export type Ats = Record<string, Svarba>;
export interface Zmogus { vardas: string; ats: Ats; /** Daugiausia, kiek sutiktų išleisti iš karto, su remontu */ riba: number | null; baigta: boolean; /** Atsakymai atėjo kodu iš kito telefono */ kodu?: boolean }
export interface Pora { zmones: [Zmogus, Zmogus]; /** Ką žmonės patys pažymėjo apie būstą, kai programa nežino */ bustai: Record<string, Record<string, 'taip' | 'ne'>> }
export const tuscias = (): Zmogus => ({ vardas: '', ats: {}, riba: null, baigta: false });
export const naujaPora = (): Pora => ({ zmones: [tuscias(), tuscias()], bustai: {} });

export interface Kriterijus { id: string; pav: string; /** Apie ką kalbėtis, jei nesutariate */ klausimas: string; /** null: iš duomenų nežinome, pažymi patys */ tinka: (b: Bustas) => 'taip' | 'ne' | null }
const jei = (x: boolean | null) => (x === null ? null : x ? 'taip' : 'ne');
export const KRITERIJAI: Kriterijus[] = [
  { id: 'gyventi', pav: 'Gyventi galima iš karto, be remonto', klausimas: 'Kiek mėnesių galėtumėte gyventi remonte arba nuomotis kitur?', tinka: (b) => jei(b.bukle === 'nezinoma' ? null : ['naujas', 'tvarkingas'].includes(b.bukle)) },
  { id: 'kambariai', pav: 'Bent trys kambariai', klausimas: 'Kam reikia trečio kambario: vaikui, darbui ar svečiams?', tinka: (b) => jei(b.kambariai === null ? null : b.kambariai >= 3) },
  { id: 'plotas', pav: 'Bent 60 m²', klausimas: 'Ko dabar netelpa ir ar to tikrai reikia?', tinka: (b) => jei(b.plotas === null ? null : b.plotas >= 60) },
  { id: 'kiemas', pav: 'Nuosavas kiemas', klausimas: 'Kas prižiūrės kiemą ir kiek valandų per savaitę?', tinka: (b) => (b.tipas === 'namas' ? 'taip' : null) },
  { id: 'aukstas', pav: 'Ne pirmas ir ne paskutinis aukštas', klausimas: 'Kas blogiau: triukšmas ir langai prie žemės ar stogas virš galvos?', tinka: (b) => jei(b.tipas === 'namas' ? true : b.aukstas === null || (b.aukstas > 1 && b.aukstu === null) ? null : b.aukstas > 1 && b.aukstas < b.aukstu!) },
  { id: 'siltas', pav: 'Šiltas namas: klasė C ar geresnė', klausimas: 'Ar sutinkate žiemą mokėti daugiau, jei būstas pigesnis?', tinka: (b) => jei(b.klase === 'nezinoma' ? null : ['A++', 'A+', 'A', 'B', 'C'].includes(b.klase)) },
  { id: 'naujas', pav: 'Statytas po 2000 metų', klausimas: 'Ko bijote sename name: vamzdžių, kaimynų ar išvaizdos?', tinka: (b) => jei(b.metai === null ? null : b.metai > 2000) },
  { id: 'darbas', pav: 'Arti darbo', klausimas: 'Kiek minučių kelio į vieną pusę dar pakeliama?', tinka: () => null },
  { id: 'mokykla', pav: 'Arti mokykla ar darželis', klausimas: 'Kas vežios vaikus, jei mokykla bus toli?', tinka: () => null },
  { id: 'gamta', pav: 'Ramu, šalia parkas ar miškas', klausimas: 'Kaip dažnai iš tikrųjų ten eitumėte?', tinka: () => null },
  { id: 'automobilis', pav: 'Vieta automobiliui', klausimas: 'Ar užtenka vietos kieme, ar reikia garažo?', tinka: () => null },
  { id: 'artimieji', pav: 'Arti tėvai ar draugai', klausimas: 'Kaip dažnai matotės dabar ir ką keistų atstumas?', tinka: () => null },
];

const LAIPSNIS: Record<Svarba, number> = { butina: 2, svarbu: 1, nesvarbu: 0 };
export interface Skirtumas { k: Kriterijus; a: Svarba; b: Svarba; /** 2: vienam būtina, kitam nesvarbu */ dydis: 0 | 1 | 2 }
export function palygintiPora(p: Pora): Skirtumas[] {
  const [x, y] = p.zmones;
  return KRITERIJAI.map((k) => { const a = x.ats[k.id] ?? 'nesvarbu', b = y.ats[k.id] ?? 'nesvarbu'; return { k, a, b, dydis: Math.abs(LAIPSNIS[a] - LAIPSNIS[b]) as 0 | 1 | 2 }; });
}

export type Tinka = 'taip' | 'ne' | null;
export interface BustoAts { /** Kiekvienam žmogui: jam būtini dalykai */ zmones: { k: Kriterijus; tinka: Tinka; pats: boolean }[][]; ribos: ('telpa' | 'gali' | 'netelpa' | null)[] }
/** Ką iš būtinų dalykų šis būstas atitinka. Skaičiaus ar laimėtojo nerodome: vienas „ne“ prie būtino svarbiau už kelis „taip“. */
export function bustasPorai(p: Pora, b: Bustas, isKarto: Intervalas | null): BustoAts {
  const pats = p.bustai[b.id] ?? {};
  return {
    zmones: p.zmones.map((z) => KRITERIJAI.filter((k) => z.ats[k.id] === 'butina').map((k) => { const t = k.tinka(b); return { k, tinka: t ?? pats[k.id] ?? null, pats: t === null }; })),
    ribos: p.zmones.map((z) => (z.riba && isKarto ? (isKarto.iki <= z.riba ? 'telpa' : isKarto.nuo > z.riba ? 'netelpa' : 'gali') : null)),
  };
}

// ---------- Atsakymų kodas, kai žmonės ne prie vieno telefono ----------
const K = Object.fromEntries(Object.entries(LAIPSNIS).map(([k, v]) => [v, k])) as Record<number, Svarba>;
const suma = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
/** Vardo kode nėra: tik atsakymai ir didžiausia suma. */
export function iKoda(z: Zmogus): string { const t = `${KRITERIJAI.map((k) => LAIPSNIS[z.ats[k.id] ?? 'nesvarbu']).join('')}-${z.riba ? Math.round(z.riba) : 0}`; return `BUSTAS-${t}-${suma(t)}`; }
export function isKodo(s: string): Pick<Zmogus, 'ats' | 'riba'> | null {
  const m = s.replace(/\s/g, '').toUpperCase().match(/BUSTAS-([012]+)-(\d{1,9})-(\d{1,4})(?!\d)/);
  if (!m || m[1].length !== KRITERIJAI.length || suma(`${m[1]}-${m[2]}`) !== +m[3]) return null;
  return { ats: Object.fromEntries(KRITERIJAI.map((k, i) => [k.id, K[+m[1][i]]])), riba: +m[2] || null };
}
/** Atsakymai iš svetimo failo: tik pažįstami laukai. */
export function skaitytiPora(x: unknown): Pora | null {
  const o = (y: unknown) => (y && typeof y === 'object' && !Array.isArray(y) ? (y as Record<string, unknown>) : {}), z = o(x).zmones;
  if (!Array.isArray(z) || z.length !== 2) return null;
  const zm = z.map((y): Zmogus => { const q = o(y), a = o(q.ats), r = q.riba; return { vardas: typeof q.vardas === 'string' ? q.vardas.slice(0, 30) : '', ats: Object.fromEntries(KRITERIJAI.filter((k) => typeof a[k.id] === 'string' && Object.hasOwn(LAIPSNIS, a[k.id] as string)).map((k) => [k.id, a[k.id] as Svarba])), riba: typeof r === 'number' && r > 0 && r < 1e9 ? r : null, baigta: q.baigta === true, ...(q.kodu === true ? { kodu: true } : {}) }; });
  const b = Object.entries(o(o(x).bustai)).filter(([id]) => /^[\w-]{1,64}$/.test(id) && id !== '__proto__').slice(0, 200).map(([id, v]) => [id, Object.fromEntries(KRITERIJAI.filter((k) => ['taip', 'ne'].includes(o(v)[k.id] as string)).map((k) => [k.id, o(v)[k.id]]))]);
  return { zmones: zm as [Zmogus, Zmogus], bustai: Object.fromEntries(b) };
}
