import { kainosIstorija } from '../skaiciai/siandien';
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Bustas, Finansai, Ikainiai, Meistras } from '../tipai';
import { naujaPora, skaitytiPora, type Pora } from '../skaiciai/pora';
import { suSavais } from '../skaiciai/ikainiai';
import { poMetuPakeitimo } from '../skaiciai/savininkas';
import { deti, gauti, trinti, visi, type Nuotrauka } from './db';

export type Savi = Record<string, { nuo: number; iki: number }>;
interface Busena { ikelta: boolean; klaida: string | null; bustai: Bustas[]; finansai: Finansai; savi: Savi; pora: Pora | null; meistras: Meistras }

export const TUSCI_FINANSAI: Finansai = {
  pradinis: null, terminas: 30, euribor: null, marza: null, budas: 'anuitetas', eile: 'pirmas', jaunaSeima: false, pajamos: null,
  kitosImokos: null, turiu: null, gyvenimas: null, asmenys: 2, suPaskola: true, metai: 10, spejimai: {},
};

export const TUSCIAS_MEISTRAS: Meistras = { vardas: '', kontaktai: '', kvalifikacija: '' };
export const naujasId = () => crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);

export function naujasBustas(p: Partial<Bustas> = {}): Bustas {
  const d = Date.now();
  return {
    id: naujasId(), sukurta: d, pakeista: d, pavadinimas: '', tipas: 'butas', kaina: null, plotas: null, metai: null, kambariai: null,
    aukstas: null, aukstu: null, sienos: 'nezinoma', sildymas: 'nezinoma', klase: 'nezinoma', bukle: 'nezinoma', vieta: '',
    renovuotas: 'nezinoma', renovacijaPlanuojama: 'nezinoma', renovImoka: null, renovMetai: null, bendrijosSkola: null, bendrijosMokestis: null,
    sildymasMetams: null, kwhM2: null, objektai: null, vertinimas: null, remontoSamata: null, sklypas: null, dalis: '', vanduo: 'nezinoma', nuoteku: 'nezinoma', matavimai: 'nezinoma', kelias: 'nezinoma', uzbaigta: 'nezinoma', rusys: 'nezinoma', notaras: 'pirkejas', gyvens: 'nezinoma', mokestineVerte: null, elementai: {}, skelbimas: '', apziurosTipas: null, apziura: {}, apziurosVieta: null, klausimai: {}, panasus: [], nuoma: null, priedai: {}, buvusiKaina: null, kainaNuo: null, po: null, uzsakymas: null, ...p,
  };
}

let b: Busena = { ikelta: false, klaida: null, bustai: [], finansai: TUSCI_FINANSAI, savi: {}, pora: null, meistras: TUSCIAS_MEISTRAS };
const klausytojai = new Set<() => void>();
function keisti(p: Partial<Busena>) { b = { ...b, ...p }; klausytojai.forEach((k) => k()); }
// Kitas programos langas turi matyti naujausius duomenis, kitaip įrašytų savo senus.
let pakeitimu = 0;
const kanalas = typeof BroadcastChannel === 'undefined' || typeof document === 'undefined' ? null : new BroadcastChannel('ar-verta-pirkti');
if (kanalas) kanalas.onmessage = () => void ikelti();
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden && b.ikelta && !b.klaida) void ikelti(); });
const rasyti = (p: Promise<unknown>) => { pakeitimu++; return p.then(() => kanalas?.postMessage(1)).catch((e) => keisti({ klaida: `Nepavyko išsaugoti: ${e?.message ?? e}. Laisvinkite vietą įrenginyje arba atsisiųskite atsarginę kopiją.` })); };
export const pranestiLangams = () => kanalas?.postMessage(1);

/** Seniau atsakymai apie apžiūros radinius turėjo du raktus (n_ ir b_), todėl pakeitus „Nematau“ į „Blogai“ atsakymas dingdavo. */
export function vienodiRaktai(k: Bustas['klausimai']): Bustas['klausimai'] {
  const r: Bustas['klausimai'] = {};
  for (const [id, v] of Object.entries(k)) { const n = id.replace(/^[nb]_/, 'p_'); const isvada = v.isvada ?? r[n]?.isvada; r[n] = { gauta: r[n]?.gauta || v.gauta, atsakymas: r[n]?.atsakymas || v.atsakymas, ...(isvada && { isvada }) }; }
  return r;
}

