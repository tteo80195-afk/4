import { leistina } from '../skaiciai/nuosprendis';
import { nuosprendis } from '../skaiciai/nuosprendis';
import type { Bustas, Eilute, Finansai, Grupe, Ikainiai, Ikainis } from '../tipai';
import { dokumentai, klausimai } from '../apziura/klausimai';
import { dokumentinis, numatytasTipas, punktaiBustui, TIPAI, VIETOS } from '../apziura/punktai';
import { gresia } from '../apziura/vardai';
import { teiginioSaltinis } from '../apziura/saltiniai';
import { nebaigta } from '../apziura/rizika';
import { beSumos } from '../skaiciai/derybos';
import { zodziai } from '../skaiciai/savininkas';
import { ikiArba, euraiTiksliai, eurai, apvalinti, intervalas, intervalasTiksliai, skaicius } from '../skaiciai/formatas';
import { IKAINIU_DATA } from '../skaiciai/ikainiai';
import { luzioSakinys, nuomosEilute, nuomosPalyginimas, skirtumoEilute } from '../skaiciai/nuoma';
import { siaurinimai } from '../skaiciai/siaurina';
import { neaiskumai } from '../skaiciai/palyginimas';
import { saviSandoriui, type Suvestine } from '../skaiciai/viskas';
import { reikiaSpecialisto, tikslintini } from '../ekranai/Derybos';
import { siaures } from '../ekranai/Siaurinti';
import { jautrumas } from '../skaiciai/jautrumas';
import { jautrumoSakinys } from '../ekranai/Jautrumas';
import { nuomosIsvada, MAKS } from '../ekranai/Nuoma';
import { BUKLE, KELIAS, KLASE, MATAVIMAI, NUOTEKOS, TAIP, VANDUO, pavad, SIENOS, SILDYMAS, trumpai, vardas } from '../ui/zodynas';

export type Kam = 'seimai' | 'meistrui';
export type Blokas =
  | { t: 'skyrius' | 'pastraipa' | 'svarbu' | 'maza'; tekstas: string }
  | { t: 'didelis'; pav: string; tekstas: string }
  | { t: 'sarasas'; is: string[]; langeliai?: boolean }
  | { t: 'poros'; is: [string, string][] }
  | { t: 'lentele'; antraste: string[]; eil: string[][]; suma?: string[] }
  | { t: 'radinys'; pav: string; zyma: string; /** Žyma raudona: rimto trūkumo negalima praleisti */ rimta?: boolean; tekstas: string; nuotraukos: string[]; samata?: string }
  | { t: 'saltinis'; pav: string; tekstas: string; nuorodos: string[] };
export interface Ataskaita { antraste: string; po: string; data: string; blokai: Blokas[]; /** Kas parengė: rašoma kiekvieno lapo apačioje */ parenge?: string }

const TIPO = { faktas: 'oficialus dydis', apklausa: 'rinkos kaina', prielaida: 'prielaida', savas: 'jūsų įrašyta' } as const;
const saltinis = (i: Ikainis): Blokas => ({ t: 'saltinis', pav: `${i.pavadinimas}: ${intervalasTiksliai(i, i.vienetas)}`, tekstas: `${TIPO[i.tipas]}, tikrinta ${i.patikrinta}`, nuorodos: i.saltiniai });

