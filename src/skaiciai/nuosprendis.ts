import type { Bustas, Eilute, Finansai, Ikainiai } from '../tipai';
import { dokumentinis, punktaiBustui } from '../apziura/punktai';
import { daiktas } from '../apziura/vardai';
import { eurai, euraiTiksliai, ikiArba, intervalas, linksnis, skaicius } from './formatas';
import { miestas } from './ikainiai';
import { naujasButas, PRIEDAI, priedaiBeKainos } from './kaina';
import { siaurinimai } from './siaurina';
import { isnarstyti } from './skelbimas';
import { arUzteks, type Suvestine } from './viskas';

/** Vienas sakinys virš visų skaičių. Niekada stipresnis, nei leidžia šio būsto duomenys, ir niekada „pirkite“ ar „nepirkite“. */
export interface Nuosprendis {
  tipas: 'stop' | 'pinigai' | 'nezinau' | 'siulyti' | 'kaina';
  tekstas: string;
  /** Priežastis iš šio būsto duomenų */
  kodel: string;
  /** Kai atsakyti dar negalime: iki dviejų dalykų, kuriuos sužinoti pirmiausia */
  suzinoti: { /** n_… – klausimas, į kurį galima atsakyti vietoje */ id: string; tekstas: string; nuoroda: string }[];
}
const maz = (t: string) => t[0].toLowerCase() + t.slice(1);
const ir = (x: string[]) => (x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} ir ${x[x.length - 1]}`);

export function nuosprendis(b: Bustas, f: Finansai, ik: Ikainiai, s: Suvestine, siemet = new Date().getFullYear()): Nuosprendis {
  const u = `#/b/${b.id}`, d = s.siulyti, r = s.riz, n = (tekstas: string, kodel: string, suzinoti: Nuosprendis['suzinoti'] = []): Nuosprendis => ({ tipas: 'nezinau', tekstas, kodel, suzinoti: suzinoti.slice(0, 2) });
  const stop = d.argumentai.filter((a) => !a.verte && a.punktai.some((p) => p.svoris === 3));
  if (stop.length) return { tipas: 'stop', tekstas: 'Kainos dar nesiūlykite.', kodel: `Radote: ${ir(stop.slice(0, 2).map((a) => maz(a.tekstas)))}. Pirma ${stop.every((a) => a.punktai.every(dokumentinis)) ? 'sutvarkyti dokumentai' : 'specialisto išvada'}, tada kaina.`, suzinoti: [] };
  // Tai, kas parašyta skelbime ar duomenyse, stabdo net be apžiūros, kol pardavėjo atsakymas nepažymėtas.
  const sg = b.skelbimas ? isnarstyti(b.skelbimas, siemet).signalai.find((x) => x.svoris === 3 && !b.klausimai[`s_${x.id}`]?.gauta) : undefined;
  if (sg) return { tipas: 'stop', tekstas: 'Kainos dar nesiūlykite.', kodel: `Skelbime: ${maz(sg.tekstas.split('. ')[0].replace(/\.$/, ''))}.`, suzinoti: [{ id: 'signalas', tekstas: 'Ko paklausti pardavėjo', nuoroda: `${u}/klausimai` }] };
  const rimti = r.blogi.filter((p) => p.svoris === 3 && (dokumentinis(p) || !b.apziura[p.id]?.samata));
  if (rimti.length) return { tipas: 'stop', tekstas: 'Kainos dar nesiūlykite.', kodel: `${rimti.slice(0, 2).map((p) => p.radinys).join('. ')}. Pirma ${rimti.every(dokumentinis) ? 'sutvarkyti dokumentai' : 'specialisto išvada'}, tada kaina.`, suzinoti: [] };
  if (b.tipas === 'namas' && b.uzbaigta === 'ne') return { tipas: 'stop', tekstas: 'Kainos dar nesiūlykite.', kodel: 'Namo statyba registre neužbaigta, o likusių darbų kainos nežinome. Pirma dokumentai ir meistro sąmata, tada kaina.', suzinoti: [] };
  if (s.testas && !s.testas.telpa) return { tipas: 'pinigai', tekstas: 'Su tokia paskola dar nieko nesiūlykite.', kodel: `Bankas tiek neduotų: įmokos būtų ${skaicius(s.testas.dalis)} % jūsų pajamų, o riba ${s.testas.riba} %.`, suzinoti: [] };
  if (f.suPaskola && s.pg.pradinis < s.pg.minimalus) return { tipas: 'pinigai', tekstas: 'Dar nieko nesiūlykite: per mažas įnašas.', kodel: `Įnašui trūksta ${euraiTiksliai(s.pg.minimalus - s.pg.pradinis)}.`, suzinoti: [] };
  const pin = arUzteks(s, f.turiu); if (pin?.lygis === 'blogai') return { tipas: 'pinigai', tekstas: 'Šiam būstui jums dar trūksta pinigų.', kodel: `${pin.trumpai}.`, suzinoti: [] };

  const sr = siaurinimai(b, f, ik, siemet)[0], kl = sr ? [{ id: `n_${sr.id}`, tekstas: sr.klausimas, nuoroda: `${u}/kaina` }] : [];
  const ruozas = `Remontas pagal tai, ką žinome, gali kainuoti ${ikiArba(s.tk.remontas)}.`, tiksl = d.argumentai.flatMap((a) => a.tikslinti ?? []);
  if (!r.uztenka) return n(d.pasiulymas ? 'Dar negaliu pasakyti galutinės sumos.' : 'Dar negaliu pasakyti, ar kaina gera.', d.suma.iki > 0 ? `Jau rasti trūkumai kainuotų ${ikiArba(d.suma)}, bet pamatėte tik ${r.butinuPatikrinta} iš ${r.butinu} svarbiausių vietų.` : ruozas,
    [{ id: 'apziura', tekstas: r.patikrinta ? `Kaip atrodo likusios svarbiausios vietos? Pamatėte ${r.butinuPatikrinta} iš ${r.butinu}.` : 'Kaip būstas atrodo iš tikrųjų? Apžiūros dar nedarėte.', nuoroda: `${u}/apziura` }, ...kl]);
  if (d.perDaug) return n('Sumos dar negaliu pasakyti.', `Rasti darbai kainuotų ${ikiArba(d.suma)}: beveik tiek, kiek prašo, arba daugiau.`, [{ id: 'samata', tekstas: 'Kiek už šiuos darbus prašytų meistras?', nuoroda: `${u}/ataskaita` }]);
  if (tiksl.length && !d.pasiulymas) return n('Dar negaliu pasakyti, kiek siūlyti.', 'Trūkumų radote, bet nežinia, kiek darbo jiems reikia.', tiksl.slice(0, 2).map((p) => ({ id: p.id, tekstas: `${p.radinys}: smulkmena ar keisti viską?`, nuoroda: `${u}/derybos` })));

  // Apie kainą palyginti su kitais sprendžiame tik iš paties žmogaus surastų bent trijų skelbimų.
  const pan = b.panasus.length >= 3 && d.panasus ? Math.round(d.panasus.skirtumasProc) : null, proc = pan === null ? '' : `${skaicius(Math.abs(pan))} %`;
  if (d.pasiulymas) {
    const ka = d.argumentai.filter((a) => a.verte).slice(0, 2).map((a) => maz(a.tekstas)), kiti = d.argumentai.filter((a) => a.verte).length - ka.length;
    // „Drąsiai“ tik tada, kai niekas nebekabo ore.
    const bet = [...(tiksl.length ? [`dar neaišku: ${maz(tiksl[0].radinys)}`] : []), ...(f.suPaskola && !s.testas ? ['ar bankas duotų paskolą, dar nepatikrinote'] : []), ...(pin?.lygis === 'pilk' ? [maz(pin.trumpai)] : [])];
    return { tipas: 'siulyti', tekstas: `${pan !== null && pan >= 3 ? 'Už šią kainą brangoka: siūlykite' : bet.length || (pan !== null && pan <= -3) ? 'Galite siūlyti' : 'Galite drąsiai siūlyti'} ${intervalas(d.pasiulymas)}.`,
      kodel: `Nes apžiūroje rasti trūkumai kainuotų ${ikiArba(d.suma)}: ${ir(ka)}${kiti > 0 ? ` ir dar ${kiti}` : ''}.${pan === null ? '' : pan >= 3 ? ` Be to, būstas ${proc} brangesnis už jūsų rastus panašius.` : pan <= -3 ? ` Bet kaina ir taip ${proc} mažesnė už jūsų rastų panašių.` : ''}${bet.length ? ` Bet ${bet.join(', ')}.` : ''}`, suzinoti: [] };
  }
  if (d.argumentai.length && !d.argumentai.every((a) => a.kodelBe?.startsWith('Jau įskaičiuota'))) return n('Dar negaliu pasakyti, kiek siūlyti.', 'Trūkumų radote, bet jų kainos nežinome.', d.argumentai.filter((a) => !a.verte).slice(0, 2).map((a) => ({ id: a.id, tekstas: `${a.tekstas}: kiek prašytų meistras?`, nuoroda: `${u}/apziura` })));
  if (pan !== null) {
    const m2 = `${skaicius(b.kaina! / b.plotas!)} €/m², o jūsų rastų panašių vidurys ${skaicius(d.panasus!.vidurkis)} €/m²`;
    if (pan >= 3) return { tipas: 'kaina', tekstas: `Už šią kainą brangoka: ${proc} daugiau nei panašūs.`, kodel: `Čia ${m2}. Trūkumų su kaina neradote, todėl derėkitės dėl kainos už m².`, suzinoti: [] };
    if (pan <= -3) return { tipas: 'kaina', tekstas: `Kaina ${proc} mažesnė už panašių. Paklauskite, kodėl.`, kodel: `Čia ${m2}. Rimtų trūkumų nematėte, bet paslėptų dalykų apžiūra neparodo.`, suzinoti: [] };
    return { tipas: 'kaina', tekstas: 'Kaina panaši į kitų. Pagrindo didelei nuolaidai nematau.', kodel: `Čia ${m2}, o trūkumų su kaina neradote.`, suzinoti: [] };
  }
  return n('Dar negaliu pasakyti, ar kaina gera.', 'Trūkumų su kaina neradote, bet nežinau, kiek prašo už panašius būstus.', [{ id: 'panasus', tekstas: b.panasus.length ? `Dar ${3 - b.panasus.length} panašių skelbimų kainos.` : 'Trijų panašių skelbimų kainos.', nuoroda: `${u}/derybos` }, ...kl]);
}

