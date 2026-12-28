import type { Bustas, Eilute, Finansai, Ikainiai, Intervalas } from '../tipai';
import { likutis, pagrindas, pirmaImoka, linijinis } from './paskola';
import { MIESTAI, miestas } from './ikainiai';
import { eurai, intervalas, intervalasTiksliai, linksnis, skaicius, tikslus } from './formatas';
import { sildymasMetams, type TikrojiKaina } from './kaina';

export interface NuomosMetai { metai: number; pirkti: number; nuomotis: number }
export interface NuomosScenarijus { eile: NuomosMetai[]; luzis: number | null; imoka: number; nuoma: number }

export interface NuomosPrielaidos {
  nuoma: number; nuomosAug: number; bustoAug: number; graza: number; proc: number;
  /** Kiek pinigų išleidžiama iš karto: įnašas + išlaidos + remontas */
  pradzia: number;
  /** Savininko išlaidos per metus, kurių nuomininkas nemoka */
  savininko: number; pardavimas: number;
}

/** Kambariai nenurodyti: sprendžiame pagal plotą, o ties riba imame abu atvejus. */
export const spejamiKambariai = (b: Bustas): number[] => (b.kambariai ? [b.kambariai] : !b.plotas ? [2] : b.plotas < 33 ? [1] : b.plotas < 44 ? [1, 2] : b.plotas < 54 ? [2] : b.plotas < 66 ? [2, 3] : [3]);
const apimti = (x: readonly (readonly number[])[]) => [Math.min(...x.map((k) => k[0])), Math.max(...x.map((k) => k[1]))] as const;

export function nuomosKaina(b: Bustas, ik: Ikainiai): Intervalas {
  if (b.nuoma) return { nuo: b.nuoma, iki: b.nuoma };
  const m = miestas(b.vieta), kn = m && b.tipas === 'butas' ? apimti(spejamiKambariai(b).map((k) => MIESTAI.kainos[m].nuoma[Math.min(3, Math.max(1, k)) - 1])) : null;
  const K = b.kaina ?? 0;
  // Lentelėje daugiausia trys kambariai: didesniam butui viršų keliame iki mažiausios įprastos dalies nuo kainos.
  if (kn) return { nuo: kn[0], iki: (b.kambariai ?? 2) > 3 ? Math.max(kn[1], (K * ik.nuomos_graza.nuo) / 100 / 12) : kn[1] };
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
    const kas = tk.laikotarpis[10].eilutes.eilutes.filter((e) => !['sildymas', 'palukanos', 'skola'].includes(e.id)).reduce((a, e) => a + e[galas], 0) / 10;
    const dr = ik[b.tipas === 'namas' ? 'draudimas_namas' : 'draudimas_butas'][galas];
    return kas + dr;
  };
  const pradzia = (galas: 'nuo' | 'iki') => (f.suPaskola ? pg.pradinis : pg.kaina) + tk.pirkimas[galas] + tk.remontas[galas] + (tk.sklypas?.[galas] ?? 0) + (tk.laikotarpis[10].eilutes.eilutes.find((e) => e.id === 'skola')?.[galas] ?? 0); // skola yra vienkartinė, ne kasmetinė
  // Pirkimui palankus: nuoma brangi ir brangsta, būstas brangsta, palūkanos mažos, kitur uždirbtumėte mažai.
  const palankus: NuomosPrielaidos = {
    nuoma: n.iki, nuomosAug: ik.nuomos_augimas.iki, bustoAug: ik.busto_augimas.iki, graza: ik.kapitalo_graza.nuo, proc: pg.proc.nuo,
    pradzia: pradzia('nuo'), savininko: savin('nuo'), pardavimas: ik.pardavimo_islaidos.nuo,
  };
  const blogas: NuomosPrielaidos = {
    nuoma: n.nuo, nuomosAug: ik.nuomos_augimas.nuo, bustoAug: ik.busto_augimas.nuo, graza: ik.kapitalo_graza.iki, proc: pg.proc.iki,
    pradzia: pradzia('iki'), savininko: savin('iki'), pardavimas: ik.pardavimo_islaidos.iki,
  };
  const vid = Object.fromEntries((Object.keys(palankus) as (keyof NuomosPrielaidos)[]).map((k) => [k, (palankus[k] + blogas[k]) / 2])) as unknown as NuomosPrielaidos;
  // Žmogaus pasirinkta reikšmė keičia vidurį; ruožo galai ją visada apima.
  for (const k of ['bustoAug', 'nuomosAug', 'graza'] as const) { const v = f.spejimai[k]; if (v === undefined) continue; vid[k] = v; const g = k === 'graza' ? [Math.min, Math.max] : [Math.max, Math.min]; palankus[k] = g[0](palankus[k], v); blogas[k] = g[1](blogas[k], v); }
  const sk = (p: NuomosPrielaidos) => nuomaPriesPirkima(pg.kaina, pg.suma, men, f.budas, p, metai);
  return { palankus: sk(palankus), vidutinis: sk(vid), blogas: sk(blogas), prielaidos: { palankus, vidutinis: vid, blogas }, sildymas: sildymasMetams(b, ik), pagrindas: pg, budas: f.budas };
}

