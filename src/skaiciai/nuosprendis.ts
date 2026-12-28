import type { Bustas, Eilute, Finansai, Ikainiai } from '../tipai';
import { dokumentinis, neDarbas, punktaiBustui } from '../apziura/punktai';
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

/** Panašių skelbimų vidurys galioja tik tada, kai jų bent trys ir jie tikrai panašūs tarpusavyje. */
export const panasusTinka = (x: number[]) => x.length >= 3 && Math.max(...x) <= Math.min(...x) * 1.6;
/** Didžiausia suma, kurią dar pagrindžia žmogaus rasti panašūs skelbimai ir banko vertinimas. */
export function lubos(b: Bustas, s: Suvestine): { suma: number; kodel: 'panasus' | 'bankas' } | null {
  const v = panasusTinka(b.panasus) && s.siulyti.panasus ? s.siulyti.panasus.vidurkis * b.plotas! : Infinity, t = b.vertinimas ?? Infinity, m = Math.min(v, t);
  return m < b.kaina! * 0.97 ? { suma: m, kodel: t < v ? 'bankas' : 'panasus' } : null;
}
/** Dalykai, kurių pardavėjo žodis neišsprendžia: reikia šviežio registro išrašo. */
const TIK_REGISTRAS = new Set(['arestas', 'dalis', 'neiregistruota', 'neuzbaigta', 'aukcionas', 'uzufruktas']);
const gauta = (b: Bustas, id: string) => !!b.klausimai[id]?.gauta;

