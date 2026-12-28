import type { Bustas, Eilute, Finansai, Ikainiai, Intervalas } from '../tipai';
import { neDarbas, PUNKTAI } from '../apziura/punktai';
import { rizika } from '../apziura/rizika';
import { intervalas } from './formatas';
import { naujasButas } from './kaina';
import type { Suvestine } from './viskas';

/** Pirmos 90 dienų po sandorio. Terminai iš teisės aktų ir įmonių sąlygų; kur jų nėra, rašome „patarimas“. */
export interface Skaitiklis { id: string; pav: string; vnt: string }
export interface Uzduotis { id: string; diena: number; /** Tiksli diena, metai-mėnuo-diena */ data: string; pav: string; kaip: string; saltinis?: string; eilute?: Eilute; /** Kiek per metus */ metams?: boolean; nuoroda?: [string, string] }
export interface PoPlanas { sandoris: string; skaitikliai: Skaitiklis[]; etapai: { id: string; pav: string; uzduotys: Uzduotis[] }[] }

export const NUORODOS = {
  ignitis: 'https://ignitis.lt/naujienos/nusipirkote-busta-ka-padaryti-pirmiausia-ir-kokias-sutartis-persirasyti',
  elektra: 'https://ignitis.lt/sites/default/files/inline-files/elektros-energijos-pirkimo-pardavimo-ir-paslaugu-teikimo-sutarties-bendrosios-salygos.pdf',
  dujos: 'https://ignitis.lt/sites/lithuania/files/public/media/2026-03/gamtiniu-duju-pirkimo-pardavimo-ir-paslaugu-teikimo-sutarties-bendroji-dalis-nuo-2026-04-01.pdf',
  registras: 'https://www.infolex.lt/ta/822929:str2', deklaravimas: 'https://www.infolex.lt/ta/80368:str4', deklaruoti: 'https://www.infolex.lt/ta/80368:str9', civilinis: 'https://www.infolex.lt/ta/12755',
  kreditas: 'https://www.infolex.lt/ta/388794', vanduo: 'https://www.infolex.lt/ta/41326:str31', nuotekos: 'https://www.infolex.lt/ta/41326:str23', renovacija: 'https://www.infolex.lt/ta/38847:str6', kaupimas: 'https://www.infolex.lt/ta/18140:str4.82',
  nt: 'https://www.infolex.lt/ta/10082:str12', zeme: 'https://www.infolex.lt/ta/70527:str12', kaminas: 'https://www.tv3.lt/naujiena/naujienos/pareigunai-jau-eina-per-gyventoju-namus-stai-ka-tikrina-n1578558', darbai: 'https://www.infolex.lt/ta/77961',
  garantija: 'https://www.infolex.lt/ta/12755:str6.698', defektai: 'https://www.infolex.lt/ta/12755:str6.327', vystytojas: 'https://www.infolex.lt/ta/77961:str41', administratorius: 'https://www.infolex.lt/ta/18140:str4.84',
} as const;

const D = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); }, S = (d: Date) => d.toISOString().slice(0, 10);
export const plius = (s: string, n: number) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return S(d); };
export const dienuTarp = (nuo: string, iki: string) => Math.round((D(iki).getTime() - D(nuo).getTime()) / 864e5);
/** Ta pati kito mėnesio diena; jei jos nėra (sausio 31 d.), paskutinė mėnesio diena. */
export function pliusMenuo(s: string) { const [y, m, d] = s.split('-').map(Number), pask = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return S(new Date(Date.UTC(y, m, Math.min(d, pask)))); }
/** Velykų sekmadienis pagal Grigaliaus kalendorių. */
function velykos(y: number) { const a = y % 19, c = Math.floor(y / 100), h = (19 * a + c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - a) / 11)), l = i - (y + Math.floor(y / 4) + i + 2 - c + Math.floor(c / 4)) % 7, m = 3 + Math.floor((l + 40) / 44); return S(new Date(Date.UTC(y, m - 1, l + 28 - 31 * Math.floor(m / 4)))); }
const SVENTES = ['01-01', '02-16', '03-11', '05-01', '06-24', '07-06', '08-15', '11-01', '11-02', '12-24', '12-25', '12-26'];
/** Valstybinė šventė pagal Darbo kodekso 123 straipsnį. */
export const svente = (s: string) => { const v = velykos(+s.slice(0, 4)); return SVENTES.includes(s.slice(5)) || s === v || s === plius(v, 1); };
/** Darbo dienos be savaitgalių ir valstybinių švenčių. */
export function pliusDarbo(s: string, n: number) { let x = s; while (n > 0) { x = plius(x, 1); const w = D(x).getUTCDay(); if (w && w < 6 && !svente(x)) n--; } return x; }
/** Artimiausia tokia metų diena po datos, jei turtas jau buvo nupirktas prieš tai. */

