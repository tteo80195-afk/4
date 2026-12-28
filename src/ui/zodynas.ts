import type { Bustas } from '../tipai';
import { skaicius } from '../skaiciai/formatas';

export const TIPAS = [['butas', 'Butas'], ['namas', 'Namas']] as const;
export const SIENOS = [['blokinis', 'Blokinis'], ['murinis', 'Mūrinis'], ['monolitinis', 'Monolitinis'], ['karkasinis', 'Karkasinis'], ['medinis', 'Medinis'], ['nezinoma', 'Nežinau']] as const;
export const SILDYMAS = [['centrinis', 'Centrinis'], ['dujos', 'Dujos'], ['elektra', 'Elektra'], ['siurblys', 'Šilumos siurblys'], ['kietas', 'Malkos, granulės'], ['nezinoma', 'Nežinau']] as const;
export const KLASE = [['A++', 'A++'], ['A+', 'A+'], ['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D'], ['E', 'E'], ['F', 'F'], ['G', 'G'], ['nezinoma', 'Nežinau']] as const;
export const BUKLE = [['naujas', 'Naujai įrengtas'], ['tvarkingas', 'Tvarkingas, galima gyventi'], ['kosmetinis', 'Reikia kosmetinio remonto'], ['vidutinis', 'Reikia vidutinio remonto'], ['kapitalinis', 'Reikia kapitalinio remonto'], ['daline', 'Dalinė apdaila'], ['nezinoma', 'Nežinau']] as const;
export const TAIP = [['taip', 'Taip'], ['ne', 'Ne'], ['nezinoma', 'Nežinau']] as const;
export const VANDUO = [['miesto', 'Miesto vandentiekis'], ['grezinys', 'Gręžinys'], ['sulinys', 'Šulinys'], ['nezinoma', 'Nežinau']] as const;
export const NUOTEKOS = [['miesto', 'Miesto tinklai'], ['valymo', 'Valymo įrenginys'], ['septikas', 'Septikas'], ['duobe', 'Duobė, kurią išveža'], ['nezinoma', 'Nežinau']] as const;
export const MATAVIMAI = [['kadastriniai', 'Kadastriniai'], ['preliminarus', 'Preliminarūs'], ['nezinoma', 'Nežinau']] as const;
export const KELIAS = [['bendras', 'Bendras kelias arba gatvė'], ['servitutas', 'Per svetimą sklypą, yra servitutas'], ['privatus', 'Per svetimą sklypą, servituto nėra'], ['nezinoma', 'Nežinau']] as const;
export const pavad = (s: readonly (readonly [string, string])[], v: string) => s.find(([k]) => k === v)?.[1] ?? v;

export function trumpai(b: Bustas): string {
  return [
    b.kambariai ? `${b.kambariai} kamb.` : '', b.plotas ? `${skaicius(b.plotas, b.plotas % 1 ? 1 : 0)} m²` : '', b.metai ? `${b.metai} m.` : '',
    b.tipas === 'butas' && b.aukstas && b.aukstu ? `${b.aukstas}/${b.aukstu} a.` : '', b.sienos !== 'nezinoma' ? pavad(SIENOS, b.sienos).toLowerCase() : '',
  ].filter(Boolean).join(', ');
}
export const vardas = (b: Bustas) => b.pavadinimas || b.vieta || (b.tipas === 'namas' ? 'Namas be pavadinimo' : 'Butas be pavadinimo');