export function nuosprendis(b: Bustas, f: Finansai, ik: Ikainiai, s: Suvestine, siemet = new Date().getFullYear()): Nuosprendis {
  const u = `#/b/${b.id}`, d = s.siulyti, r = s.riz, K = b.kaina!, naujas = naujasButas(b, siemet);
  const n = (tekstas: string, kodel: string, suzinoti: Nuosprendis['suzinoti'] = []): Nuosprendis => ({ tipas: 'nezinau', tekstas, kodel, suzinoti: suzinoti.slice(0, 2) });
  const stop = (kodel: string, suzinoti: Nuosprendis['suzinoti'] = []): Nuosprendis => ({ tipas: 'stop', tekstas: 'Kainos dar nesiūlykite.', kodel, suzinoti });
  const KLAUSTI = { id: 'signalas', tekstas: 'Ko paklausti pardavėjo', nuoroda: `${u}/klausimai` }, sakinys = (t: string) => maz(t.split('. ')[0].replace(/\.$/, ''));

  // 1. Kas parašyta skelbime ar duomenyse, stabdo net be apžiūros.
  const signalai = b.skelbimas ? isnarstyti(b.skelbimas, siemet).signalai : [];
  const sg = signalai.find((x) => x.svoris === 3 && !(gauta(b, `s_${x.id}`) && (!TIK_REGISTRAS.has(x.id) || gauta(b, 'd_ntr'))));
  if (sg) return stop(`${/skelbime/i.test(sg.tekstas) ? sg.tekstas.split('. ')[0].replace(/\.$/, '') : `Skelbime: ${sakinys(sg.tekstas)}`}.${gauta(b, `s_${sg.id}`) ? ' Pardavėjo žodžio neužtenka: pirma šviežias registro išrašas.' : ''}`, [gauta(b, `s_${sg.id}`) ? { ...KLAUSTI, tekstas: 'Gauti registro išrašą' } : KLAUSTI]);
  // Pavojingam radiniui sąmatos neužtenka: suma nepasako, ar saugu.
  const rimti = r.blogi.filter((p) => p.svoris === 3);
  if (rimti.length) return stop(`${rimti.slice(0, 2).map((p) => p.radinys).join('. ')}. Pirma ${rimti.every(dokumentinis) ? 'sutvarkyti dokumentai' : 'specialisto išvada'}, tada kaina.`);
  if (b.tipas === 'namas') {
    if (b.uzbaigta === 'ne') return stop('Namo statyba registre neužbaigta, o likusių darbų kainos nežinome. Pirma dokumentai ir meistro sąmata, tada kaina.');
    if (b.dalis && !gauta(b, 'd_dalis_d')) return stop('Perkate dalį namo. Pirma kitų savininkų atsisakymas pirkti ir notaro patvirtinta naudojimosi tvarka.', [{ ...KLAUSTI, tekstas: 'Kokių dokumentų prašyti' }]);
    if (b.kelias === 'privatus') return stop('Važiuojama per svetimą žemę, o servituto duomenyse nėra. Pirma registro išrašas.', [KLAUSTI]);
  }

  // 2. Pinigai.
  const pinigai = (tekstas: string, kodel: string): Nuosprendis => ({ tipas: 'pinigai', tekstas, kodel, suzinoti: [] });
  if (s.testas && !s.testas.telpa) return pinigai('Su tokia paskola dar nieko nesiūlykite.', `Bankas tiek neduotų: įmokos būtų ${skaicius(s.testas.dalis)} % jūsų pajamų, o riba ${s.testas.riba} %.`);
  if (f.suPaskola && s.pg.pradinis < s.pg.minimalus) return pinigai('Dar nieko nesiūlykite: per mažas įnašas.', `Įnašui trūksta ${euraiTiksliai(s.pg.minimalus - s.pg.pradinis)}.`);
  const pin = arUzteks(s, f.turiu); if (pin?.lygis === 'blogai') return pinigai('Šiam būstui jums dar trūksta pinigų.', `${pin.trumpai}.`);

  // 3. Naujame bute defektus nemokamai taiso statytojas: tai ne nuolaida, o sąlyga prieš parašą.
  if (naujas && r.blogi.some((p) => !neDarbas(p))) { const x = r.blogi.filter((p) => !neDarbas(p)); return { tipas: 'stop', tekstas: 'Perdavimo akto dar nepasirašykite.', kodel: `Radote: ${ir(x.slice(0, 3).map((p) => maz(p.radinys)))}${x.length > 3 ? ` ir dar ${x.length - 3}` : ''}. Tai taiso statytojas, todėl kiekvieną defektą įrašykite į aktą su data, iki kada sutvarkys.`, suzinoti: [] }; }

  // 4. Ar pamatyta pakankamai.
  const sr = siaurinimai(b, f, ik, siemet)[0], kl = sr ? [{ id: `n_${sr.id}`, tekstas: sr.klausimas, nuoroda: `${u}/kaina` }] : [], darbas = naujas ? 'Įrengimas' : 'Remontas';
  if (!r.uztenka) return n(d.pasiulymas ? 'Dar negaliu pasakyti galutinės sumos.' : 'Dar negaliu pasakyti, ar kaina gera.', d.suma.iki > 0 ? `Jau rasti trūkumai kainuotų ${ikiArba(d.suma)}, bet pamatėte tik ${r.butinuPatikrinta} iš ${r.butinu} svarbiausių vietų.` : `${naujas ? 'Įrengimui' : 'Remontui'} gali užtekti ${eurai(s.tk.remontas.nuo)}, o gali prireikti ir ${eurai(s.tk.remontas.iki)}.`,
    [{ id: 'apziura', tekstas: r.patikrinta ? `Kaip atrodo likusios svarbiausios vietos? Pamatėte ${r.butinuPatikrinta} iš ${r.butinu}.` : 'Kaip būstas atrodo iš tikrųjų? Apžiūros dar nedarėte.', nuoroda: `${u}/apziura` }, ...kl]);
  const pav = nematytaPavojinga(b);
  if (pav.length) return n('Dar per anksti siūlyti.', `Nematėte to, kas pavojingiausia: ${ir(pav.slice(0, 3).map((p) => vieta(b, p)))}. Trūkumas ten gali kainuoti daugiau už visą nuolaidą.`, pav.slice(0, 2).map((p) => ({ id: p.id, tekstas: p.klausimas, nuoroda: `${u}/vedlys/visi/${p.id}` })));

  // 5. Ar turimi skaičiai patikimi.
  const tiksl = d.argumentai.flatMap((a) => a.tikslinti ?? []);
  if (d.perDaug || d.suma.iki > K / 2) return n('Sumos dar negaliu pasakyti.', `Rasti darbai kainuotų ${ikiArba(d.suma)}: ${d.perDaug ? 'beveik tiek, kiek prašo, arba daugiau' : 'daugiau nei pusę kainos'}. Patikrinkite, ar sąmatose nėra nulio per daug.`, [{ id: 'samata', tekstas: 'Ką apie šiuos darbus sako antras meistras?', nuoroda: `${u}/ataskaita` }]);
  if (tiksl.length && !d.pasiulymas) return n('Dar negaliu pasakyti, kiek siūlyti.', 'Trūkumų radote, bet nežinia, kiek darbo jiems reikia.', tiksl.slice(0, 2).map((p) => ({ id: p.id, tekstas: `${p.radinys}: smulkmena ar keisti viską?`, nuoroda: `${u}/derybos` })));
  const beK = d.argumentai.filter((a) => !a.verte && !a.tikslinti && !/^(?:Jau įskaičiuota|Įeina į sąmatą)/.test(a.kodelBe ?? '') && a.punktai.some((p) => p.svoris >= 2 && !neDarbas(p) && b.apziura[p.id]?.apimtis !== 'smulku'));
  if (beK.length > 1 || (beK.length && !d.pasiulymas)) return n(d.pasiulymas ? 'Sumos dar negaliu pasakyti.' : 'Dar negaliu pasakyti, kiek siūlyti.', `${d.pasiulymas ? `Be darbų už ${ikiArba(d.suma)} radote` : 'Radote'} trūkumų, kurių kainos nežinome: ${ir(beK.slice(0, 3).map((a) => maz(a.tekstas)))}${beK.length > 3 ? ` ir dar ${beK.length - 3}` : ''}.`, beK.slice(0, 2).map((a) => ({ id: a.id, tekstas: `${a.tekstas}: kiek prašytų meistras?`, nuoroda: `${u}/apziura` })));

  // Apie kainą palyginti su kitais sprendžiame tik iš paties žmogaus surastų bent trijų panašių skelbimų.
  if (b.panasus.length >= 3 && !panasusTinka(b.panasus)) return n('Dar negaliu pasakyti, ar kaina gera.', `Jūsų rasti skelbimai per skirtingi: ${intervalas({ nuo: Math.min(...b.panasus), iki: Math.max(...b.panasus) }, '€/m²')}.`, [{ id: 'panasus', tekstas: 'Suraskite tokio paties amžiaus namo ir to paties rajono skelbimų.', nuoroda: `${u}/derybos` }]);
  const pan = panasusTinka(b.panasus) && d.panasus ? Math.round(d.panasus.skirtumasProc) : null, proc = pan === null ? '' : `${skaicius(Math.abs(pan))} %`, lb = lubos(b, s);
  if (pan !== null && pan <= -25) return n('Įtartinai pigu: pirma sužinokite, kodėl.', `Kaina ${proc} mažesnė už jūsų rastų panašių. Priežastis gali būti dokumentuose arba ten, kur apžiūra neparodo.`, [{ id: 'kaina', tekstas: 'Kodėl parduoda ir kiek laiko?', nuoroda: `${u}/klausimai` }, { id: 'ntr', tekstas: 'Kas parašyta registro išraše?', nuoroda: `${u}/klausimai` }]);

  // Kas nežinoma ar dar pridės, pasakome tame pačiame atsakyme.
  const renov = (b.renovImoka ?? 0) * (b.renovMetai ?? 0) * 12, bet: string[] = [], pried = s.tk.pirkimas.eilutes.filter((e) => e.id === 'parkavimas' || e.id === 'sandeliukas');
  if (b.bendrijosSkola) bet.push(`perimtumėte ${euraiTiksliai(b.bendrijosSkola)} skolą`);
  if (renov) bet.push(`už renovaciją liktų mokėti apie ${eurai(renov)}`);
  for (const x of signalai.filter((q) => q.svoris === 2 && !gauta(b, `s_${q.id}`)).slice(0, 1)) bet.push(`skelbimas įspėja: ${sakinys(x.tekstas).split(':')[0]}`);
  if (s.pg.vertinimasMazesnis) bet.push(`bankas būstą įvertino ${euraiTiksliai(b.vertinimas!)}, skirtumą mokėtumėte patys`);
  if (beK.length) bet.push(`į sumą neįeina: ${maz(beK[0].tekstas)}, kainos nežinome`);
  if (tiksl.length) bet.push(`dar neaišku: ${maz(tiksl[0].radinys)}`);
  if (pried.length) bet.push(`${ir(pried.map((e) => maz(e.pav)))} kainuos dar ${intervalas({ nuo: pried.reduce((a, e) => a + e.nuo, 0), iki: pried.reduce((a, e) => a + e.iki, 0) })}`);
  if (f.suPaskola ? !s.testas : f.turiu === null) bet.push(f.suPaskola ? 'ar bankas duotų paskolą, dar nepatikrinote' : 'ar užteks jūsų pinigų, dar nepatikrinote');
  else if (pin?.lygis === 'pilk') bet.push(maz(pin.trumpai));
  const B = bet.length ? ` Bet ${ir(bet.slice(0, 3))}.` : '';
  // Bendras remontas iš duomenų nėra radinys, bet nutylėti jo negalima.
  const bendras = s.tk.remontas.eilutes.filter((e) => !d.argumentai.some((a) => a.verte && a.eilute?.id === e.id)).reduce((a, e) => ({ nuo: a.nuo + e.nuo, iki: a.iki + e.iki }), { nuo: 0, iki: 0 }), reikia = bendras.nuo > K * 0.05;

  // 6. Atsakymas. Siūlymą pagrindžia tik radiniai, kurie sumą tikrai pakeičia.
  if (d.pasiulymas && d.suma.iki >= K * 0.005) {
    const sum = d.argumentai.filter((a) => a.verte), ka = sum.slice(0, 2).map((a) => maz(a.tekstas)), nes = `rasti trūkumai kainuotų ${ikiArba(d.suma)}: ${ir(ka)}${sum.length > 2 ? ` ir dar ${sum.length - 2}` : ''}`;
    const dar = reikia ? ` ${darbas} be jų dar ${intervalas(bendras)}.` : '';
    if (lb) {
      const v = { nuo: Math.max(0, Math.min(d.pasiulymas.nuo, lb.suma - d.suma.iki)), iki: Math.max(0, Math.min(d.pasiulymas.iki, lb.suma - d.suma.nuo)) };
      return { tipas: 'siulyti', tekstas: `Už šią kainą ${lb.suma < K * 0.85 ? 'per brangu' : 'brangoka'}: siūlykite ne daugiau kaip ${eurai(v.iki)}.`, kodel: `${lb.kodel === 'bankas' ? `Bankas būstą įvertino ${euraiTiksliai(b.vertinimas!)}` : `Panašūs tokio ploto pagal jūsų skelbimus prašo apie ${eurai(lb.suma)}`}, o ${nes}.${dar}${B}`, suzinoti: [] };
    }
    return { tipas: 'siulyti', tekstas: `${bet.length || reikia || pan === null || pan <= -3 ? 'Galite siūlyti' : 'Galite drąsiai siūlyti'} ${intervalas(d.pasiulymas)}.`, kodel: `Nes apžiūroje ${nes}.${pan === null ? '' : pan <= -3 ? ` Kaina ir taip ${proc} mažesnė už jūsų rastų panašių.` : ' Kaina be to panaši į jūsų rastų skelbimų.'}${dar}${B}`, suzinoti: [] };
  }
  if (pan !== null) {
    const m2 = `Čia ${skaicius(K / b.plotas!)} €/m², o jūsų rastų panašių vidurys ${skaicius(d.panasus!.vidurkis)} €/m²`, rem = reikia ? ` Šiam dar reikės: ${maz(darbas)} ${intervalas(bendras)}.` : '';
    const t = (tekstas: string, kodel: string): Nuosprendis => ({ tipas: 'kaina', tekstas, kodel: `${m2}.${rem} ${kodel}${B}`, suzinoti: [] });
    if (pan >= 3) return t(`Už šią kainą ${pan >= 15 ? 'per brangu' : 'brangoka'}: ${proc} daugiau nei panašūs.`, `Tokio ploto panašūs prašo apie ${eurai(d.panasus!.vidurkis * b.plotas!)}.`);
    if (reikia) return t(`Kaina kaip kitų, bet dar reikia ${naujas ? 'įrengimo' : 'remonto'}.`, naujas ? 'Paklauskite, ar panašūs parduodami jau įrengti.' : 'Jei panašūs jau suremontuoti, tai pagrindas nuolaidai.');
    if (pan <= -3) return t(`Kaina ${proc} mažesnė už panašių. Paklauskite, kodėl.`, 'Rimtų trūkumų nematėte, bet paslėptų dalykų apžiūra neparodo.');
    return t('Kaina panaši į kitų. Pagrindo didelei nuolaidai nematau.', 'Trūkumų su reikšminga kaina neradote.');
  }
  return n('Dar negaliu pasakyti, ar kaina gera.', reikia ? `${darbas} dar kainuotų ${intervalas(bendras)}, bet nežinau, kiek prašo už panašius būstus.` : 'Trūkumų su reikšminga kaina neradote, bet nežinau, kiek prašo už panašius būstus.', [{ id: 'panasus', tekstas: b.panasus.length ? `Dar ${3 - b.panasus.length} panašių skelbimų kainos.` : 'Trijų panašių skelbimų kainos.', nuoroda: `${u}/derybos` }, ...kl]);
}
/** Pavojingos vietos, apie kurias dar nežinome nieko: nei „gerai“, nei „blogai“. */
const nematytaPavojinga = (b: Bustas) => punktaiBustui(b).filter((p) => p.svoris === 3 && p.butina && !['gerai', 'blogai', 'nera'].includes(b.apziura[p.id]?.atsakymas ?? ''));
const vieta = (b: Bustas, p: ReturnType<typeof nematytaPavojinga>[number]) => maz(daiktas(p, b.tipas === 'namas').split(':')[0]);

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
  if (s.tk.rizika) r.push({ id: 'namas', tekstas: 'bendrų stovų, laiptinės, stogo ir sienų niekas netvarkys', kiek: `renovacijos įmoka ${intervalas(s.tk.rizika, '€/mėn.')}` });
  // Pavojingiausių vietų be kainos: kol nepamatytos, mažesnė suma laiko jas sveikomis.
  const pav = nematytaPavojinga(b), kon = pav.filter((p) => !dokumentinis(p)), dok = pav.filter(dokumentinis);
  if (senas && kon.length) r.push({ id: 'konstrukcijos', tekstas: `sveika: ${kon.slice(0, 3).map((p) => vieta(b, p)).join(', ')}`, kiek: 'kainos nežinome' });
  if (dok.length) r.push({ id: 'dokumentai', tekstas: `dokumentuose tvarkinga: ${dok.slice(0, 3).map((p) => vieta(b, p)).join(', ')}`, kiek: 'kainos nežinome, bankas gali neduoti paskolos' });
  if (b.renovuotas === 'taip' && b.renovImoka === null) r.push({ id: 'renov', tekstas: 'už renovaciją viskas jau sumokėta', kiek: 'įmokas mokėsite jūs, sumos nežinome' });
  const sil = s.tk.laikotarpis[10].eilutes.eilutes.find((e) => e.id === 'sildymas');
  if (!b.sildymasMetams && !b.kwhM2 && sil && sil.iki - sil.nuo > 3000) r.push({ id: 'sildymas', tekstas: 'šildysite pigiai kaip geriausiame tokiame name', kiek: `${iki(sil.iki - sil.nuo)} daugiau per 10 metų` });
  if (b.tipas === 'butas' && b.bendrijosSkola === null && senas) r.push({ id: 'skola', tekstas: 'butas neturi skolų bendrijai', kiek: 'sumos nežinome' });
  const be = priedaiBeKainos(b, ik).map((p) => p.toLowerCase()), nez = naujasButas(b, siemet) ? PRIEDAI.filter(([id]) => id !== 'virtuve' && !b.priedai[id]).map(([, p]) => p.toLowerCase()) : [];
  if (be.length) r.push({ id: 'priedai_be', tekstas: `${ir(be)} jums nieko nekainuotų`, kiek: 'kainos neturime, į sumą neįtraukta. Įrašykite ją duomenyse' });
  else if (nez.length) r.push({ id: 'priedai_be', tekstas: `į kainą jau įeina ${ir(nez)} arba jums to nereikia`, kiek: miestas(b.vieta) === 'Vilnius' && !b.priedai.parkavimas ? `vien parkavimas ${intervalas(ik.parkavimas_vilnius)}, į sumą neįtraukta` : 'į sumą neįtraukta' });
  const SVARBA = ['bukle', 'priedai_be', 'elementai', 'dokumentai', 'renov', 'konstrukcijos', 'namas', 'sildymas', 'skola'];
  return r.sort((x, y) => SVARBA.indexOf(x.id) - SVARBA.indexOf(y.id)).slice(0, 5);
}

