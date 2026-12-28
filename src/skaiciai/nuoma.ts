import type { Bustas, Finansai, Ikainiai, Intervalas } from '../tipai';
import { likutis, pagrindas, pirmaImoka, linijinis } from './paskola';
import { MIESTAI, miestas } from './ikainiai';
import { bendrija, renovacija, sildymasMetams, type TikrojiKaina } from './kaina';

export interface NuomosMetai { metai: number; pirkti: number; nuomotis: number }
export interface NuomosScenarijus { eile: NuomosMetai[]; luzis: number | null; imoka: number; nuoma: number }

export interface NuomosPrielaidos {
  nuoma: number; nuomosAug: number; bustoAug: number; graza: number; proc: number;
  /** Kiek pinigų išleidžiama iš karto: įnašas + išlaidos + remontas */
  pradzia: number;
  /** Savininko išlaidos per metus, kurių nuomininkas nemoka */
  savininko: number; pardavimas: number;
}

export function nuomosKaina(b: Bustas, ik: Ikainiai): Intervalas {
  if (b.nuoma) return { nuo: b.nuoma, iki: b.nuoma };
  const m = miestas(b.vieta), kn = m && b.tipas === 'butas' ? MIESTAI.kainos[m].nuoma[Math.min(3, Math.max(1, b.kambariai ?? 2)) - 1] : null;
  if (kn) return { nuo: kn[0], iki: kn[1] };
  const K = b.kaina ?? 0;
  return { nuo: (K * ik.nuomos_graza.nuo) / 100 / 12, iki: (K * ik.nuomos_graza.iki) / 100 / 12 };
}

/**
 * Palygina, kiek turto liktų po kiekvienų metų.
 * Abu žmonės kas mėnesį išleidžia vienodai: kas moka mažiau, skirtumą investuoja.
 * Grąžina sukauptą turtą (€): perkant = būstas − paskolos likutis − pardavimo išlaidos + investicijos.
 */
export function nuomaPriesPirkima(kaina: number, suma: number, menesiu: number, budas: Finansai['budas'], p: NuomosPrielaidos, metai: number): NuomosScenarijus {
  const r = (1 + p.graza / 100) ** (1 / 12) - 1;
  let invPirk = 0, invNuom = p.pradzia, luzis: number | null = null;
  const eile: NuomosMetai[] = [];
  const rm = p.proc / 100 / 12, anu = pirmaImoka(suma, p.proc, menesiu, 'anuitetas');
  for (let y = 1; y <= metai; y++) {
    const nuoma = p.nuoma * (1 + p.nuomosAug / 100) ** (y - 1);
    for (let m = 1; m <= 12; m++) {
      const nr = (y - 1) * 12 + m;
      const imoka = nr > menesiu ? 0 : budas === 'linijinis' ? suma / menesiu + (suma - (suma / menesiu) * (nr - 1)) * rm : anu;
      const pirk = imoka + p.savininko / 12;
      invPirk = invPirk * (1 + r) + Math.max(0, nuoma - pirk);
      invNuom = invNuom * (1 + r) + Math.max(0, pirk - nuoma);
    }
    const verte = kaina * (1 + p.bustoAug / 100) ** y;
    const pirkti = verte * (1 - p.pardavimas / 100) - likutis(suma, p.proc, menesiu, y * 12, budas) + invPirk;
    eile.push({ metai: y, pirkti, nuomotis: invNuom });
  }
  // Lūžis: pirmi metai, nuo kurių pirkti geriau ir taip lieka iki laikotarpio pabaigos.
  for (let i = eile.length - 1; i >= 0 && eile[i].pirkti >= eile[i].nuomotis; i--) luzis = eile[i].metai;
  return { eile, luzis, imoka: budas === 'linijinis' ? linijinis(suma, p.proc, menesiu).pirma : anu, nuoma: p.nuoma };
}

export function nuomosPalyginimas(b: Bustas, f: Finansai, ik: Ikainiai, tk: TikrojiKaina, metai: number) {
  const pg = pagrindas(b, f, ik), n = nuomosKaina(b, ik);
  const men = pg.menesiu;
  const savin = (galas: 'nuo' | 'iki') => {
    const sk = bendrija(b, ik, 10).reduce((a, e) => a + e[galas], 0) / 10;
    const rn = renovacija(b, ik, 10);
    const dr = ik[b.tipas === 'namas' ? 'draudimas_namas' : 'draudimas_butas'][galas];
    return sk + dr + (rn ? rn[galas] / 10 : 0);
  };
  const pradzia = (galas: 'nuo' | 'iki') => (f.suPaskola ? pg.pradinis : pg.kaina) + tk.pirkimas[galas] + tk.remontas[galas];
  // Pirkimui palankus: nuoma brangi ir brangsta, būstas brangsta, palūkanos mažos, kitur uždirbtumėte mažai.
  const palankus: NuomosPrielaidos = {
    nuoma: n.iki, nuomosAug: ik.nuomos_augimas.iki, bustoAug: ik.busto_augimas.iki, graza: ik.kapitalo_graza.nuo, proc: pg.procIlgas.nuo,
    pradzia: pradzia('nuo'), savininko: savin('nuo'), pardavimas: ik.pardavimo_islaidos.nuo,
  };
  const blogas: NuomosPrielaidos = {
    nuoma: n.nuo, nuomosAug: ik.nuomos_augimas.nuo, bustoAug: ik.busto_augimas.nuo, graza: ik.kapitalo_graza.iki, proc: pg.procIlgas.iki,
    pradzia: pradzia('iki'), savininko: savin('iki'), pardavimas: ik.pardavimo_islaidos.iki,
  };
  const vid = Object.fromEntries((Object.keys(palankus) as (keyof NuomosPrielaidos)[]).map((k) => [k, (palankus[k] + blogas[k]) / 2])) as unknown as NuomosPrielaidos;
  const sk = (p: NuomosPrielaidos) => nuomaPriesPirkima(pg.kaina, pg.suma, men, f.budas, p, metai);
  return { palankus: sk(palankus), vidutinis: sk(vid), blogas: sk(blogas), prielaidos: { palankus, vidutinis: vid, blogas }, sildymas: sildymasMetams(b, ik), pagrindas: pg };
}