/**
 * Lūžio nuoma: nuo kokios mėnesio nuomos po n metų pirkti geriau. Prielaidos vidurinės, o ruožą sudaro tik šio būsto
 * neaiškumai: remontas, pirkimo išlaidos ir mokesčiai. 0: pirkti apsimoka, kad ir kokia būtų nuoma.
 */
export function luzioNuoma(p: NuomosPalyginimas, n: number): Intervalas & { vidurys: number } {
  const { palankus, vidutinis, blogas } = p.prielaidos, pg = p.pagrindas;
  const luzis = (x: NuomosPrielaidos) => {
    const d = (nuoma: number) => { const e = nuomaPriesPirkima(pg.kaina, pg.suma, pg.menesiu, p.budas, { ...x, nuoma }, n).eile[n - 1]; return e.pirkti - e.nuomotis; };
    let a = 0, z = 1000; if (d(0) >= 0) return 0;
    while (d(z) < 0 && z < 1e6) z *= 2;
    for (let i = 0; i < 40; i++) { const m = (a + z) / 2; if (d(m) < 0) a = m; else z = m; }
    return (a + z) / 2;
  };
  const su = (g: NuomosPrielaidos) => luzis({ ...vidutinis, pradzia: g.pradzia, savininko: g.savininko });
  return { nuo: su(palankus), iki: su(blogas), vidurys: luzis(vidutinis) };
}
export function luzioEilute(p: NuomosPalyginimas, n: number): Eilute {
  const l = luzioNuoma(p, n), v = p.prielaidos.vidutinis, { palankus, blogas } = p.prielaidos;
  return { id: 'luzio_nuoma', pav: `Nuo kokios nuomos pirkti apsimoka po ${n} metų`, vnt: '€/mėn.', nuo: l.nuo, iki: l.iki, formule: 'nuoma, su kuria pirkusiojo ir nuomininko turtas susilygina',
    zingsniai: [{ pav: 'Viduryje', reiksme: `${skaicius(l.vidurys)} €` }, { pav: 'Pradžiai reikia', reiksme: intervalas({ nuo: palankus.pradzia, iki: blogas.pradzia }) }, { pav: 'Savininko mokesčiai per metus', reiksme: intervalas({ nuo: palankus.savininko, iki: blogas.savininko }) }, { pav: 'Būstas brangsta per metus', reiksme: `${tikslus(v.bustoAug)} %` }, { pav: 'Nuoma brangsta per metus', reiksme: `${tikslus(v.nuomosAug)} %` }, { pav: 'Santaupos uždirba per metus', reiksme: `${tikslus(v.graza)} %` }, { pav: 'Paskolos palūkanos', reiksme: `${tikslus(v.proc)} %` }, { pav: 'Pardavimo išlaidos', reiksme: `${tikslus(v.pardavimas)} %` }],
    ikainiai: ['busto_augimas', 'nuomos_augimas', 'kapitalo_graza', 'pardavimo_islaidos'], pastaba: 'Kainų ir palūkanų prielaidos čia vidurinės. Ruožas atsiranda tik dėl šio būsto: kiek kainuos remontas, pirkimas ir mokesčiai.' };
}
export function luzioSakinys(p: NuomosPalyginimas, n: number): string {
  const e = luzioEilute(p, n), k = `Jei gyvensite ${n} ${linksnis(n, 'metus', 'metus', 'metų')}, `;
  if (e.iki === 0) return `${k}pirkti apsimoka, kad ir kokia būtų nuoma.`;
  if (e.nuo === 0) return `${k}pirkti apsimoka, jei panašus būstas nuomojamas brangiau nei ${eurai(e.iki)} per mėnesį, o palankiu atveju ir pigiau.`;
  return `${k}pirkti apsimoka, kai panašus būstas nuomojamas brangiau nei ${intervalas(e)} per mėnesį.`;
}

