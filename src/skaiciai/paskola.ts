import type { Bustas, Eilute, Finansai, Ikainiai, Intervalas } from '../tipai';
import { euraiTiksliai, intervalas, intervalasTiksliai, skaicius } from './formatas';
import { anuitetas, sklypoPrieziura } from './kaina';

export { anuitetas };

/** Linijinis būdas: pirma ir paskutinė mėnesio įmoka. */
export function linijinis(suma: number, metinesProc: number, menesiu: number) {
  if (suma <= 0 || menesiu <= 0) return { pirma: 0, paskutine: 0, palukanos: 0 };
  const k = suma / menesiu, r = metinesProc / 100 / 12;
  return { pirma: k + suma * r, paskutine: k + k * r, palukanos: (r * suma * (menesiu + 1)) / 2 };
}

/** Paskolos likutis po m mėnesių. */
export function likutis(suma: number, metinesProc: number, menesiu: number, m: number, budas: Finansai['budas']): number {
  if (suma <= 0 || m >= menesiu) return 0;
  if (budas === 'linijinis') return suma * (1 - m / menesiu);
  const r = metinesProc / 100 / 12;
  if (r === 0) return suma * (1 - m / menesiu);
  const i = anuitetas(suma, metinesProc, menesiu);
  return suma * (1 + r) ** m - (i * ((1 + r) ** m - 1)) / r;
}

/** Didžiausia paskola, kurios pirmoji įmoka neviršija nurodytos. */
export function maksPaskola(imoka: number, metinesProc: number, menesiu: number): number {
  if (imoka <= 0) return 0;
  const r = metinesProc / 100 / 12;
  return r === 0 ? imoka * menesiu : (imoka * (1 - (1 + r) ** -menesiu)) / r;
}

export function palukanosPer(suma: number, proc: number, menesiu: number, m: number, budas: Finansai['budas']): number {
  const n = Math.min(m, menesiu);
  if (suma <= 0) return 0;
  if (budas === 'linijinis') {
    const r = proc / 100 / 12, k = suma / menesiu;
    return r * (n * suma - (k * n * (n - 1)) / 2);
  }
  return anuitetas(suma, proc, menesiu) * n - (suma - likutis(suma, proc, menesiu, n, budas));
}

export interface PaskolosPagrindas {
  kaina: number;
  pradinis: number;
  pradinisNumatytas: boolean;
  minProc: number;
  suma: number;
  menesiu: number;
  /** Banko vertinimas mažesnis už kainą: skirtumą taip pat mokate patys */
  vertinimasMazesnis: boolean;
  /** Mažiausias įnašas eurais */
  minimalus: number;
  /** Metinės palūkanos dabar; laikome, kad jos nesikeičia visą laikotarpį */
  proc: Intervalas;
}

export function pagrindas(b: Bustas, f: Finansai, ik: Ikainiai): PaskolosPagrindas {
  const kaina = b.kaina ?? 0;
  const minProc = ik[{ pirmas: 'inasas_pirmas', turi: 'inasas_nepirmas', antra: 'inasas_antra' }[f.eile]].nuo;
  const numatytas = f.pradinis === null;
  // Bankas skaičiuoja nuo mažesnės sumos: kainos arba vertintojo nustatytos vertės.
  const riba = Math.min(kaina, b.vertinimas ?? kaina);
  const minimalus = Math.ceil(+(kaina - riba * (1 - minProc / 100)).toFixed(6));
  const pradinis = Math.min(kaina, numatytas ? minimalus : f.pradinis!);
  const e = f.euribor !== null ? { nuo: f.euribor, iki: f.euribor } : ik.euribor6_siandien;
  const m = f.marza !== null ? { nuo: f.marza, iki: f.marza } : ik.marza;
  return {
    kaina, pradinis, pradinisNumatytas: numatytas, minProc, minimalus, vertinimasMazesnis: riba < kaina, suma: f.suPaskola ? kaina - pradinis : 0,
    menesiu: Math.round(f.terminas * 12), proc: { nuo: e.nuo + m.nuo, iki: e.iki + m.iki },
  };
}

export const pirmaImoka = (suma: number, proc: number, men: number, budas: Finansai['budas']) =>
  budas === 'linijinis' ? linijinis(suma, proc, men).pirma : anuitetas(suma, proc, men);