/** Ką turi reikšti, kad mažesnis ruožo skaičius būtų tikras. Žmogus tai pamato prieš siūlydamas kainą, nes ten slepiasi klaidingas saugumas. */
export interface Salyga { id: string; tekstas: string; /** Kiek kainuotų, jei ne; be jos kainos nežinome */ kiek: string }
export function tiesaTikJei(b: Bustas, s: Suvestine, ik: Ikainiai, siemet = new Date().getFullYear()): Salyga[] {
  const r: Salyga[] = [], eil = [...s.tk.remontas.eilutes, ...(s.tk.sklypas?.eilutes ?? [])], senas = !b.metai || b.metai < 1993, iki = (x: number) => `iki ${eurai(x)}`;
  const bukle = eil.find((e) => e.id === 'bukle');
  if (b.bukle === 'nezinoma' && !b.remontoSamata && bukle) r.push({ id: 'bukle', tekstas: 'viduje užteks smulkių darbų', kiek: iki(bukle.iki) });
  // Nežinomi dalykai mažesnėje sumoje laikomi tvarkingais, t. y. kainuoja 0 €.
  const nul = eil.filter((e): e is Eilute => e.nuo < e.iki * 0.05 && !['bukle', 'patikros'].includes(e.id) && !e.id.startsWith('samata')).sort((x, y) => y.iki - x.iki);
  const VARDAI: Record<string, string> = { langai: 'langai', elektra: 'elektra', vamzdynai: 'vamzdžiai', vonia: 'vonia', stogas: 'stogas', katilas: 'šildymo įrenginys', fasadas: 'sienos', vanduo: 'vanduo', nuotekos: 'nuotekos', matavimai: 'sklypo matavimai', uzbaigimas: 'statybos dokumentai', virtuve: 'virtuvės baldai' };
  const v = nul.map((e) => VARDAI[e.id] ?? maz(e.pav)), pirmi = v.includes('nuotekos') ? ['nuotekos', ...v.filter((x) => x !== 'nuotekos')] : v;
  if (nul.length) r.push({ id: 'elementai', tekstas: `tvarkinga arba jau yra: ${pirmi.slice(0, 5).join(', ')}${pirmi.length > 5 ? ` ir dar ${pirmi.length - 5}` : ''}`, kiek: iki(nul.reduce((a, e) => a + e.iki, 0)) });
  if (s.tk.rizika) r.push({ id: 'namas', tekstas: 'namo stogo, laiptinės, vamzdžių ir sienų niekas netvarkys', kiek: `renovacijos įmoka ${intervalas(s.tk.rizika, '€/mėn.')}` });
  // Pavojingiausių vietų be kainos: kol nepamatytos, mažesnė suma laiko jas sveikomis.
  const pav = punktaiBustui(b).filter((p) => p.svoris === 3 && p.butina && !dokumentinis(p) && !['gerai', 'blogai'].includes(b.apziura[p.id]?.atsakymas ?? ''));
  if (senas && pav.length) r.push({ id: 'konstrukcijos', tekstas: `sveika: ${pav.slice(0, 3).map((p) => maz(daiktas(p, b.tipas === 'namas').split(':')[0])).join(', ')}`, kiek: 'kainos nežinome' });
  const sil = s.tk.laikotarpis[10].eilutes.eilutes.find((e) => e.id === 'sildymas');
  if (!b.sildymasMetams && !b.kwhM2 && sil && sil.iki - sil.nuo > 3000) r.push({ id: 'sildymas', tekstas: 'šildysite pigiai kaip geriausiame tokiame name', kiek: `${iki(sil.iki - sil.nuo)} daugiau per 10 metų` });
  if (b.tipas === 'butas' && b.bendrijosSkola === null && senas) r.push({ id: 'skola', tekstas: 'butas neturi skolų bendrijai', kiek: 'sumos nežinome' });
  if (naujasButas(b, siemet)) {
    const nez = PRIEDAI.filter(([id]) => id !== 'virtuve' && !b.priedai[id]).map(([, p]) => p.toLowerCase()), be = priedaiBeKainos(b, ik).map((p) => p.toLowerCase());
    if (be.length) r.push({ id: 'priedai_be', tekstas: `${ir(be)} jums nieko nekainuotų`, kiek: 'kainos neturime, į sumą neįtraukta. Įrašykite ją duomenyse' });
    else if (nez.length) r.push({ id: 'priedai_be', tekstas: `į kainą jau įeina ${ir(nez)} arba jums to nereikia`, kiek: miestas(b.vieta) === 'Vilnius' && !b.priedai.parkavimas ? `vien parkavimas ${intervalas(ik.parkavimas_vilnius)}, į sumą neįtraukta` : 'į sumą neįtraukta' });
  }
  const SVARBA = ['bukle', 'priedai_be', 'elementai', 'konstrukcijos', 'namas', 'sildymas', 'skola'];
  return r.sort((x, y) => SVARBA.indexOf(x.id) - SVARBA.indexOf(y.id)).slice(0, 4);
}