export type NuomosPalyginimas = ReturnType<typeof nuomosPalyginimas>;

export function nuomosEilute(b: Bustas, ik: Ikainiai): Eilute {
  const n = nuomosKaina(b, ik), m = miestas(b.vieta), sav = !!b.nuoma, lent = !sav && !!m && b.tipas === 'butas', didelis = lent && (b.kambariai ?? 2) > 3;
  return {
    id: 'nuoma', kryptis: 'jokia', pav: 'Panašaus būsto nuoma', vnt: '€/mėn.', ...n,
    formule: sav ? 'jūsų įrašyta suma' : lent ? 'buto nuoma pagal miestą ir kambarių skaičių' : 'būsto kaina × metinė nuomos dalis ÷ 12',
    zingsniai: sav ? [] : lent ? [{ pav: 'Miestas', reiksme: m! }, { pav: 'Kambariai', reiksme: b.kambariai ? String(b.kambariai) : `nenurodyta, pagal plotą ${spejamiKambariai(b).join(' arba ')}` }] : [{ pav: 'Kaina', reiksme: eurai(b.kaina ?? 0) }, { pav: 'Metinė nuoma', reiksme: `${intervalasTiksliai(ik.nuomos_graza, '')} % kainos` }],
    ikainiai: sav || (lent && !didelis) ? [] : ['nuomos_graza'],
    pastaba: lent ? `${didelis ? 'Šaltinyje daugiausia trys kambariai, todėl viršų pakėlėme pagal kainą. ' : ''}Šaltinis: ${MIESTAI.saltinis}, ${MIESTAI.data}. Pigiausi ir brangiausi rajonai skiriasi, todėl geriau įrašykite nuomą, kurią mokėtumėte iš tikrųjų.` : undefined,
  };
}

/** Kiek turto daugiau turėtų pirkęs nei nuomojęsis po n metų. Neigiama: geriau nuomotis. */
export function skirtumoEilute(p: NuomosPalyginimas, n: number): Eilute {
  const d = (k: 'palankus' | 'vidutinis' | 'blogas') => { const e = p[k].eile[n - 1]; return e.pirkti - e.nuomotis; };
  const pr = p.prielaidos, a = [d('palankus'), d('blogas')], po = (k: keyof NuomosPrielaidos, v = ' %') => `${tikslus(pr.palankus[k], 1)} / ${tikslus(pr.blogas[k], 1)}${v}`;
  return {
    id: `skirtumas${n}`, kryptis: 'daugiau', pav: `Pirkus, palyginti su nuoma, po ${n} metų`, vnt: '€', nuo: Math.min(...a), iki: Math.max(...a),
    formule: 'pirkusiojo turtas − nuomininko turtas',
    zingsniai: [
      { pav: 'Turtas pirkus', reiksme: intervalas({ nuo: Math.min(p.blogas.eile[n - 1].pirkti, p.palankus.eile[n - 1].pirkti), iki: Math.max(p.blogas.eile[n - 1].pirkti, p.palankus.eile[n - 1].pirkti) }) },
      { pav: 'Turtas nuomojantis (palankiai pirkimui / nepalankiai)', reiksme: `${eurai(p.palankus.eile[n - 1].nuomotis)} / ${eurai(p.blogas.eile[n - 1].nuomotis)}` },
      { pav: 'Nuoma dabar', reiksme: `${eurai(pr.palankus.nuoma)} / ${eurai(pr.blogas.nuoma)}` },
      { pav: 'Nuoma brangsta per metus', reiksme: po('nuomosAug') }, { pav: 'Būstas brangsta per metus', reiksme: po('bustoAug') },
      { pav: 'Nuomininkas investuodamas uždirba per metus', reiksme: po('graza') }, { pav: 'Paskolos palūkanos', reiksme: po('proc') },
      { pav: 'Pradžiai reikia', reiksme: `${eurai(pr.palankus.pradzia)} / ${eurai(pr.blogas.pradzia)}` },
    ],
    ikainiai: ['nuomos_augimas', 'busto_augimas', 'kapitalo_graza', 'pardavimo_islaidos'],
    pastaba: 'Laikome, kad abu kas mėnesį išleidžia vienodai: kas moka mažiau, skirtumą investuoja. Nuomininkas investuoja ir pinigus, kurių neišleido įnašui, išlaidoms bei remontui. Šildymą abu moka vienodai, todėl jo nėra.',
  };
}
