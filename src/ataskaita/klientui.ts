import { daiktas, gresia } from '../apziura/vardai';
import type { Bustas, Meistras } from '../tipai';
import { numatytasTipas, punktaiBustui, TIPAI, VIETOS, visiPunktai, type Punktas } from '../apziura/punktai';
import { linksnis, skaicius } from '../skaiciai/formatas';
import type { Ataskaita, Blokas } from './modelis';

export const SVARBA: Record<1 | 2 | 3, string> = { 3: 'rimtas', 2: 'reikia taisyti', 1: 'verta žinoti' };
/** Kaimynystė ir kas lieka name yra pirkėjo, o ne meistro reikalas. */
const meistrui = (p: Punktas) => p.vieta !== 'aplinka' && p.id !== 'kas_priklauso';
export const meistroPunktai = (b: Bustas) => punktaiBustui(b).filter(meistrui);
/** Su „Čia to nėra“ vietomis: tik apžiūros ekranui, kad atsakymą būtų galima pakeisti. */
export const meistroVisi = (b: Bustas) => visiPunktai(b).filter(meistrui);
const mazoji = (s: string) => (/^\p{Lu}\p{Ll}/u.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
export interface KRadinys { id: string; pav: string; vieta: string; apie: string; svarba: 1 | 2 | 3; pastaba: string; samata: number | null; nuotraukos: string[] }

/** Meistro radiniai iš sąrašo ir jo paties įrašyti, rimčiausi pirmi. Mūsų rinkos kainų čia nėra: sumos tik meistro. */
export function kRadiniai(b: Bustas): KRadinys[] {
  const r = (id: string) => b.apziura[id] ?? {}, visa = (id: string) => ({ pastaba: r(id).pastaba?.trim() ?? '', samata: r(id).samata ?? null, nuotraukos: r(id).nuotraukos ?? [] });
  return [
    ...meistroPunktai(b).filter((p) => r(p.id).atsakymas === 'blogai').map((p) => ({ id: p.id, pav: p.radinys, vieta: VIETOS.find((v) => v.id === p.vieta)!.pav, apie: p.blogai, svarba: r(p.id).svarba ?? p.svoris, ...visa(p.id) })),
    ...(b.uzsakymas?.savi ?? []).filter((s) => s.pav.trim()).map((s) => ({ id: s.id, pav: s.pav.trim(), vieta: '', apie: '', svarba: r(s.id).svarba ?? (2 as const), ...visa(s.id) })),
  ].sort((x, y) => y.svarba - x.svarba);
}

/** „Rasti 6 trūkumai: 1 rimtas, 4 taisytini, 1 verta žinoti.“ */
export function trukumai(sv: (1 | 2 | 3)[]): string {
  const n = sv.length, k = (x: 1 | 2 | 3) => sv.filter((y) => y === x).length;
  if (!n) return 'Trūkumų nepažymėta.';
  if (n === 1) return `Rastas 1 ${sv[0] === 3 ? 'rimtas ' : sv[0] === 2 ? 'taisytinas ' : ''}trūkumas.`;
  const dalys = [k(3) && `${k(3)} ${linksnis(k(3), 'rimtas', 'rimti', 'rimtų')}`, k(2) && `${k(2)} ${linksnis(k(2), 'taisytinas', 'taisytini', 'taisytinų')}`, k(1) && `${k(1)} verta žinoti`].filter(Boolean);
  return `${linksnis(n, 'Rastas', 'Rasti', 'Rasta')} ${n} ${linksnis(n, 'trūkumas', 'trūkumai', 'trūkumų')}: ${dalys.join(', ')}.`;
}

/** Ataskaita, kurią meistras apžiūros gale atiduoda klientui. */
export function klientoAtaskaita(b: Bustas, m0: Meistras): Ataskaita {
  const m = { vardas: m0.vardas.trim(), kontaktai: m0.kontaktai.trim(), kvalifikacija: m0.kvalifikacija.trim() }, u = { ...b.uzsakymas!, klientas: b.uzsakymas!.klientas.trim() }, a: Blokas[] = [], rad = kRadiniai(b), p = meistroPunktai(b), at = (k: string | undefined) => p.filter((x) => b.apziura[x.id]?.atsakymas === k);
  const sk = (tekstas: string) => a.push({ t: 'skyrius', tekstas }), geri = at('gerai'), nemate = at('nematau'), liko = at(undefined);
  a.push({ t: 'poros', is: [
    ...(m.vardas ? [['Apžiūrėjo', m.vardas]] : []), ...(m.kvalifikacija ? [['Kvalifikacija', m.kvalifikacija]] : []), ...(m.kontaktai ? [['Kontaktai', m.kontaktai]] : []),
    ...(u.klientas ? [['Klientas', u.klientas]] : []), ['Apžiūros data', u.data], ['Būstas', `${b.tipas === 'namas' ? 'Namas' : 'Butas'}, ${TIPAI.find((t) => t.id === numatytasTipas(b))!.pav.toLowerCase()}`],
    ...(b.metai ? [['Statybos metai', String(b.metai)]] : []), ...(b.plotas ? [['Plotas', `${skaicius(b.plotas, b.plotas % 1 ? 1 : 0)} m²`]] : []),
  ] as [string, string][] });
  sk('Išvada');
  if (u.isvada.trim()) a.push({ t: 'pastraipa', tekstas: u.isvada.trim() });
  const pat = geri.length + at('blogai').length;
  a.push({ t: 'pastraipa', tekstas: `${linksnis(pat, 'Patikrinta', 'Patikrintos', 'Patikrinta')} ${pat} ${linksnis(pat, 'vieta', 'vietos', 'vietų')} iš ${p.length}. ${trukumai(rad.map((x) => x.svarba))}` });
  // Jei bent viena sąmata su centais, centus rodome visur: kitaip eilutės nesudėtų „Iš viso“.
  const su = rad.filter((x) => x.samata), po = su.some((x) => x.samata! % 1) ? 2 : 0;
  if (su.length) a.push({ t: 'lentele', antraste: ['Taisymo sąmata', '', 'eurais'], eil: su.map((x) => [x.pav, '', skaicius(x.samata!, po)]), suma: ['Iš viso', '', skaicius(su.reduce((s, x) => s + x.samata!, 0), po)] });
  if (su.length && su.length < rad.length) a.push({ t: 'maza', tekstas: `Be sąmatos liko: ${rad.filter((x) => !x.samata).map((x) => (x.id.startsWith('sav_') ? x.pav : mazoji(x.pav))).join(', ')}. Į sumą neįeina.` });
  if (rad.length) { sk('Rasti trūkumai'); for (const x of rad) a.push({ t: 'radinys', pav: x.pav, zyma: SVARBA[x.svarba], rimta: x.svarba === 3, tekstas: [x.vieta && `Vieta: ${x.vieta}`, x.pastaba && `Pastaba: ${x.pastaba}`, x.apie && gresia({ blogai: x.apie })].filter(Boolean).join('\n'), nuotraukos: x.nuotraukos, samata: x.samata ? `${skaicius(x.samata, po)}\u00a0€` : undefined }); }
  const sar = (pav: string, ps: typeof p, apie?: string) => { if (!ps.length) return; sk(pav); if (apie) a.push({ t: 'maza', tekstas: apie }); a.push({ t: 'sarasas', is: ps.map((x) => daiktas(x, b.tipas === 'namas')) }); };
  sar('Patikrinta, trūkumų nerasta', geri);
  sar('Nepavyko apžiūrėti', nemate, 'Apie šias vietas išvados nėra: gali būti ir trūkumų.');
  sar('Netikrinta', liko, 'Į šią apžiūrą neįėjo.');
  sk('Ką ši ataskaita reiškia');
  a.push({ t: 'maza', tekstas: 'Apžiūrėta tai, kas matoma ir pasiekiama, nieko neardant. Paslėptų trūkumų apžiūra gali neparodyti. Tai ne statinio ekspertizė, ne turto vertinimas ir ne finansinė konsultacija.' + (rad.some((x) => x.apie) ? ' Eilutė „Kuo gali grėsti“ yra bendras paaiškinimas, o ne šio būsto tyrimo išvada.' : '') + (su.length ? ' Sąmatos yra apytikslės, jas nurodė apžiūrėjęs asmuo.' : '') }, { t: 'poros', is: [['Apžiūrėjo (parašas)', '______________________'], ['Klientas (parašas)', '______________________']] });
  return { antraste: 'Būsto apžiūros ataskaita', po: [b.vieta, u.klientas && `Klientas: ${u.klientas}`].filter(Boolean).join(' · ') || (b.tipas === 'namas' ? 'Namas' : 'Butas'), data: u.data, blokai: a, parenge: m.vardas ? `Apžiūrėjo ${[m.vardas, m.kontaktai].filter(Boolean).join(', ')}` : undefined };
}
