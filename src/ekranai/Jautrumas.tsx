import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { apvalinti, eurai, intervalas } from '../skaiciai/formatas';
import { BANDYMAS, jautrumas } from '../skaiciai/jautrumas';
import type { Suvestine } from '../skaiciai/viskas';
import { Skaicius } from '../ui/komponentai';

type J = ReturnType<typeof jautrumas>;
/** Sakinio dalys: tekstas prieš sumą, suma, po jos. Tą patį sakinį naudoja ekranas ir PDF. */
export function jautrumoDalys(j: J): { pradzia: string; brangiau: string; vidurys: string; parduoti: string; galas: string } {
  const p = j.parduoti, a = apvalinti(p.nuo), z = apvalinti(p.iki);
  return {
    pradzia: j.suPaskola ? `Jei Euribor pakiltų ${BANDYMAS.euribor}\u00a0procentiniais punktais, o šildymas pabrangtų ${BANDYMAS.sildymas}\u00a0%, per 10\u00a0metų sumokėtumėte ` : `Jei šildymas pabrangtų ${BANDYMAS.sildymas}\u00a0%, per 10\u00a0metų sumokėtumėte `,
    brangiau: intervalas(j.brangiau), vidurys: ` daugiau, o jei po ${BANDYMAS.parduoti}\u00a0metų tektų parduoti, `,
    parduoti: a >= 0 ? intervalas(p) : z <= 0 ? intervalas({ nuo: -p.iki, iki: -p.nuo }) : eurai(z),
    galas: a >= 0 ? ' neatgautumėte.' : z <= 0 ? ' uždirbtumėte.' : ` blogu atveju neatgautumėte, o palankiu ${eurai(-a)} uždirbtumėte.`,
  };
}
export const jautrumoSakinys = (j: J) => { const d = jautrumoDalys(j); return d.pradzia + d.brangiau + d.vidurys + d.parduoti + d.galas; };

export function Jautrumas({ b, f, s, ik }: { b: Bustas; f: Finansai; s: Suvestine; ik: Ikainiai }) {
  const j = jautrumas(b, f, ik, s), d = jautrumoDalys(j);
  return <section class="blokas"><h2>O jei pasisuks blogai?</h2>
    <p class="sakinys">{d.pradzia}<Skaicius e={j.brangiau}>{d.brangiau}</Skaicius>{d.vidurys}<Skaicius e={j.parduoti}>{d.parduoti}</Skaicius>{d.galas}</p></section>;
}