export function imokosEilute(p: PaskolosPagrindas, budas: Finansai['budas'], priedas: number, f: Finansai): Eilute {
  const pr = { nuo: p.proc.nuo + priedas, iki: p.proc.iki + priedas };
  return {
    id: `imoka${priedas}`, vnt: '€/mėn.',
    pav: priedas ? `Įmoka, jei Euribor +${priedas} proc. p.` : budas === 'linijinis' ? 'Pirma mėnesio įmoka' : 'Mėnesio įmoka',
    nuo: pirmaImoka(p.suma, pr.nuo, p.menesiu, budas), iki: pirmaImoka(p.suma, pr.iki, p.menesiu, budas),
    formule: budas === 'linijinis'
      ? 'paskola ÷ mėnesių skaičius + paskola × mėnesio palūkanos; vėliau įmoka mažėja'
      : 'paskola × r ÷ (1 − (1 + r)^−n), kur r yra mėnesio palūkanos, n mėnesių skaičius',
    zingsniai: [
      { pav: 'Paskola', reiksme: `${euraiTiksliai(p.suma)} (kaina ${euraiTiksliai(p.kaina)} − įnašas ${euraiTiksliai(p.pradinis)})` },
      { pav: 'Palūkanos per metus', reiksme: intervalasTiksliai(pr, '%') },
      { pav: 'Trukmė', reiksme: `${skaicius(p.menesiu)} mėn.` },
    ],
    ikainiai: [...(f.euribor === null ? ['euribor6_siandien'] : []), ...(f.marza === null ? ['marza'] : [])],
    pastaba: priedas ? 'Euribor paprastai perskaičiuojamas kas 6 mėnesius, todėl įmoka gali pasikeisti greitai.' : undefined,
  };
}

/** Būsto išlaidos per mėnesį: šildymas, bendrija, renovacija, kiti mokesčiai. */
export function bustoMenuo(b: Bustas, ik: Ikainiai, sildymasMetams: Intervalas): Eilute {
  const P = b.plotas ?? 0, kk = ik.kiti_mokesciai;
  const x = b.tipas === 'namas'
    ? { nuo: (P * ik.namo_prieziura.nuo) / 12, iki: (P * ik.namo_prieziura.iki) / 12 }
    : b.bendrijosMokestis !== null ? { nuo: b.bendrijosMokestis, iki: b.bendrijosMokestis } : { nuo: P * ik.bendrija_men.nuo, iki: P * ik.bendrija_men.iki };
  // Įmoka suplanuota arba nežinoma: palankiu atveju jos nėra, blogu visa.
  const rnGali = b.tipas === 'butas' && b.renovImoka === null && (b.renovuotas === 'taip' || b.renovacijaPlanuojama === 'taip');
  const rn = b.tipas !== 'butas' ? { nuo: 0, iki: 0 } : rnGali ? { nuo: 0, iki: P * ik.renovacija_imoka.iki } : { nuo: b.renovImoka ?? 0, iki: b.renovImoka ?? 0 };
  // Nuotekos ir kaminas be brangimo, kad mėnuo būtų šiandienos kainomis.
  const sp = sklypoPrieziura(b, { ...ik, kainu_augimas: { ...ik.kainu_augimas, nuo: 0, iki: 0 } }, 10), sm = { nuo: sp.reduce((a, e) => a + e.nuo, 0) / 120, iki: sp.reduce((a, e) => a + e.iki, 0) / 120 };
  return {
    id: 'busto_menuo', pav: 'Būsto mokesčiai per mėnesį', vnt: '€/mėn.',
    nuo: sildymasMetams.nuo / 12 + x.nuo + rn.nuo + sm.nuo + kk.nuo, iki: sildymasMetams.iki / 12 + x.iki + rn.iki + sm.iki + kk.iki,
    formule: b.tipas === 'namas' ? 'šildymas ÷ 12 + namo, nuotekų ir kamino priežiūra + elektra, vanduo ir kita' : 'šildymas ÷ 12 + bendrija + renovacijos įmoka + elektra, vanduo ir kita',
    zingsniai: [
      { pav: 'Šildymas, metų vidurkis', reiksme: intervalas({ nuo: sildymasMetams.nuo / 12, iki: sildymasMetams.iki / 12 }, '€/mėn.') },
      { pav: b.tipas === 'namas' ? 'Namo priežiūra' : 'Bendrija ir kaupimas', reiksme: intervalas(x, '€/mėn.') },
      ...(rn.iki ? [{ pav: rnGali ? (b.renovuotas === 'taip' ? 'Renovacijos įmoka (nežinoma)' : 'Renovacijos įmoka, kai prasidės') : 'Renovacijos įmoka', reiksme: intervalas(rn, '€/mėn.') }] : []),
      ...(sm.iki ? [{ pav: 'Nuotekos ir kaminas', reiksme: intervalas(sm, '€/mėn.') }] : []),
      { pav: 'Elektra, vanduo, kita', reiksme: intervalas(kk, '€/mėn.') },
    ],
    ikainiai: [b.tipas === 'namas' ? 'namo_prieziura' : 'bendrija_men', ...(rnGali ? ['renovacija_imoka'] : []), ...new Set(sp.flatMap((e) => e.ikainiai).filter((i) => i !== 'kainu_augimas')), 'kiti_mokesciai'],
    pastaba: 'Žiemą šildymo sąskaita bus kelis kartus didesnė už metų vidurkį.',
  };
}

