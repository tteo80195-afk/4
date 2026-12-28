import type { Bustas, Eilute, Finansai, Ikainiai } from '../tipai';
import { euraiTiksliai, intervalas, intervalasTiksliai } from './formatas';
import { palukanuEilute } from './paskola';
import type { Suvestine } from './viskas';

/** Kas bus per 10 metų, jei pasisuks blogai. Dydžiai (+2, +30 %, 5 metai) yra bandymas, o ne prognozė. */
export const BANDYMAS = { euribor: 2, sildymas: 30, parduoti: 5 } as const;

export function jautrumas(b: Bustas, f: Finansai, ik: Ikainiai, s: Suvestine): { brangiau: Eilute; parduoti: Eilute; suPaskola: boolean } {
  const K = b.kaina ?? 0, n = BANDYMAS.parduoti, sil = s.tk.laikotarpis[10].eilutes.eilutes.find((e) => e.id === 'sildymas') ?? { nuo: 0, iki: 0 };
  const p0 = palukanuEilute(s.pg, f, 10), p1 = palukanuEilute({ ...s.pg, proc: { nuo: s.pg.proc.nuo + BANDYMAS.euribor, iki: s.pg.proc.iki + BANDYMAS.euribor } }, f, 10);
  const pal = p0 && p1 ? [p1.nuo - p0.nuo, p1.iki - p0.iki] : [0, 0], d = { nuo: Math.min(...pal), iki: Math.max(...pal) }, h = { nuo: sil.nuo * BANDYMAS.sildymas / 100, iki: sil.iki * BANDYMAS.sildymas / 100 };
  const a = ik.busto_augimas, pi = ik.pardavimo_islaidos, i = s.tk.isKarto;
  const gauta = { nuo: K * (1 + a.nuo / 100) ** n * (1 - pi.iki / 100), iki: K * (1 + a.iki / 100) ** n * (1 - pi.nuo / 100) };
  return {
    suPaskola: s.pg.suma > 0,
    brangiau: {
      id: 'j_brangiau', pav: 'Kiek daugiau per 10 metų', vnt: '€', nuo: d.nuo + h.nuo, iki: d.iki + h.iki, formule: 'papildomos palūkanos + pabrangęs šildymas',
      zingsniai: [...(p0 ? [{ pav: `Palūkanos, Euribor +${BANDYMAS.euribor} proc. punktai nuo pirmos dienos`, reiksme: intervalas(d) }] : []), { pav: `Šildymas +${BANDYMAS.sildymas} %`, reiksme: intervalas(h) }],
      ikainiai: [...new Set([...(p0?.ikainiai ?? []), 'kainu_augimas'])], pastaba: 'Tai bandymas, o ne prognozė: Euribor gali ir kristi.',
    },
    // Teigiama: prarasta, neigiama: uždirbta.
    parduoti: {
      id: 'j_parduoti', pav: `Pardavus po ${n} metų`, vnt: '€', nuo: i.nuo - gauta.iki, iki: i.iki - gauta.nuo, formule: `tikroji pirkimo kaina − kiek liktų pardavus po ${n} metų`,
      zingsniai: [{ pav: 'Tikroji pirkimo kaina', reiksme: intervalas(i) }, { pav: 'Skelbimo kaina', reiksme: euraiTiksliai(K) }, { pav: 'Būstas brangsta per metus', reiksme: intervalasTiksliai(a, '%') }, { pav: 'Pardavimo išlaidos', reiksme: intervalasTiksliai(pi, '%') }, { pav: 'Liktų pardavus', reiksme: intervalas(gauta) }],
      ikainiai: ['busto_augimas', 'pardavimo_islaidos'], pastaba: 'Minuso ženklas reiškia, kad uždirbtumėte. Laikome, kad remontas kainos nepakelia, todėl blogas galas atsargus. Sumokėtų palūkanų ir pajamų mokesčio čia nėra.',
    },
  };
}
