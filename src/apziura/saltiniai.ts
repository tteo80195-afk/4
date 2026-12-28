import type { Punktas } from './punktai';

export interface TeiginioSaltinis { pav: string; url: string }
const DEFEKTAI = { pav: 'VILNIUS TECH doc. dr. A. Šneideris apie senų daugiabučių defektus, 2025', url: 'https://www.respublika.lt/lt/naujienos/lietuva/kitos-lietuvos-zinios/senu-daugiabuciu-defektai-problemas-lemia-ne-tik-amzius-bet-ir-prieziuros-trukumas/' };
/** Tik tie teiginiai, kuriuos patvirtina rastas šaltinis (DUOMENYS/04). Kiti yra praktika, ir tai pasakome. */
const SALTINIAI: Record<string, TeiginioSaltinis> = {
  siules: DEFEKTAI, siules_viduje: DEFEKTAI, plysiai: DEFEKTAI, radiatoriai: DEFEKTAI, stovai: DEFEKTAI, rusio_vamzdziai: DEFEKTAI,
  balkonas: { pav: 'Vilniaus blokinių namų balkonų tyrimas: nusidėvėję iki 50 %', url: 'https://journals.vilniustech.lt/index.php/EST/article/download/4726/4048/10266' },
  vainikas: { pav: 'Medinių pastatų priežiūros rekomendacijos: apatiniai rąstai keičiami kas 30–50 metų', url: 'https://www.vsaa.lt/naujas/wp-content/uploads/2015/12/Rekomendacijos-d%C4%97l-medini%C5%B3-pastat%C5%B3-prie%C5%BEi%C5%ABros-ir-atnaujinimo.pdf' },
  stogas_lauke: { pav: 'Asbestas uždraustas nuo 2005-01-01, dažniausiai jo yra šiferyje', url: 'https://e-seimas.lrs.lt/rs/actualedition/5b8201000f0111e7b6c9f69dc4ecf19f/ppSPpKgugs/' },
};
export const teiginioSaltinis = (p: Pick<Punktas, 'id'>): TeiginioSaltinis | null => SALTINIAI[p.id] ?? null;
export const BE_SALTINIO = 'Bendra praktika, be šaltinio';