/** Vienas turinys ir peržiūrai ekrane, ir PDF: skaičiai negali išsiskirti. */
export function ataskaita(b: Bustas, f: Finansai, s: Suvestine, ik: Ikainiai, kam: Kam, suPajamomis: boolean): Ataskaita {
  const a: Blokas[] = [], panaudoti = new Set<string>();
  const sk = (t: string) => a.push({ t: 'skyrius', tekstas: t });
  const e = (x: Eilute) => { x.ikainiai.forEach((i) => panaudoti.add(i)); const n = apvalinti(x.nuo), k = apvalinti(x.iki); return [x.pav, skaicius(n), skaicius(k)]; };
  const lent = (g: Grupe, viso: string): Blokas => ({ t: 'lentele', antraste: ['Eurais', 'palankiai', 'blogai'], eil: g.eilutes.map(e), suma: [viso, skaicius(apvalinti(g.nuo)), skaicius(apvalinti(g.iki))] });
  const radiniai = () => {
    for (const p of s.riz.blogi) {
      const r = b.apziura[p.id] ?? {}; // servituto nebuvimas žinomas iš duomenų, o ne iš apžiūros
      a.push({ t: 'radinys', pav: p.radinys, zyma: kam === 'meistrui' ? VIETOS.find((v) => v.id === p.vieta)!.pav : p.svoris === 3 ? (dokumentinis(p) ? 'reikia dokumentų' : 'reikia specialisto') : p.svoris === 2 ? 'gali kainuoti' : 'žinoti', rimta: kam === 'seimai' && p.svoris === 3,
        tekstas: [r.apimtis === 'smulku' ? 'Darbo apimtis: smulku.' : r.apimtis === 'viskas' ? 'Darbo apimtis: keisti viską.' : '', r.pastaba ? `Pastaba: ${r.pastaba}` : '', kam === 'seimai' ? gresia(p) : ''].filter(Boolean).join('\n'), nuotraukos: r.nuotraukos ?? [], samata: r.samata && kam === 'seimai' ? euraiTiksliai(r.samata) : undefined });
    }
  };
  const bendra: [string, string][] = [
    ['Pastatas', `${TIPAI.find((x) => x.id === numatytasTipas(b))!.pav}${b.sienos === 'nezinoma' ? ' (spėjama)' : ''}`], ['Statybos metai', b.metai ? String(b.metai) : 'nežinomi'], ['Plotas', `${skaicius(b.plotas!, b.plotas! % 1 ? 1 : 0)} m²`],
    ['Sienos', pavad(SIENOS, b.sienos)], ['Šildymas', pavad(SILDYMAS, b.sildymas)], ['Būklė pagal duomenis', pavad(BUKLE, b.bukle)],
    ...(b.tipas === 'namas' ? [...(b.sklypas ? [['Sklypas', `${skaicius(b.sklypas, b.sklypas % 1 ? 1 : 0)} a`]] : []), ...(b.dalis ? [['Perkama dalis', b.dalis]] : []), ['Vanduo', pavad(VANDUO, b.vanduo)], ['Nuotekos', pavad(NUOTEKOS, b.nuoteku)], ['Sklypo matavimai', pavad(MATAVIMAI, b.matavimai)], ['Privažiavimas', pavad(KELIAS, b.kelias)], ['Registre baigta', pavad(TAIP, b.uzbaigta)]] as [string, string][] : []),
  ];
  if (kam === 'meistrui') {
    a.push({ t: 'poros', is: bendra });
    sk('Ką radome per apžiūrą');
    if (s.riz.blogi.length) { a.push({ t: 'pastraipa', tekstas: 'Prašome įvertinti kiekvieną darbą atskirai: medžiagos, darbas, per kiek laiko.' }); radiniai(); } else a.push({ t: 'pastraipa', tekstas: !s.riz.patikrinta ? 'Apžiūra dar neatlikta.' : s.riz.uztenka ? 'Trūkumų nepažymėta.' : `Trūkumų nepažymėta. ${nebaigta(s.riz)}` });
    if (s.riz.nematyti.length) { sk('Ko nepavyko pamatyti'); a.push({ t: 'pastraipa', tekstas: 'Jei galite, patikrinkite atvykę.' }, { t: 'sarasas', is: s.riz.nematyti.map((p) => p.klausimas), langeliai: true }); }
    sk('Meistro išvada');
    a.push({ t: 'lentele', antraste: ['Darbas', 'nuo, €', 'iki, €'], eil: [...s.riz.blogi.map((p) => [p.radinys, '', '']), ['', '', ''], ['', '', '']], suma: ['Iš viso', '', ''] }, { t: 'maza', tekstas: 'Pastabos, data, parašas:' });
  } else {
    const ns = nuosprendis(b, f, ik, s); a.push({ t: 'svarbu', tekstas: `${ns.tekstas} ${ns.kodel}${ns.suzinoti.length ? ` Sužinokite: ${ns.suzinoti.map((x) => x.tekstas.replace(/\.$/, '')).join('; ')}` : ''}` });
    a.push({ t: 'didelis', pav: 'Tikroji pirkimo kaina', tekstas: intervalas(s.tk.isKarto) }, { t: 'pastraipa', tekstas: `Skelbime ${euraiTiksliai(b.kaina!)}. Į tikrąją kainą įeina pirkimo išlaidos${s.tk.sklypas ? ', remontas, namo ir sklypo išlaidos' : ' ir remontas'}. Mažesnis skaičius: viskas, ko nežinome, tvarkinga. Didesnis: viską reikia keisti.` });
    a.push({ t: 'poros', is: [...bendra, ['Energinė klasė', pavad(KLASE, b.klase)]] });
    sk('Pirkimo išlaidos'); a.push(lent(s.tk.pirkimas, 'Iš viso'), { t: 'maza', tekstas: 'Visi skaičiai suapvalinti, todėl eilučių suma gali šiek tiek skirtis nuo „Iš viso“.' });
    sk('Remontas'); a.push(lent(s.tk.remontas, 'Iš viso'));
    if (s.tk.sklypas) { sk('Namas ir sklypas'); a.push(lent(s.tk.sklypas, 'Iš viso')); }
    if (s.ap.beKainos.length) a.push({ t: 'svarbu', tekstas: `Neįskaičiuota, nes kainos nežinome: ${s.ap.beKainos.map((p) => p.radinys.toLowerCase()).join('; ')}.` });
    sk('Gyvenimas jame');
    const l10 = s.tk.laikotarpis[10], l20 = s.tk.laikotarpis[20];
    const v = (x: { nuo: number; iki: number }) => intervalas(x, '').trim();
    const eil20 = l20.eilutes.eilutes;
    [...l10.eilutes.eilutes, ...eil20].forEach((x) => x.ikainiai.forEach((i) => panaudoti.add(i)));
    a.push({ t: 'lentele', antraste: ['Eurais', '10 metų', '20 metų'], eil: l10.eilutes.eilutes.map((x, i) => [x.pav.replace(/ per 10 metų/, ''), v(x), eil20[i] ? v(eil20[i]) : '']), suma: ['Viskas kartu su pirkimu', v(l10.viso), v(l20.viso)] });
    const g10 = s.tk.galimos[10].eilutes, g20 = s.tk.galimos[20];
    g20.eilutes.forEach((x) => x.ikainiai.forEach((i) => panaudoti.add(i)));
    a.push({ t: 'pastraipa', tekstas: 'Dar gali prisidėti, bet į sumas neįtraukta:' }, { t: 'lentele', antraste: ['Eurais', '10 metų', '20 metų'], eil: g20.eilutes.map((x) => { const y = g10.find((z) => z.id === x.id); return [x.pav.replace(/ per 20 metų/, ''), y ? v(y) : '0', v(x)]; }), suma: ['Iš viso', v(s.tk.galimos[10]), v(g20)] });
    if (s.tk.rizika) { e(s.tk.rizika); a.push({ t: 'pastraipa', tekstas: `Neįskaičiuota rizika: jei namą būtų nuspręsta renovuoti, įmoka būtų ${intervalas(s.tk.rizika, s.tk.rizika.vnt)}` }); }
    if (s.tk.kaupimas) { e(s.tk.kaupimas); a.push({ t: 'pastraipa', tekstas: `Neįskaičiuota rizika: kaupiamoji įmoka gali padidėti iki ${eurai(s.tk.kaupimas.iki)} per mėnesį, jei namas neturi ilgalaikio darbų plano ir jo būklė prasta.` }); }
    { const j = jautrumas(b, f, ik, s); e(j.brangiau); e(j.parduoti); sk('O jei pasisuks blogai?'); a.push({ t: 'pastraipa', tekstas: jautrumoSakinys(j) }); }
    if (f.suPaskola && s.pg.suma > 0) {
      sk('Paskola'); e(s.imoka); e(s.busto);
      const p: [string, string][] = [['Paskolos suma', euraiTiksliai(s.pg.suma)], ['Pradinis įnašas', euraiTiksliai(s.pg.pradinis)], ['Terminas', `${f.terminas} metų`], ['Įmoka per mėnesį', intervalas(s.imoka)], ['Šildymas ir mokesčiai per mėnesį', intervalas(s.busto)], ['Iš viso per mėnesį', intervalas({ nuo: s.imoka.nuo + s.busto.nuo, iki: s.imoka.iki + s.busto.iki })], ['Savų pinigų sandoriui, be remonto', intervalas(saviSandoriui(s))]];
      if (suPajamomis && f.pajamos) {
        p.push(['Pajamos per mėnesį', euraiTiksliai(f.pajamos)]);
        if (s.lieka) { e(s.lieka); p.push([s.lieka.pav, intervalas(s.lieka)]); }
        if (s.testas) { panaudoti.add('dsti'); panaudoti.add('dsti_norma'); p.push(['Banko testas', s.testas.telpa ? `telpa: ${skaicius(s.testas.dalis)} % pajamų, riba ${s.testas.riba} %` : `netelpa: ${skaicius(s.testas.dalis)} % pajamų, riba ${s.testas.riba} %`]); }
      }
      a.push({ t: 'poros', is: p });
    }
    sk('Apžiūra'); a.push({ t: 'pastraipa', tekstas: `${s.riz.pav}. ${s.riz.kodel} Iš viso pamatyta ${s.riz.patikrinta} iš ${s.riz.viso}.` }); radiniai();
    const zod = zodziai(b); if (zod.length) a.push({ t: 'pastraipa', tekstas: `Savininko žodžiais: ${zod.map((z) => z.tekstas.replace(/\.$/, '')).join(', ')}. Paprašykite darbų sąskaitų.` });
    const { siulyti: d, kol } = leistina(b, f, ik, s), stop = reikiaSpecialisto(d); sk('Kiek siūlyti');
    if (stop.length) a.push({ t: 'didelis', pav: 'Kiek siūlyti', tekstas: 'Kainos dar nesiūlykite' }, { t: 'svarbu', tekstas: `Pirma ${stop.every((x) => x.punktai.every(dokumentinis)) ? 'dokumentai' : 'specialistas'}, tada kaina: ${stop.map((x) => x.tekstas.toLowerCase()).join(', ')}. Kol tai neišspręsta, tikros sumos niekas nežino.` });
    d.argumentai.forEach((x) => x.verte && x.ikainiai.forEach((i) => panaudoti.add(i)));
    const be = beSumos(b, d);
    if (!stop.length) {
      if (d.pasiulymas) a.push({ t: 'didelis', pav: d.pasiulymas.pav.startsWith('Riba') ? d.pasiulymas.pav : 'Prašoma kaina be rastų trūkumų taisymo', tekstas: intervalas(d.pasiulymas) });
      else if (d.perDaug && kol?.tipas !== 'stop') a.push({ t: 'pastraipa', tekstas: `Sumos nesiūlome: rasti darbai kainuotų ${ikiArba(d.suma)}, beveik tiek, kiek prašoma, arba daugiau.` });
      else if (kol) a.push({ t: 'didelis', pav: 'Kiek siūlyti', tekstas: kol.tekstas.replace(/\.$/, '') }, { t: 'svarbu', tekstas: kol.kodel });
      else if (tikslintini(d).length) a.push({ t: 'pastraipa', tekstas: 'Kol kas be sumos: radinių apimtis dar neaiški.' });
      else a.push({ t: 'didelis', pav: 'Kiek siūlyti', tekstas: be.pav }, { t: 'pastraipa', tekstas: be.tekstas });
      if (!s.riz.uztenka && (d.pasiulymas || d.perDaug || tikslintini(d).length)) a.push({ t: 'pastraipa', tekstas: nebaigta(s.riz) });
    }
    if (tikslintini(d).length) a.push({ t: 'pastraipa', tekstas: `Dar patikslinti, ar smulkmena, ar keisti viską: ${tikslintini(d).map((p) => p.radinys.toLowerCase()).join(', ')}. Į sumą neįeina.` });
    if ((stop.length || (kol && (!d.perDaug || kol.tipas === 'stop'))) && d.suma.iki > 0) a.push({ t: 'pastraipa', tekstas: stop.length ? 'Kitų rastų trūkumų taisymas. Tai dar ne pasiūlymas: minėtų dalykų kainos šioje sumoje nėra.' : 'Rastų trūkumų taisymas. Tai dar ne pasiūlymas.' });
    if (d.suma.iki > 0) a.push({ t: 'lentele', antraste: ['Argumentas, eurais', 'palankiai', 'blogai'], eil: d.argumentai.filter((x) => x.verte).map((x) => [x.tekstas, skaicius(apvalinti(x.verte!.nuo)), skaicius(apvalinti(x.verte!.iki))]), suma: ['Iš viso', skaicius(apvalinti(d.suma.nuo)), skaicius(apvalinti(d.suma.iki))] });
    const np = nuomosPalyginimas(b, f, ik, s.tk, MAKS), n = Math.min(MAKS, Math.max(1, f.metai)), sr = skirtumoEilute(np, n);
    e(sr); e(nuomosEilute(b, ik));
    sk('Pirkti ar nuomotis'); a.push({ t: 'pastraipa', tekstas: `${luzioSakinys(np, n)} ${nuomosIsvada(np, n)} Pirkus turto būtų ${sr.nuo < 0 && sr.iki > 0 ? `nuo ${eurai(-sr.nuo)} mažiau iki ${eurai(sr.iki)} daugiau` : sr.nuo >= 0 ? `${intervalas(sr)} daugiau` : `${intervalas({ nuo: -sr.iki, iki: -sr.nuo })} mažiau`}. Panašaus būsto nuoma ${intervalas(nuomosEilute(b, ik))} per mėnesį.` });
    const sr3 = siaurinimai(b, f, ik).slice(0, 3); if (sr3.length) { sk('Ką sužinoti, kad suma būtų tikslesnė'); a.push({ t: 'lentele', antraste: ['Klausimas', '', 'tikslesnė suma'], eil: sr3.map((x) => [x.klausimas, '', siaures(x)]) }); }
    const nz = neaiskumai(b, s); if (nz.length) { sk('Dar neaišku'); a.push({ t: 'sarasas', is: nz }); }
    const kl = klausimai(b); sk('Klausimai pardavėjui');
    a.push({ t: 'sarasas', langeliai: true, is: kl.map((x) => x.tekstas + (b.klausimai[x.id]?.atsakymas ? ` Atsakė: ${b.klausimai[x.id].atsakymas}` : '')) });
    sk('Dokumentai'); a.push({ t: 'sarasas', langeliai: true, is: dokumentai(b).map((x) => `${x.pav}. ${x.kas}`) });
    sk('Iš kur apžiūros patarimai'); a.push({ t: 'maza', tekstas: 'Tai patarimai, ne ekspertizė. Šaltinį turi tik šie, visi kiti yra bendra statybų praktika.' });
    const sal = new Map<string, string[]>(); for (const p of punktaiBustui(b)) { const x = teiginioSaltinis(p); if (x) sal.set(`${x.pav}\n${x.url}`, [...(sal.get(`${x.pav}\n${x.url}`) ?? []), p.radinys]); }
    sal.forEach((r, k) => a.push({ t: 'maza', tekstas: `${r.join('; ')}: ${k}` }));
    if (!sal.size) a.push({ t: 'maza', tekstas: 'Šio pastato patarimams šaltinių neradome.' });
    sk('Iš kur skaičiai'); a.push({ t: 'maza', tekstas: `Įkainių lentelė ${IKAINIU_DATA}. „Prielaida“ reiškia, kad šaltinio neturime.` });
    [...panaudoti].filter((i) => ik[i]).forEach((i) => a.push(saltinis(ik[i])));
  }
  return { antraste: vardas(b), po: [kam === 'meistrui' ? 'Užduotis meistrui' : 'Būsto patikra', trumpai(b), b.pavadinimas && b.vieta].filter(Boolean).join(' · '), data: new Date().toLocaleDateString('sv'), blokai: a };
}
