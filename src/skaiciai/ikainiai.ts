import failas from '../../data/ikainiai.json';
import type { Ikainiai, Ikainis } from '../tipai';

export const NUMATYTIEJI = failas.ikainiai as Ikainiai;
export const IKAINIU_DATA = failas.versija;
/** Rodomi dėl konteksto, bet į jokį skaičiavimą neįeina, todėl jų keisti neleidžiame. */
export const TIK_ZINIAI = new Set(['derybu_nuolaida', 'renovacija_m2', 'renovacija_parama', 'fasadas_vata', 'cokolis', 'nt_mokestis_kitas', 'saskaita_senas', 'saskaita_renovuotas', 'euribor6', 'patikra', 'varzytyniu_mokestis', 'latakai', 'elektra', 'terminas', 'nuotekos', 'kaminas_remontas', 'energinis_sertifikatas', 'vandentiekio_prijungimas']);
export const IKAINIU_GRUPES = failas.grupes as { id: string; pav: string }[];

/** Numatytieji įkainiai, pakeisti tais, kuriuos žmogus įrašė pats. */
export function suSavais(savi: Record<string, { nuo: number; iki: number }>): Ikainiai {
  const r: Ikainiai = { ...NUMATYTIEJI };
  for (const [id, s] of Object.entries(savi)) {
    if (r[id]) r[id] = { ...r[id], ...s, tipas: 'savas', prielaida: false, saltiniai: [], pastaba: 'Jūsų įrašytas įkainis.' };
  }
  return r;
}

export const siandienosData = () => new Date().toLocaleDateString('sv');
const galioja = (i: Ikainis, d: string) => (!i.galiojaNuo || i.galiojaNuo <= d) && (!i.galiojaIki || d <= i.galiojaIki);

/** Įkainiai šiai dienai: vietoj bendro ruožo tas, kuris dabar galioja. Pasibaigus visiems lieka paskutinis žinomas. Savo įrašytų neliečiame. */
export function siandien(ik: Ikainiai, data = siandienosData()): Ikainiai {
  const r = { ...ik };
  for (const [id, i] of Object.entries(ik)) {
    if (!i.vietoj || ik[i.vietoj]?.tipas === 'savas') continue;
    const buves = r[i.vietoj];
    if (galioja(i, data) || (i.galiojaIki && i.galiojaIki < data && !(buves.id && (galioja(buves, data) || buves.galiojaIki! > i.galiojaIki)))) r[i.vietoj] = { ...i, id };
  }
  return r;
}
/** Artimiausia iš anksto žinoma kainų pasikeitimo diena. */
export const kitaKaina = (ik: Ikainiai, vietoj: string, data: string) => Object.values(ik).filter((i) => i.vietoj === vietoj && i.galiojaNuo && i.galiojaNuo > data).map((i) => i.galiojaNuo!).sort()[0] ?? null;

/** Ar įkainį jau reikėtų pasitikslinti. */
export function pasenes(i: Ikainis, data = siandienosData()): string | null {
  if (i.tipas === 'savas') return null;
  if (i.galiojaIki && i.galiojaIki < data) return `Galiojo iki ${i.galiojaIki}, pasitikslinkite.`;
  const [y, m, d] = i.patikrinta.split('-').map(Number), [Y, M, D] = data.split('-').map(Number), men = (Y - y) * 12 + M - m - (D < d ? 1 : 0);
  return men >= (i.senstaMen ?? 6) ? `Patikrinta prieš ${men} mėn., pasitikslinkite.` : null;
}

export const MIESTAI = failas.miestai as { saltinis: string; nuoroda: string; data: string; kainos: Record<string, { vid: number; nuoma: number[][] }> };
/** Miestas iš laisvai įrašytos vietos: „Kaune, Eiguliai“ → „Kaunas“. */
export function miestas(vieta: string): string | null {
  // „Vilniaus g. 45, Šiauliai“ yra Šiauliuose: gatvių pavadinimus pirma išmetame.
  const v = vieta.toLowerCase().replace(/[\p{L}-]+\s+(?:g|gatv\p{L}*|pl|plent\p{L}*|pr|prosp\p{L}*|al|alėj\p{L}*|skg|a)(?!\p{L})\.?/gu, ' ');
  const s: [string, RegExp][] = [['Vilnius', /viln(?!iaus r)/], ['Kaunas', /kaun(?!o r)/], ['Klaipėda', /klaip[eė]d(?!os r)/], ['Šiauliai', /[sš]iaul(?!ių r)/], ['Panevėžys', /panev[eė][zž](?!io r)/]];
  return s.find(([, r]) => r.test(v))?.[0] ?? null;
}