/** „Iš 14 įkainių 6 oficialūs, 5 rinkos kainos, 3 mūsų prielaidos.“ Tik tie, iš kurių suskaičiuotas šis rezultatas. */
export const naudotiIkainiai = (s: Suvestine) => [s.tk.pirkimas, s.tk.remontas, ...(s.tk.sklypas ? [s.tk.sklypas] : [])].flatMap((g) => g.eilutes.flatMap((e) => e.ikainiai));
export function saltiniuSakinys(visi: string[], ik: Ikainiai): { tekstas: string; data: string } {
  const ids = [...new Set(visi)].filter((i) => ik[i]);
  const k = (t: string) => ids.filter((i) => ik[i].tipas === t).length, o = k('faktas'), a = k('apklausa'), p = k('prielaida'), sv = k('savas');
  const d = [o && `${o} ${linksnis(o, 'oficialus', 'oficialūs', 'oficialių')}`, a && `${a} ${linksnis(a, 'rinkos kaina', 'rinkos kainos', 'rinkos kainų')}`, p && `${p} mūsų ${linksnis(p, 'prielaida', 'prielaidos', 'prielaidų')}`, sv && `${sv} jūsų ${linksnis(sv, 'įrašytas', 'įrašyti', 'įrašytų')}`].filter(Boolean);
  return { tekstas: `Suskaičiuota iš ${ids.length} ${linksnis(ids.length, 'įkainio', 'įkainių', 'įkainių')}: ${d.join(', ')}.`, data: ids.map((i) => ik[i].patikrinta).sort()[0] ?? '' };
}