export function poPlanas(b: Bustas, f: Finansai, ik: Ikainiai, sandoris: string): PoPlanas {
  const namas = b.tipas === 'namas', dujos = b.sildymas === 'dujos', centrinis = b.sildymas === 'centrinis', dr = ik[namas ? 'draudimas_namas' : 'draudimas_butas'];
  const miestoV = !namas || b.vanduo === 'miesto' || b.vanduo === 'nezinoma', u: Uzduotis[] = [];
  const U = (id: string, data: string, pav: string, kaip: string, kita: Partial<Uzduotis> = {}) => u.push({ id, data, diena: dienuTarp(sandoris, data), pav, kaip, ...kita });

  U('rodmenys', sandoris, 'Užrašyti skaitiklių rodmenis', 'Surašykite juos su pardavėju ir abu pasirašykite. Be tokio akto tiekėjas gali skaičiuoti nuo senų rodmenų.', { saltinis: NUORODOS.elektra });
  const naujas = naujasButas(b);
  if (naujas) U('defektai', sandoris, 'Surašyti defektus į perdavimo aktą', 'Prie kiekvieno įrašykite vietą, nuotrauką ir datą, iki kada statytojas sutvarkys. Akto su tuščia defektų vieta nepasirašykite, kol neapėjote viso buto.', { saltinis: NUORODOS.defektai, nuoroda: ['Apžiūros sąrašas', `#/b/${b.id}/apziura`] });
  if (naujas) U('garantija', plius(sandoris, 14), 'Gauti garantijos dokumentus', 'Garantija galioja 5 metus, paslėptoms dalims 10, tyčia paslėptiems defektams 20. Ji skaičiuojama nuo dienos, kai statybininkai darbus perdavė statytojui, todėl paprašykite tos datos raštu.', { saltinis: NUORODOS.garantija });
  if (naujas) U('uztikrinimas', plius(sandoris, 14), 'Gauti statytojo užtikrinimo dokumentą', 'Jis dengia per pirmus 3 metus rastų defektų taisymą, jei statytojas bankrutuotų. Tai ne garantijos trukmė.', { saltinis: NUORODOS.vystytojas });
  U('raktai', sandoris, 'Suskaičiuoti raktus, kodus ir pultelius', `Įrašykite juos į perdavimo aktą kartu su tuo, kas ${namas ? 'name' : 'bute'} lieka. Matomus trūkumus taip pat įrašykite.`);
  U('draudimas', sandoris, 'Apdrausti būstą', f.suPaskola ? 'Bankas gali reikalauti draudimo, bet draudiką renkatės jūs, jei apsauga ne prastesnė. Nuo kada jis turi galioti, žiūrėkite paskolos sutartyje.' : 'Jei pereina pardavėjo polisas, draudikui praneškite raštu iš karto. Kitu atveju sudarykite savo.', { saltinis: f.suPaskola ? NUORODOS.kreditas : NUORODOS.civilinis, metams: true,
    eilute: { id: 'po_draudimas', pav: 'Būsto draudimas per metus', vnt: '€', nuo: dr.nuo, iki: dr.iki, formule: 'viena suma per metus', zingsniai: [], ikainiai: [namas ? 'draudimas_namas' : 'draudimas_butas'] } });
  U('spynos', plius(sandoris, 1), 'Pakeisti spynos šerdį', 'Nežinote, kiek raktų liko pas kitus. Tai mūsų patarimas, ne reikalavimas.');
  if (dujos) U('dujos', plius(sandoris, 1), 'Sudaryti dujų sutartį', 'Sutartis turi būti prieš pradedant naudoti dujas. Pasiimkite abiejų pasirašytą rodmenų aktą.', { saltinis: NUORODOS.dujos });
  U('elektra', plius(sandoris, 5), 'Sudaryti elektros sutartį', 'Pagal „Ignitis“ sąlygas pardavėjas savo sutartį nutraukia per 5 dienas. Likę be tiekėjo mokėtumėte 15 % brangiau už biržos kainą.', { saltinis: NUORODOS.elektra });
  U('registras', pliusDarbo(sandoris, 5), 'Patikrinti registro išrašą', 'Prašymą pateikia notaras, sprendimas per 5 darbo dienas. Patikrinkite savininką, dalis ir ar neliko žymos, kad kaina nesumokėta.', { saltinis: NUORODOS.registras });
  if (miestoV) U('vanduo', plius(sandoris, 7), 'Persirašyti vandens sutartį', `Paprastai reikia nuosavybės dokumento ir rodmenų akto.${namas && b.vanduo === 'nezinoma' ? ' Jei vanduo iš gręžinio ar šulinio, šį darbą praleiskite.' : ''}`, { saltinis: NUORODOS.vanduo });
  if (centrinis) U('siluma', plius(sandoris, 7), 'Pranešti šilumos tiekėjui', 'Nusiųskite prašymą ir registro išrašą, kad sąskaitos ateitų jūsų vardu.');
  if (!namas && naujas) U('bendrija', plius(sandoris, 7), 'Sužinoti, kas prižiūri namą', 'Naujame name bendrijos dar gali nebūti: jei savininkai jos neįsteigia, savivaldybė skiria administratorių. Paklauskite, kas dabar siunčia sąskaitas ir ar kaupiami pinigai remontui.', { saltinis: NUORODOS.administratorius });
  else if (!namas) U('bendrija', plius(sandoris, 7), 'Prisistatyti bendrijai ar administratoriui', b.renovImoka || b.renovuotas === 'taip' || b.renovacijaPlanuojama === 'taip' ? 'Paklauskite, kiek liko mokėti už renovaciją. Skolas iki sandorio moka pardavėjas, būsimos įmokos jau jūsų.' : 'Paprašykite pažymos apie skolas ir sukauptas lėšas. Kaupiamosios lėšos pereina jums kartu su butu.', { saltinis: b.renovImoka || b.renovuotas === 'taip' || b.renovacijaPlanuojama === 'taip' ? NUORODOS.renovacija : NUORODOS.kaupimas });
  U('atliekos', plius(sandoris, 14), 'Pasitikrinti atliekų mokestį', 'Tvarka kiekvienoje savivaldybėje kita. Vilniuje pranešti nereikia: naujam savininkui skaičiuojama nuo kito mėnesio.', { saltinis: 'https://vasa.lt/duk/' });
  U('trukumai', plius(sandoris, 14), 'Apeiti būstą dar kartą', naujas ? 'Radę naują defektą, parašykite statytojui iš karto ir pridėkite nuotraukų: per ilgai laukę galite netekti teisės reikalauti.' : 'Radę paslėptą trūkumą, parašykite pardavėjui iš karto ir pridėkite nuotraukų. Reikalauti galima ne ilgiau kaip 2 metus nuo perdavimo.', { saltinis: naujas ? NUORODOS.defektai : NUORODOS.civilinis, nuoroda: ['Apžiūros sąrašas', `#/b/${b.id}/apziura`] });
  if (namas && b.nuoteku !== 'miesto') U('nuotekos', plius(sandoris, 14), 'Sudaryti nuotekų išvežimo ar priežiūros sutartį', 'Išvežimo sąskaitas saugokite 3 metus. Jei nuotekos valomos kieme ir išleidžiamos į žemę ar vandenį, kasmet reikia tyrimo.', { saltinis: NUORODOS.nuotekos });
  if (namas && (b.vanduo === 'grezinys' || b.vanduo === 'sulinys')) U('vandens_tyrimas', plius(sandoris, 21), 'Ištirti geriamą vandenį', 'Jei to nepadarėte prieš pirkdami, padarykite dabar. Tai mūsų patarimas, ne reikalavimas.', { eilute: { id: 'po_vanduo', pav: ik.vandens_tyrimas.pavadinimas, vnt: '€', nuo: ik.vandens_tyrimas.nuo, iki: ik.vandens_tyrimas.iki, formule: 'viena suma už tyrimą', zingsniai: [], ikainiai: ['vandens_tyrimas'] } });
  if (b.gyvens !== 'ne') U('deklaracija', pliusMenuo(sandoris), 'Deklaruoti gyvenamąją vietą', `Terminas yra vienas mėnuo.${namas && b.uzbaigta === 'ne' ? ' Namas registre nebaigtas, todėl pirma savivaldybėje pasiteiraukite, ar galima.' : ''} Nuo deklaravimo priklauso ir mažesnis nekilnojamojo turto mokestis.`, { saltinis: NUORODOS.deklaravimas });
  U('deklaruoti', pliusMenuo(sandoris), 'Patikrinti, kas čia dar deklaruotas', 'Savininkas šį sąrašą gauna nemokamai. Išsikėlusių žmonių duomenis galite prašyti panaikinti.', { saltinis: NUORODOS.deklaruoti });
  if (namas || b.sildymas === 'kietas') U('dumai', plius(sandoris, 1), 'Patikrinti dūmų jutiklius', 'Bent vienas privalomas kiekviename aukšte. Kur yra katilas ar krosnis, pridėkite ir smalkių jutiklį: tai patarimas.', { saltinis: NUORODOS.kaminas });
  if (b.sildymas === 'kietas') U('kaminas', plius(sandoris, 30), 'Išvalyti kaminą', 'Valoma prieš šildymo sezoną ir jo metu bent kas 3 mėnesius.', { saltinis: NUORODOS.kaminas, metams: true, eilute: { id: 'po_kaminas', pav: ik.kaminkretys.pavadinimas, vnt: '€', nuo: ik.kaminkretys.nuo, iki: ik.kaminkretys.iki, formule: 'viena suma', zingsniai: [], ikainiai: ['kaminkretys'] } });
  U('biudzetas', plius(sandoris, 90), 'Palyginti tikras sąskaitas su planu', 'Įrašykite tikrą šildymo sumą, kai ją žinosite. Tada mėnesio ruožas taps siauresnis.', { nuoroda: ['Įrašyti', `#/b/${b.id}/duomenys`] });
  const nt = `${+sandoris.slice(0, 4) + 1}-03-15`; // už metus, kuriais jau esate savininkas
  U('nt', nt, 'Nekilnojamojo turto mokestis', `Mokama iki kovo 15 d. už praėjusius metus, deklaraciją parengia VMI. ${b.gyvens === 'ne' ? 'Jei čia nedeklaruojate gyvenamosios vietos, lengvata pagrindiniam būstui netaikoma.' : 'Jei čia deklaruojate gyvenamąją vietą, bent 450 000 € vertės neapmokestinama.'}`, { saltinis: NUORODOS.nt });
  if (namas) U('zeme', `${+sandoris.slice(0, 4) + (sandoris.slice(5) > '06-30' ? 1 : 0)}-11-15`, 'Žemės mokestis', 'Moka tas, kam žemė priklausė birželio 30 d. Sumokėti reikia iki lapkričio 15 d.', { saltinis: NUORODOS.zeme });

  u.sort((x, y) => x.diena - y.diena);
  const sk: Skaitiklis[] = [{ id: 'elektra', pav: 'Elektra', vnt: 'kWh' }];
  if (!namas) sk.push({ id: 'saltas', pav: 'Šaltas vanduo', vnt: 'm³' }, { id: 'karstas', pav: 'Karštas vanduo', vnt: 'm³' }); else if (miestoV) sk.push({ id: 'saltas', pav: 'Vanduo', vnt: 'm³' });
  if (dujos || b.sildymas === 'nezinoma') sk.push({ id: 'dujos', pav: 'Dujos', vnt: 'm³' });
  if (centrinis) sk.push({ id: 'siluma', pav: 'Šiluma, jei yra skaitiklis', vnt: 'kWh' });
  const E: [string, string, number, number][] = [['diena', 'Perdavimo diena', 0, 0], ['savaite', 'Pirma savaitė', 1, 9], ['menuo', 'Pirmas mėnuo', 10, 31], ['devyniasdesimt', 'Iki 90 dienų', 32, 90], ['veliau', 'Vėliau, bet nepamirškite', 91, 9e9]];
  return { sandoris, skaitikliai: sk, etapai: E.map(([id, pav, nuo, iki]) => ({ id, pav, uzduotys: u.filter((x) => x.diena >= nuo && x.diena <= iki) })).filter((x) => x.uzduotys.length) };
}