export async function ikelti() {
  try {
    let bustai: Bustas[], f: Finansai | undefined, s: Savi | undefined, po: unknown, me: Meistras | undefined, k: number;
    // Jei skaitant žmogus ką nors įrašė, skaitome iš naujo, kad naujausio įrašo neperrašytų senas.
    do { k = pakeitimu; [bustai, f, s, po, me] = await Promise.all([visi<Bustas>('bustai'), gauti<Finansai>('kita', 'finansai'), gauti<Savi>('kita', 'savi'), gauti<unknown>('kita', 'pora'), gauti<Meistras>('kita', 'meistras')]); } while (k !== pakeitimu);
    keisti({ ikelta: true, bustai: bustai.map((x) => ({ ...naujasBustas(), ...x, klausimai: vienodiRaktai(x.klausimai ?? {}) })).sort((a, c) => c.sukurta - a.sukurta), finansai: { ...TUSCI_FINANSAI, ...f }, savi: s ?? {}, pora: skaitytiPora(po), meistras: { ...TUSCIAS_MEISTRAS, ...me } });
  } catch {
    keisti({ ikelta: true, klaida: 'Naršyklė neleidžia saugoti duomenų (galbūt privatus langas). Įvesti duomenys dings uždarius puslapį.' });
  }
}

export function pridetiBusta(x: Bustas) {
  // Prašome naršyklės netrinti duomenų, kai trūksta vietos.
  globalThis.navigator?.storage?.persist?.().catch(() => {});
  keisti({ bustai: [x, ...b.bustai] }); rasyti(deti('bustai', x)); return x.id; }
export function keistiBusta(id: string, p: Partial<Bustas> | ((x: Bustas) => Partial<Bustas>)) {
  const s = b.bustai.find((x) => x.id === id);
  if (!s) return;
  const m = poMetuPakeitimo(s, { ...s, ...(typeof p === 'function' ? p(s) : p), pakeista: Date.now() }, suSavais(b.savi)), n = { ...m, ...kainosIstorija(s, m) };
  keisti({ bustai: b.bustai.map((x) => (x.id === id ? n : x)) });
  rasyti(deti('bustai', n));
}
export async function trintiBusta(id: string) {
  keisti({ bustai: b.bustai.filter((x) => x.id !== id) });
  await rasyti(trinti('bustai', id));
  for (const n of (await visi<Nuotrauka>('nuotraukos')).filter((x) => x.bustas === id)) await rasyti(trinti('nuotraukos', n.id));
}
export function keistiFinansus(p: Partial<Finansai>) { keisti({ finansai: { ...b.finansai, ...p } }); rasyti(deti('kita', b.finansai, 'finansai')); }
export function keistiMeistra(p: Partial<Meistras>) { keisti({ meistras: { ...b.meistras, ...p } }); rasyti(deti('kita', b.meistras, 'meistras')); }
export function keistiPora(f: (p: Pora) => Pora) { const p = f(b.pora ?? naujaPora()); keisti({ pora: p }); rasyti(deti('kita', p, 'pora')); }
export function keistiIkaini(id: string, v: { nuo: number; iki: number } | null) {
  const savi = { ...b.savi };
  if (v) savi[id] = v; else delete savi[id];
  keisti({ savi }); rasyti(deti('kita', savi, 'savi'));
}
export const uzdarytiKlaida = () => keisti({ klaida: null });
export const dabar = () => b;

export function useSaugykla(): Busena & { ik: Ikainiai } {
  const [s, nustatyti] = useState(b);
  useEffect(() => { const k = () => nustatyti(b); klausytojai.add(k); k(); return () => void klausytojai.delete(k); }, []);
  const ik = useMemo(() => suSavais(s.savi), [s.savi]);
  return { ...s, ik };
}
