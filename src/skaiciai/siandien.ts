import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { euraiTiksliai, eurai, linksnis } from './formatas';
import { truksta } from './kaina';
import { nuosprendis } from './nuosprendis';
import { suvestine } from './viskas';

const PARA = 86400000;
/** Kaina keitėsi per paskutines dvi savaites: „Kaina nukrito 4 000 €“. */
export function kainosPokytis(b: Bustas, dabar = Date.now()): { tekstas: string; nukrito: boolean } | null {
  const x = b.buvusiKaina; if (!x || !b.kaina || x.kaina === b.kaina || dabar - x.data > 14 * PARA) return null;
  const d = b.kaina - x.kaina; return { nukrito: d < 0, tekstas: `Kaina ${d < 0 ? 'nukrito' : 'pakilo'} ${euraiTiksliai(Math.abs(d))} (buvo ${euraiTiksliai(x.kaina)})` };
}
/** Kaina keičiama po ženklą, todėl ankstesnę įsimename vieną kartą, o tikslinimą per 10 minučių laikome tuo pačiu įrašymu. */
export function kainosIstorija(s: Bustas, n: Bustas, dabar = Date.now()): Partial<Bustas> {
  if (n.kaina === s.kaina) return {};
  if (dabar - (s.kainaNuo ?? s.sukurta) < 10 * 60000) return n.buvusiKaina && n.kaina === n.buvusiKaina.kaina ? { buvusiKaina: null } : {};
  return { kainaNuo: dabar, buvusiKaina: s.kaina && s.kaina >= 3000 ? { kaina: s.kaina, data: dabar } : n.buvusiKaina };
}

export interface Darbas { id: string; bustas: string; tekstas: string; mygtukas: string; nuoroda: string; svarba: number }
/** Ką daryti šiandien: po vieną svarbiausią žingsnį kiekvienam būstui, iš viso iki trijų. */
export function siandien(bustai: Bustas[], f: Finansai, ik: Ikainiai, dabar = Date.now()): Darbas[] {
  return bustai.filter((b) => !b.po?.data).map((b): Darbas => {
    const u = `#/b/${b.id}`, d = (svarba: number, tekstas: string, mygtukas: string, nuoroda: string): Darbas => ({ id: b.id, bustas: b.id, tekstas, mygtukas, nuoroda: `${u}/${nuoroda}`, svarba });
    const t = truksta(b); if (t.length) return d(4, `Trūksta: ${t.join(', ')}`, 'Įrašyti', 'duomenys');
    const s = suvestine(b, f, ik), v = nuosprendis(b, f, ik, s), p = kainosPokytis(b, dabar), dienu = Math.floor((dabar - b.pakeista) / PARA);
    if (v.tipas === 'stop') return d(8, v.kodel, 'Žiūrėti', 'derybos');
    if (p?.nukrito) return d(9, `${p.tekstas}. ${v.tipas === 'nezinau' ? 'Pasitikrinkite, kas dar neaišku' : v.tekstas.replace(/\.$/, '')}`, 'Peržiūrėti', 'kaina');
    if (dienu >= 7) return d(6, `Nežiūrėjote ${dienu} ${linksnis(dienu, 'dieną', 'dienas', 'dienų')}. Paklauskite, ar dar parduodamas ir ar kaina ta pati: ${eurai(b.kaina!)}`, 'Klausimai', 'klausimai');
    if (v.tipas === 'siulyti') return d(7, v.tekstas.replace(/\.$/, ''), 'Žinutė', 'derybos');
    if (v.tipas === 'pinigai') return d(3, v.kodel.replace(/\.$/, ''), 'Paskola', 'paskola');
    if (!s.riz.patikrinta) return d(5, 'Dar neapžiūrėtas', 'Apžiūra', 'apziura');
    if (!s.riz.uztenka) { const n = s.riz.butinu - s.riz.butinuPatikrinta; return d(6.5, `Apžiūroje liko ${n} ${linksnis(n, 'svarbi vieta', 'svarbios vietos', 'svarbių vietų')}`, 'Tęsti', 'apziura'); }
    const z = v.suzinoti[0]; return z ? { ...d(2, z.tekstas.replace(/\.$/, ''), 'Atsakyti', ''), nuoroda: z.nuoroda } : d(1, v.tekstas.replace(/\.$/, ''), 'Žiūrėti', 'kaina');
  }).sort((x, y) => y.svarba - x.svarba).slice(0, 3);
}