/** Rasti defektai aktui: vieta, kas negerai, pastaba ir tuščia data statytojui. */
export function defektuAktas(b: Bustas): string {
  const x = rizika(b).blogi.filter((p) => !neDarbas(p));
  return ['Defektų sąrašas prie perdavimo–priėmimo akto', ...(b.vieta ? [`Butas: ${b.vieta}`] : []), '', ...(x.length ? x : [null, null, null]).flatMap((p, i) => [`${i + 1}. ${p ? `${p.radinys}${b.apziura[p.id]?.pastaba ? `: ${b.apziura[p.id].pastaba}` : ''}` : '________________'}`, '   Statytojas ištaisys iki: ____________']), '', 'Statytojas: ____________', 'Pirkėjas: ____________'].join('\n');
}

// ---------- Remonto eiliškumas ----------
const TVARKA: [string, string, string, string[]][] = [
  ['popieriai', 'Dokumentai', 'Be jų nežinote, ką galima statyti ir griauti.', ['matavimai', 'uzbaigimas', 'ribos', 'kelias_t', 'uzbaigimas_n', 'priestatai']],
  ['sauga', 'Saugumas', 'Gaisras, griūtis ir dujos laukti negali.', ['elektra', 'nuotekio_rele', 'kaminas', 'dujos_kvapas']],
  ['vanduo', 'Vanduo iš lauko', 'Kol į namą bėga vanduo, vidaus remontas bus sugadintas.', ['stogas', 'fasadas', 'rusys', 'uzliejimas', 'latakai', 'siules', 'balkonas']],
  ['langai', 'Langai', 'Keičiami prieš tinką ir dažymą, nes apgadina angokraščius.', ['langai']],
  ['vamzdziai', 'Vamzdžiai, vanduo ir nuotekos', 'Paslepiami sienose ir grindyse, todėl prieš plyteles.', ['vamzdynai', 'vanduo', 'nuotekos', 'vanduo_s']],
  ['siluma', 'Šildymas', 'Galingumą rinkitės, kai langai ir stogas jau sutvarkyti.', ['katilas']],
  ['bendras', 'Bendras remontas', 'Viduje tvarka tokia: laidai ir vamzdžiai, vonia, tada sienos ir grindys.', []],
  ['vonia', 'Vonios kambarys', 'Tik po vamzdžių ir elektros.', ['vonia']],
  ['apdaila', 'Apdaila', 'Paskutinė: viskas, kas dulka ir ardo sienas, jau padaryta.', []],
];
export interface Etapas extends Intervalas { id: string; pav: string; kodel: string; eilutes: Eilute[] }
export interface Eiliskumas extends Intervalas { etapai: Etapas[]; /** Pavojingi radiniai be kainos: pirma specialistas */ stop: string[]; /** Kiti radiniai be kainos */ beKainos: string[] }

