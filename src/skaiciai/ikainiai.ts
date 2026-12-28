import failas from '../../data/ikainiai.json';
import type { Ikainiai } from '../tipai';

export const NUMATYTIEJI = failas.ikainiai as Ikainiai;
export const IKAINIU_DATA = failas.versija;
/** Rodomi dėl konteksto, bet į jokį skaičiavimą neįeina, todėl jų keisti neleidžiame. */
export const TIK_ZINIAI = new Set(['derybu_nuolaida', 'renovacija_m2', 'renovacija_parama', 'fasadas_vata', 'cokolis', 'nt_mokestis_kitas', 'saskaita_senas', 'saskaita_renovuotas', 'euribor6', 'patikra', 'latakai', 'elektra', 'terminas', 'nuotekos', 'kaminas_remontas', 'energinis_sertifikatas', 'vandentiekio_prijungimas']);
export const IKAINIU_GRUPES = failas.grupes as { id: string; pav: string }[];

/** Numatytieji įkainiai, pakeisti tais, kuriuos žmogus įrašė pats. */
export function suSavais(savi: Record<string, { nuo: number; iki: number }>): Ikainiai {
  const r: Ikainiai = { ...NUMATYTIEJI };
  for (const [id, s] of Object.entries(savi)) {
    if (r[id]) r[id] = { ...r[id], ...s, tipas: 'savas', prielaida: false, saltiniai: [], pastaba: 'Jūsų įrašytas įkainis.' };
  }
  return r;
}

export const MIESTAI = failas.miestai as { saltinis: string; nuoroda: string; data: string; kainos: Record<string, { vid: number; nuoma: number[][] }> };
/** Miestas iš laisvai įrašytos vietos: „Kaune, Eiguliai“ → „Kaunas“. */
export function miestas(vieta: string): string | null {
  const v = vieta.toLowerCase();
  const s: [string, RegExp][] = [['Vilnius', /viln(?!iaus r)/], ['Kaunas', /kaun(?!o r)/], ['Klaipėda', /klaip[eė]d(?!os r)/], ['Šiauliai', /[sš]iaul(?!ių r)/], ['Panevėžys', /panev[eė][zž](?!io r)/]];
  return s.find(([, r]) => r.test(v))?.[0] ?? null;
}