/** „Iš 14 įkainių 6 oficialūs, 5 rinkos kainos, 3 mūsų prielaidos.“ Tik tie, iš kurių suskaičiuotas šis rezultatas. */
export const naudotiIkainiai = (s: Suvestine) => [s.tk.pirkimas, s.tk.remontas, ...(s.tk.sklypas ? [s.tk.sklypas] : [])].flatMap((g) => g.eilutes.flatMap((e) => e.ikainiai));
export function saltiniuSakinys(visi: string[], ik: Ikainiai): { tekstas: string; data: string } {
  const ids = [...new Set(visi)].filter((i) => ik[i]);
  const k = (t: string) => ids.filter((i) => ik[i].tipas === t).length, o = k('faktas'), a = k('apklausa'), p = k('prielaida'), sv = k('savas');
  const d = [o && `${o} ${linksnis(o, 'oficialus', 'oficialūs', 'oficialių')}`, a && `${a} ${linksnis(a, 'rinkos kaina', 'rinkos kainos', 'rinkos kainų')}`, p && `${p} mūsų ${linksnis(p, 'prielaida', 'prielaidos', 'prielaidų')}`, sv && `${sv} jūsų ${linksnis(sv, 'įrašytas', 'įrašyti', 'įrašytų')}`].filter(Boolean);
  return { tekstas: `Suskaičiuota iš ${ids.length} ${linksnis(ids.length, 'įkainio', 'įkainių', 'įkainių')}: ${d.join(', ')}.`, data: ids.map((i) => ik[i].patikrinta).sort()[0] ?? '' };
}