/** Tos pačios eilutės ir sumos kaip „Tikrojoje kainoje“, tik surikiuotos pagal darbų tvarką. Patikrų prieš perkant čia nebėra: jos jau praeityje. */
export function eiliskumas(b: Bustas, s: Suvestine): Eiliskumas {
  const e = [...s.tk.remontas.eilutes, ...(s.tk.sklypas?.eilutes ?? [])].filter((x) => x.iki > 0 && x.id !== 'patikros');
  const kur = (x: Eilute) => {
    if (x.id === 'bukle' && ['kapitalinis', 'vidutinis', 'daline', 'nezinoma'].includes(b.bukle)) return 'bendras';
    const id = x.id.replace(/^(samata|darbas)_/, ''), p = PUNKTAI.find((q) => q.id === id);
    return (TVARKA.find(([, , , ids]) => ids.includes(id)) ?? (p?.svoris === 3 ? TVARKA[1] : p?.elementas ? TVARKA.find(([, , , ids]) => ids.includes(p.elementas!)) : undefined) ?? TVARKA.at(-1)!)[0];
  };
  const etapai = TVARKA.map(([id, pav, kodel]) => { const x = e.filter((y) => kur(y) === id); return { id, pav, kodel, eilutes: x, nuo: x.reduce((a, y) => a + y.nuo, 0), iki: x.reduce((a, y) => a + y.iki, 0) }; }).filter((x) => x.eilutes.length);
  const be = PUNKTAI.filter((p) => b.apziura[p.id]?.atsakymas === 'blogai' && s.ap.beKainos.some((q) => q.id === p.id));
  return { etapai, stop: be.filter((p) => p.svoris === 3).map((p) => p.radinys), beKainos: be.filter((p) => p.svoris < 3).map((p) => p.radinys), nuo: etapai.reduce((a, x) => a + x.nuo, 0), iki: etapai.reduce((a, x) => a + x.iki, 0) };
}