export function gyvenimoIslaidos(f: Finansai, ik: Ikainiai): Intervalas {
  if (f.gyvenimas !== null) return { nuo: f.gyvenimas, iki: f.gyvenimas };
  return { nuo: ik.gyvenimas_asmeniui.nuo * f.asmenys, iki: ik.gyvenimas_asmeniui.iki * f.asmenys };
}

/** Kiek lieka gyventi: pajamos minus įmoka, kitos paskolos, būsto mokesčiai. */
export function liekaGyventi(f: Finansai, imoka: Eilute, busto: Eilute): Eilute | null {
  if (!f.pajamos) return null;
  const k = f.kitosImokos ?? 0;
  return {
    id: 'lieka', pav: 'Lieka išlaidoms', vnt: '€/mėn.',
    nuo: f.pajamos - imoka.iki - k - busto.iki, iki: f.pajamos - imoka.nuo - k - busto.nuo,
    formule: 'šeimos pajamos į rankas − būsto įmoka − kitos įmokos − būsto mokesčiai',
    zingsniai: [
      { pav: 'Pajamos į rankas', reiksme: `${euraiTiksliai(f.pajamos)}/mėn.` },
      { pav: 'Būsto įmoka', reiksme: intervalas(imoka, '€/mėn.') },
      { pav: 'Kitos įmokos', reiksme: `${euraiTiksliai(k)}/mėn.` },
      { pav: 'Būsto mokesčiai', reiksme: intervalas(busto, '€/mėn.') },
    ],
    ikainiai: busto.ikainiai, pastaba: 'Iš šios sumos dar reikia maisto, transporto, vaikų išlaidų ir santaupų.',
  };
}

/** Paskolos palūkanos per laikotarpį. Grąžinama paskolos dalis čia neįeina: ji jau yra būsto kainoje. */
export function palukanuEilute(p: PaskolosPagrindas, f: Finansai, n: number): Eilute | null {
  if (p.suma <= 0) return null;
  const s = (proc: number) => palukanosPer(p.suma, proc, p.menesiu, n * 12, f.budas);
  return {
    id: 'palukanos', pav: `Paskolos palūkanos per ${n} metų`, vnt: '€', nuo: s(p.proc.nuo), iki: s(p.proc.iki),
    formule: f.budas === 'linijinis' ? 'kiekvieno mėnesio likutis × mėnesio palūkanos, sudėta' : 'visos įmokos per laikotarpį − per jį grąžinta paskolos dalis',
    zingsniai: [
      { pav: 'Paskola', reiksme: euraiTiksliai(p.suma) }, { pav: 'Palūkanos per metus', reiksme: intervalasTiksliai(p.proc, '%') },
      { pav: 'Trukmė', reiksme: `${skaicius(p.menesiu)} mėn.` },
    ],
    ikainiai: [...(f.euribor === null ? ['euribor6_siandien'] : []), ...(f.marza === null ? ['marza'] : [])],
    pastaba: 'Laikome, kad Euribor nesikeis. Pati paskola čia neįtraukta, nes ji jau yra būsto kainoje.',
  };
}

/** Banko testas: visų įmokų dalis nuo pajamų, naują paskolą skaičiuojant su ne mažesnėmis kaip 6 % palūkanomis. */
export function bankoTestas(p: PaskolosPagrindas, f: Finansai, ik: Ikainiai) {
  if (!f.pajamos) return null;
  const proc = Math.max(ik.dsti_norma.iki, p.proc.iki), kitos = f.kitosImokos ?? 0;
  const imoka = pirmaImoka(p.suma, proc, p.menesiu, f.budas);
  const maksImoka = Math.max(0, (f.pajamos * ik.dsti.iki) / 100 - kitos);
  const maks = f.budas === 'linijinis' ? maksImoka / (1 / p.menesiu + proc / 1200) : maksPaskola(maksImoka, proc, p.menesiu);
  const pr = p.minProc / 100, maksKaina = f.pradinis === null ? maks / (1 - pr) : Math.min(maks + f.pradinis, f.pradinis / pr);
  return { maksKaina, proc, imoka, dalis: ((imoka + kitos) / f.pajamos) * 100, riba: ik.dsti.iki, maksImoka, maks, telpa: imoka <= maksImoka + 0.005, inasasTinka: p.pradinis >= p.minimalus };
}
