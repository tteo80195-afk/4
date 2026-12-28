import type { Intervalas } from '../tipai';

const TARPAS = '\u00a0';

/** Apvalina tiek, kad skaičius neatrodytų tikslesnis, nei yra. */
export function apvalinti(x: number): number {
  const a = Math.abs(x);
  const z = zingsnis(a);
  return Math.round(x / z) * z || 0;
}
/** Tas pats žingsnis, bet niekada į viršų: siūloma suma negali viršyti prašomos ar ribos. */
export const apvalintiZemyn = (x: number) => { const z = zingsnis(Math.abs(x)); return Math.floor(x / z) * z || 0; };

export function skaicius(x: number, po = 0): string {
  const [s, d] = Math.abs(x).toFixed(po).split('.');
  const g = s.replace(/\B(?=(\d{3})+(?!\d))/g, TARPAS);
  const zenklas = x < 0 && Number(Math.abs(x).toFixed(po)) !== 0 ? '−' : '';
  return zenklas + g + (d ? ',' + d : '');
}

/** Tikslus skaičius (įvestims ir formulėms): nereikalingi nuliai nukertami. */
export function tikslus(x: number, maks = 2): string {
  const po = [...Array(maks + 1).keys()].find((p) => Math.abs(Number(x.toFixed(p)) - x) < 1e-9) ?? maks;
  return skaicius(x, po);
}

export const eurai = (x: number) => `${skaicius(apvalinti(x))}${TARPAS}€`;
export const euraiTiksliai = (x: number) => `${skaicius(x)}${TARPAS}€`;

export function intervalas(i: Intervalas, vnt = '€'): string {
  const a = apvalinti(i.nuo), b = apvalinti(i.iki);
  if (a === b) return `${skaicius(a)}${TARPAS}${vnt}`;
  if (a < 0) return `nuo ${skaicius(a)} iki ${skaicius(b)}${TARPAS}${vnt}`;
  return `${skaicius(a)}–${skaicius(b)}${TARPAS}${vnt}`;
}
export function intervalasTiksliai(i: Intervalas, vnt: string, po = 2): string {
  const v = vnt ? TARPAS + vnt : '';
  return i.nuo === i.iki ? tikslus(i.nuo, po) + v : `${tikslus(i.nuo, po)}–${tikslus(i.iki, po)}${v}`;
}

/** Daiktavardžio linksnis po skaičiaus: 1 metai, 2 metai, 10 metų. */
export function linksnis(n: number, vienas: string, keli: string, daug: string): string {
  const d = n % 10, s = n % 100;
  if (d === 1 && s !== 11) return vienas;
  if (d >= 2 && (s < 10 || s > 20)) return keli;
  return daug;
}

/** Skaito lietuviškai įrašytą skaičių: „89 000,50“, „51,3 m²“. `pinigai`: „2.400“ ir „2,400“ yra du tūkstančiai, o ne du eurai. */
export function skaityti(s: string, pinigai = false): number | null {
  let t = s.replace(/[\s\u00a0\u202f]/g, '').replace(/^€/, '').replace(/(€.*|eur\w*\.?|m²|m2|kv\.?m\.?|kvm|%|m\.?)$/i, '');
  if (pinigai && /^\d{1,3}([.,'’]\d{3})+([.,]\d{1,2})?$/.test(t)) t = t.replace(/[.,'’](?=\d{3})/g, '');
  else if (/^\d{1,3}(\.\d{3})+,\d+$/.test(t)) t = t.replace(/\./g, '');
  t = t.replace(',', '.');
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** „iki 2 500 €“, kai apatinis galas nulis */
export const ikiArba = (i: Intervalas) => (apvalinti(i.nuo) === 0 && i.iki > 0 ? `iki ${eurai(i.iki)}` : intervalas(i));

/** Banko sumas apvaliname žemyn iki tūkstančio: tai ne pažadas. */
export const zemyn = (x: number) => Math.floor(x / 1000) * 1000;
function zingsnis(a: number) { return a < 20 ? 1 : a < 200 ? 5 : a < 1000 ? 10 : a < 5000 ? 50 : a < 10000 ? 100 : a < 100000 ? 500 : 1000; }