// ---------- Kalendorius ----------
const ics = (t: string) => t.replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\n/g, '\\n');
/** Eilutė kalendoriaus faile negali viršyti 75 baitų. */
const lauzyti = (t: string) => { const r: string[] = []; let e = '', n = 0; for (const c of t) { const d = new TextEncoder().encode(c).length; if (n + d > 73) { r.push(e); e = ' '; n = 1; } e += c; n += d; } return [...r, e].join('\r\n'); };
export function kalendorius(p: PoPlanas, atlikta: Record<string, boolean>, busto: string, bustoId: string, dabar = new Date()): string {
  const z = dabar.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const iv = p.etapai.flatMap((e) => e.uzduotys).filter((x) => !atlikta[x.id]).flatMap((x) => ['BEGIN:VEVENT', `UID:${bustoId}-${x.id}@ar-verta-pirkti`, `DTSTAMP:${z}`, `DTSTART;VALUE=DATE:${x.data.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${plius(x.data, 1).replace(/-/g, '')}`, `SUMMARY:${ics(`${x.pav} (${busto})`)}`, `DESCRIPTION:${ics(`${x.kaip}${x.eilute ? ` ${x.eilute.pav}: ${intervalas(x.eilute)}.` : ''}${x.saltinis ? `\n${x.saltinis}` : ''}`)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT']);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ar verta pirkti//LT', 'CALSCALE:GREGORIAN', ...iv, 'END:VCALENDAR'].map(lauzyti).join('\r\n') + '\r\n';
}
