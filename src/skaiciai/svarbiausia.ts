import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { dokumentinis } from '../apziura/punktai';
import { euraiTiksliai, linksnis, skaicius } from './formatas';
import { siaurinimai, type Siaurinimas } from './siaurina';
import { isnarstyti } from './skelbimas';
import { arUzteks, type Suvestine } from './viskas';

export interface Svarbu { id: string; /** 3 – stabdo, 2 – trukdo pirkti, 1 – neaišku */ svoris: 1 | 2 | 3; tekstas: string; mygtukas: string; nuoroda?: string; siaurinti?: Siaurinimas }

/** Iki trijų dalykų, kuriuos verta išsiaiškinti pirmiausia. Patarimo pirkti ar nepirkti čia nėra ir negali būti. */
export function priesSprendziant(b: Bustas, f: Finansai, ik: Ikainiai, s: Suvestine, siemet = new Date().getFullYear()): Svarbu[] {
  const r: Svarbu[] = [], u = `#/b/${b.id}`;
  const rimti = s.riz.blogi.filter((p) => p.svoris === 3);
  rimti.slice(0, 2).forEach((p) => p.id === 'kelias_t' && !b.apziura.kelias_t?.atsakymas ? r.push({ id: 'kelias', svoris: 3, tekstas: 'Važiuojama per svetimą sklypą, o servituto nėra', mygtukas: 'Duomenys', nuoroda: `${u}/duomenys/namas` }) : r.push({ id: `r_${p.id}`, svoris: 3, tekstas: `${p.radinys}: ${b.apziura[p.id]?.samata ? (dokumentinis(p) ? 'sumą įrašėte, bet pirma sutvarkykite dokumentus' : 'sąmatą turite, bet tegul pažiūri specialistas') : dokumentinis(p) ? 'reikia dokumentų' : 'reikia specialisto'}`, mygtukas: 'Radinys', nuoroda: `${u}/vedlys/visi/${p.id}` }));
  if (b.tipas === 'namas' && b.kelias === 'privatus' && b.apziura.kelias_t?.atsakymas === 'gerai') r.push({ id: 'kelias', svoris: 3, tekstas: 'Duomenyse servituto nėra, o apžiūroje kelias geras: pasitikrinkite registro išraše', mygtukas: 'Duomenys', nuoroda: `${u}/duomenys/namas` });
  if (s.testas && !s.testas.telpa) r.push({ id: 'bankas', svoris: 2, tekstas: `Bankas tiek neduotų: įmokos būtų ${skaicius(s.testas.dalis)} % pajamų, o riba ${s.testas.riba} %`, mygtukas: 'Paskola', nuoroda: `${u}/paskola` });
  if (f.suPaskola && s.pg.pradinis < s.pg.minimalus) r.push({ id: 'inasas', svoris: 2, tekstas: `Įnašui trūksta ${euraiTiksliai(s.pg.minimalus - s.pg.pradinis)}`, mygtukas: 'Paskola', nuoroda: `${u}/paskola` });
  const pin = arUzteks(s, f.turiu);
  if (pin && pin.lygis !== 'gerai' && !r.some((x) => x.id === 'inasas')) r.push({ id: 'pinigai', svoris: pin.lygis === 'blogai' ? 2 : 1, tekstas: pin.trumpai, mygtukas: 'Paskola', nuoroda: `${u}/paskola` });
  if (b.tipas === 'namas' && b.uzbaigta === 'ne' && !rimti.some((p) => p.id === 'uzbaigimas_n')) r.push({ id: 'uzbaigta', svoris: 2, tekstas: 'Statyba registre neužbaigta: bankas gali prašyti didesnio įnašo', mygtukas: 'Duomenys', nuoroda: `${u}/duomenys/namas` });
  const sg = b.skelbimas ? isnarstyti(b.skelbimas, siemet).signalai.find((x) => x.svoris === 3 && !(x.id === 'neiregistruota' && b.uzbaigta === 'ne')) : undefined;
  if (sg) r.push({ id: `s_${sg.id}`, svoris: 2, tekstas: sg.tekstas.split('. ')[0].replace(/\.$/, ''), mygtukas: 'Klausimai', nuoroda: `${u}/klausimai` });
  s.ap.beKainos.filter((p) => p.svoris === 2 && b.apziura[p.id]?.apimtis !== 'smulku').slice(0, 1).forEach((p) => r.push({ id: `k_${p.id}`, svoris: 1, tekstas: `${p.radinys}: taisymo kainos neturime, reikia sąmatos`, mygtukas: 'Radinys', nuoroda: `${u}/vedlys/visi/${p.id}` }));
  const x = siaurinimai(b, f, ik, siemet)[0];
  // Bent viena vieta lieka klausimui, kuris labiausiai platina ruožą.
  const virsus = r.sort((p, q) => q.svoris - p.svoris).slice(0, x ? 2 : 3);
  if (x) virsus.push({ id: `n_${x.id}`, svoris: 1, tekstas: x.klausimas, mygtukas: 'Atsakyti', siaurinti: x });
  if (!s.riz.patikrinta) virsus.push({ id: 'apziura', svoris: 1, tekstas: 'Būsto dar neapžiūrėjote', mygtukas: 'Apžiūra', nuoroda: `${u}/apziura` });
  else if (s.riz.butinuPatikrinta < s.riz.butinu) { const n = s.riz.butinu - s.riz.butinuPatikrinta; virsus.push({ id: 'apziura', svoris: 1, tekstas: `Apžiūroje nematyta dar ${n} ${linksnis(n, 'svarbi vieta', 'svarbios vietos', 'svarbių vietų')}`, mygtukas: 'Apžiūra', nuoroda: `${u}/apziura` }); }
  if (!f.suPaskola && f.turiu === null) virsus.push({ id: 'pinigai', svoris: 1, tekstas: 'Ar užteks jūsų pinigų ir remontui?', mygtukas: 'Pinigai', nuoroda: `${u}/paskola` });
  if (f.suPaskola && !f.pajamos) virsus.push({ id: 'pajamos', svoris: 1, tekstas: 'Ar bankas duotų tokią paskolą?', mygtukas: 'Paskola', nuoroda: `${u}/paskola` });
  return virsus.slice(0, 3);
}
