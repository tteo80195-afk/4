import type { Bustas, Finansai } from '../tipai';
import { dokumentinis } from '../apziura/punktai';
import { nebaigta } from '../apziura/rizika';
import type { Argumentas } from './derybos';
import { apvalinti, euraiTiksliai, ikiArba, skaicius } from './formatas';
import type { Nuosprendis } from './nuosprendis';
import type { Suvestine } from './viskas';

export type Poveikis = 'stipru' | 'silpna' | 'rizika';
export interface Atsakymas { id: string; tekstas: string; poveikis: Poveikis; /** Kodėl veikia arba ne */ kodel: string; /** Ką į tai pasakytų pardavėjas */ reakcija: string }
export interface Scena { id: string; pav: string; /** Pardavėjo žodžiai */ sako: string; atsakymai: Atsakymas[]; /** Ko trūksta, kad atsakymas būtų stipresnis */ patarimas?: { tekstas: string; mygtukas: string; nuoroda: string } }

const mazas = (t: string) => t.charAt(0).toLowerCase() + t.slice(1), sujungti = (x: string[]) => (x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} ir ${x.at(-1)}`);
const radinys = (a: Argumentas) => mazas(a.punktai[0]?.radinys ?? a.tekstas);

/**
 * Šešios pardavėjo frazės ir po tris atsakymus. Visos sumos ateina tik iš šio būsto: jo kainos, radinių, sąmatų ir žmogaus surastų skelbimų.
 * Jei sumos neturime, atsakymas remiasi klausimu arba dokumentu, o ne skaičiumi.
 */
export function repeticija(b: Bustas, f: Finansai, s: Suvestine & { kol?: Nuosprendis | null }): Scena[] {
  const d = s.siulyti, K = euraiTiksliai(b.kaina!), u = `#/b/${b.id}`, namas = b.tipas === 'namas';
  const suSuma = d.argumentai.filter((a) => a.verte), stop = d.argumentai.filter((a) => !a.verte && a.punktai.some((p) => p.svoris === 3)), neaisku = d.argumentai.filter((a) => a.tikslinti?.length);
  const kaina = (a: Argumentas) => `${radinys(a)} (${ikiArba(a.verte!)})`, didz = suSuma[0], sarasas = sujungti(suSuma.slice(0, 3).map(kaina)), rusis = stop.filter((a) => !a.punktai.every(dokumentinis)), stopas = sujungti((rusis.length ? rusis : stop).slice(0, 2).map(radinys));
  // Teisiniam radiniui (kelias, dokumentai) reikia popieriaus, o ne meistro.
  const popierius = stop.length > 0 && !rusis.length;
  const siulau = !stop.length && d.pasiulymas ? euraiTiksliai(apvalinti(d.pasiulymas.nuo)) : '', visa = ikiArba(d.suma);
  /** Ko dar nežinome, kai sumos nėra. */
  const klausimas = neaisku[0]?.tikslinti![0].klausti ?? 'Ar galite parodyti registro išrašą ir paskutines šildymo sąskaitas?';
  const pat = stop.length ? { tekstas: popierius ? 'Pirma reikia dokumentų. Sužinoję, kiek kainuos sutvarkyti, įrašykite sumą: atsakymai pasikeis.' : 'Pirma reikia specialisto išvados. Gavę sąmatą, įrašykite ją ir pažymėkite, kad saugu: atsakymai pasikeis.', mygtukas: 'Apžiūra', nuoroda: `${u}/apziura` }
    : s.kol && !d.perDaug ? { tekstas: `${s.kol.tekstas} ${s.kol.kodel}`, mygtukas: 'Kiek siūlyti', nuoroda: `${u}/derybos` }
    : neaisku.length ? { tekstas: `Neaišku, ar smulkmena, ar viską keisti: ${sujungti(neaisku.slice(0, 2).map(radinys))}. ${suSuma.length ? 'Atsakius suma bus tikslesnė.' : 'Atsakius čia atsiras suma.'}`, mygtukas: 'Patikslinti', nuoroda: `${u}/derybos` }
    : !suSuma.length ? { tekstas: s.riz.uztenka ? 'Apžiūroje sumos vertų trūkumų neradote, todėl atsakymai remiasi klausimais.' : s.riz.patikrinta ? `${nebaigta(s.riz)} Baigus čia bus jūsų radiniai ir sumos.` : 'Apžiūros dar nedarėte. Po jos čia bus jūsų radiniai ir sumos.', mygtukas: 'Apžiūra', nuoroda: `${u}/apziura` } : undefined;
  const A = (id: string, poveikis: Poveikis, tekstas: string, kodel: string, reakcija: string): Atsakymas => ({ id, poveikis, tekstas, kodel, reakcija });
  const sutinka = (id: string, tekstas: string) => A(id, 'rizika', tekstas, suSuma.length ? `Taip dovanojate ${visa}: tiek kainuotų jūsų rasti darbai. Grįžti prie jų jau nebeišeis.` : 'Sutikus su visa kaina, derėtis nebėra dėl ko, o dalies dalykų dar nežinote.', 'Puiku, tada sutarta.');

  const r: Scena[] = [];
  r.push({ id: 'pirkejas', pav: 'Kitas pirkėjas', sako: 'Turiu kitą pirkėją, jis rytoj atvažiuoja su pinigais.', patarimas: pat, atsakymai: [
    siulau ? A('galioja', 'stipru', `Suprantu. Mano pasiūlymas ${siulau} galioja. Kitas pirkėjas ras tą patį: ${sarasas}. Jei su juo nepavyks, paskambinkite.`, 'Ar tas pirkėjas yra, nepatikrinsite, o radiniai niekur nedings. Jūs nesivaržote ir paliekate duris atviras.', 'Na, gerai, jūsų pasiūlymą užsirašau.')
      : stop.length ? A('galioja', 'stipru', popierius ? `Suprantu. Bet kol nesutvarkyta štai kas: ${stopas}, nei aš, nei jis nežinome, ką perkame. Kada parodysite dokumentus?` : `Suprantu. Bet kol specialistas neapžiūrėjo, kas čia per bėda (${stopas}), nei aš, nei jis nežinome, kiek tai kainuos. Kada galima atvykti su specialistu?`, 'Toks radinys galioja visiems pirkėjams. Prašote ne nuolaidos, o atsakymo, todėl atsisakyti sunku.', popierius ? 'Gerai, paieškosiu dokumentų.' : 'Gerai, tegul specialistas atvažiuoja.')
      : didz ? A('galioja', 'stipru', `Suprantu. Kitas pirkėjas ras tą patį: ${sarasas}. Pirma noriu suprasti, kaip į tai atsižvelgėte nustatydami kainą. Jei su juo nepavyks, paskambinkite.`, s.kol && !d.perDaug ? 'Savo sumos dar nesakote, nes ne viskas aišku. Tegul pirmas paaiškina pardavėjas.' : 'Darbai kainuotų beveik tiek, kiek prašoma, arba daugiau, todėl savo sumos nesakote. Tegul pirmas paaiškina pardavėjas.', 'Na, kaina paskaičiuota su būkle…')
      : A('galioja', 'stipru', `Suprantu. Aš sprendžiu, kai gaunu atsakymus. ${klausimas} Jei su juo nepavyks, paskambinkite.`, 'Nepasiduodate skubai ir parodote, ko trūksta sprendimui. Rimtas pardavėjas atsakymą turi.', 'Gerai, dokumentus atsiųsiu.'),
    sutinka('visa', `Gerai, tada moku visus ${K}.`),
    A('netikiu', 'silpna', 'Netikiu, jokio kito pirkėjo nėra. Visi pardavėjai taip sako, kad tik greičiau sutikčiau.', 'Įrodyti negalite, o pardavėjas įsižeis. Pokalbis pakryps nuo būsto į jus.', 'Tai skambinkite, kai apsispręsite.'),
  ] });

  r.push({ id: 'galutine', pav: 'Kaina galutinė', sako: 'Kaina galutinė, nenusileisiu nė euro.', patarimas: pat, atsakymai: [
    A('prasau', 'silpna', 'O gal vis tiek bent kiek nuleistumėte? Mums labai patiko, bet šiek tiek trūksta iki mūsų ribos.', 'Parodėte, kad labai norite, ir prašote be priežasties. Lengviausia atsakyti „ne“.', 'Sakiau gi: ne.'),
    didz && !stop.length ? A('pasirinkti', 'stipru', `Suprantu. Tada pasirinkite: arba iki sandorio sutvarkote, ką radau: ${kaina(didz)}, arba ta suma mažiname kainą.`, 'Duodate du kelius, ir abu jums tinka. Suma yra iš jūsų radinio, todėl kalbate apie darbą, o ne apie nuolaidą.', 'Tvarkyti neturiu kada. Kiek siūlote?')
      : stop.length ? A('pasirinkti', 'stipru', popierius ? `Kainos dabar mažinti neprašau. Pirma sutvarkykite dokumentus: ${stopas}. Tada ir kalbėsime.` : `Kainos dabar mažinti neprašau. Prašau leisti specialistui pažiūrėti: ${stopas}. Tada ir kalbėsime.`, 'Nesiderate dėl to, ko dar niekas neįvertino. Išvada raštu bus stipresnė už bet kokį prašymą.', popierius ? 'Pasiteirausiu, ką galima padaryti.' : 'Na, pažiūrėti galima.')
      : A('pasirinkti', 'stipru', 'Suprantu. Ar tada į kainą įeina baldai ir technika, ir ar visus dokumentus sutvarkysite savo lėšomis?', 'Kol sumos neturite, derėkitės dėl sąlygų: jos irgi kainuoja pinigus.', 'Dėl baldų galime susitarti.'),
    A('iseinu', 'rizika', siulau ? `Arba ${siulau}, arba aš išeinu.` : 'Arba nuleidžiate, arba aš išeinu.', 'Grasinimas be paaiškinimo uždaro duris. Jei neišeisite, kitu žodžiu nebetikės.', 'Kaip norite, viso gero.'),
  ] });

  const st = d.argumentai.find((a) => a.punktai.some((p) => p.elementas === 'stogas')), stR = st && sujungti(st.punktai.map((p) => mazas(p.radinys)));
  // Naujame bute stogo niekas netaisė: ta pati frazė skamba kitaip.
  const naujas = !namas && !st && !!b.metai && b.metai >= new Date().getFullYear() - 5;
  r.push({ id: 'stogas', pav: naujas ? 'Viskas nauja' : 'Ką tik taisėm', sako: naujas ? 'Namas naujas, čia nėra ko tikrinti.' : 'Stogą ką tik taisėm, čia viskas kaip nauja.', patarimas: pat, atsakymai: [
    st ? A('saskaita', 'stipru', `Per apžiūrą pažymėjau: ${stR}.${st.verte ? ` Sutvarkyti kainuotų ${ikiArba(st.verte)}.` : ''} Parodykite sąskaitą ir garantiją: jei darbas tikrai padarytas, šį punktą išbrauksiu.`, 'Prašote įrodymo ir sąžiningai pasakote, kas bus jį gavus. „Taisėm“ gali reikšti ir vieną lopą.', 'Sąskaitos reikia paieškoti.')
      : namas ? A('saskaita', 'stipru', `Puiku. Kas ir kada taisė, ar turite sąskaitą su garantija? Įrašykime tai į sutartį.${didz ? ` O štai čia dar liko: ${kaina(didz)}.` : ''}`, 'Pagyrimas nieko nekainuoja, o sąskaita parodo, ar keista danga, ar tik lopas.', 'Sąskaitą turiu, atsiųsiu.')
      : naujas ? A('saskaita', 'stipru', `Puiku. Tada parodykite statybos užbaigimo dokumentus ir garantijos sąlygas. Kas taisys, jei rasiu defektą: jūs ar statytojas?${didz ? ` O štai čia jau reikia tvarkyti: ${kaina(didz)}.` : ''}`, 'Nauja nereiškia be defektų. Atsakymas parodo, kas už juos atsako po sandorio.', 'Statytojas atsako, sutartį surasiu.')
      : A('saskaita', 'stipru', `Puiku. Ar tai bendrijos darbai? Atsiųskite protokolą: noriu matyti, ar už juos dar mokama.${didz ? ` O bute dar liko: ${kaina(didz)}.` : ''}`, 'Daugiabučio stogas yra bendras. Jei už darbus dar mokama, įmokos po pirkimo tektų jums.', 'Protokolą turi bendrija, paprašysiu.'),
    A('tikiu', 'silpna', naujas ? 'Gerai, tada apžiūros nereikia.' : st?.verte ? 'Gerai, tada stogo neskaičiuosiu.' : 'Gerai, tada dėl stogo ramu.', st?.verte ? `Be jokio popieriaus atsisakote argumento, kuris vertas ${ikiArba(st.verte)}.` : 'Patikėjote žodžiu. Po sandorio įrodyti, kas buvo pažadėta, bus sunku.', 'Va, matote, viskas tvarkoj.'),
    A('prastai', 'rizika', naujas ? 'Visi žino, kad dabar stato prastai, čia tikrai brokas.' : 'Matosi, kad taisėt prastai, meistrai jums atliko brokuotą darbą.', 'Tai jūsų nuomonė prieš jo nuomonę. Be nuotraukos ar sąskaitos tik supykdysite.', naujas ? 'O ką konkrečiai radote?' : 'O jūs stogdengys?'),
  ] });

  const p = d.panasus, daug = b.panasus.length >= 3 && !!p, sav = b.plotas ? skaicius(b.kaina! / b.plotas) : '';
  r.push({ id: 'kaimynas', pav: 'Kaimynas gavo daugiau', sako: 'Kaimynas tokį pat pardavė brangiau, pigiau šiame rajone nerasite.', patarimas: daug ? pat : { tekstas: 'Įrašykite bent tris panašius skelbimus: tada čia bus jūsų skaičius.', mygtukas: 'Įrašyti', nuoroda: `${u}/derybos` }, atsakymai: [
    A('krenta', 'silpna', 'Visur rašo, kad kainos krenta, tai ir jūs turėtumėte nuleisti.', 'Bendra kalba apie rinką šiam būstui nieko neįrodo.', 'O aš skaičiau, kad kyla.'),
    sutinka('tiki', `Jei taip, tai ${K} man tinka.`),
    daug && p!.skirtumasProc >= 3 ? A('palyginu', 'stipru', `Pažiūrėjau panašius skelbimus: jų vidurys ${skaicius(p!.vidurkis)} €/m², o šis ${sav} €/m². Kuo jis geresnis?`, 'Kalbate jūsų pačių surastais skelbimais ir klausiate, o ne kaltinate. Paaiškinti skirtumą turi pardavėjas.', 'Na, čia vieta geresnė… Bet pasižiūrėsiu.')
      : A('palyginu', 'stipru', `Gali būti. O kokios būklės buvo jo ${namas ? 'namas' : 'butas'}? ${didz ? `Čia dar reikia sutvarkyti: ${kaina(didz)}.` : stop.length ? `Čia dar neaišku, kas per bėda: ${stopas}.` : 'Atsiųskite skelbimą, palyginsiu.'}`, daug ? 'Pagal jūsų surastus skelbimus kaina nėra aukšta, todėl dėl rajono nesiginčykite. Grįžkite prie šio būsto būklės.' : 'Kaimyno kainos patikrinti negalite, o šio būsto būklę matėte patys. Grąžinate pokalbį prie jos.', 'Na, jis buvo suremontuotas.'),
  ] });

  r.push({ id: 'sumazinta', pav: 'Jau sumažinta', sako: 'Kaina jau sumažinta dėl remonto, viską įskaičiavau.', patarimas: pat, atsakymai: [
    A('daugiau', 'rizika', 'Vis tiek nuleiskite dar tiek pat.', 'Neklausėte, kas jau įskaičiuota, todėl prašote dukart už tą patį. Pasitikėjimas dingsta.', 'Tai jau įžūlu.'),
    stop.length ? A('uzka', 'stipru', `Ačiū. Ar mažindami žinojote apie tai: ${stopas}? Ar turite ${popierius ? 'dokumentą' : 'specialisto išvadą'}?`, `Jei ${popierius ? 'dokumento' : 'išvados'} nėra, įskaičiuoti to niekas negalėjo.`, popierius ? 'Dokumento neturiu.' : 'Išvados neturiu.')
      : suSuma.length ? A('uzka', 'stipru', `Ačiū, kad pasakėte. Už kuriuos darbus ir kiek? Mano sąraše: ${sarasas}. Sulyginkime punktą po punkto.`, 'Kas tikrai atimta, to antrą kartą neprašykite. Kas liko sąraše, tas ir yra jūsų argumentas.', 'Na, apie visus negalvojau…')
      : A('uzka', 'stipru', `Ačiū, kad pasakėte. Už kuriuos darbus ir kiek? ${neaisku.length ? klausimas : 'Noriu tai palyginti su tuo, ką matysiu apžiūroje.'}`, 'Sužinote, kokius trūkumus pats pardavėjas laiko vertais nuolaidos. Tai pravers apžiūroje.', 'Dėl vonios ir langų, daugiausia.'),
    A('brangu', 'silpna', 'Man vis tiek per brangu, tokių pinigų už tokį būstą nemokėsiu.', 'Pasakėte, ko norite, bet ne kodėl. Pardavėjui nėra į ką atsakyti.', 'Tada ieškokite pigesnio.'),
  ] });

  r.push({ id: 'avansas', pav: 'Avansas šiandien', sako: 'Duokite avansą šiandien, kitaip parduosiu kitam.', atsakymai: [
    A('rastu', 'stipru', `Avansą mokėsiu, kai pasirašysime preliminariąją sutartį ir pamatysiu šviežią registro išrašą.${f.suPaskola ? ' Joje turi būti parašyta, kad pinigus grąžinate, jei bankas neduos paskolos.' : ' Joje turi būti parašyta, kada pinigus grąžinate.'}${stop.length ? ` Ir tik po to, kai ${popierius ? 'bus sutvarkyta' : 'specialistas pažiūrės'}: ${stopas}.` : ''}`, 'Preliminarioji sutartis galioja tik raštu. Nesutardami, kada avansas grąžinamas, dėl jo galėtumėte ginčytis teisme.', 'Gerai, susitarkime dėl sutarties.'),
    A('rytoj', 'silpna', 'Gal rytoj, man dar reikia pagalvoti ir pasitarti namuose.', 'Nepasakėte, ko laukiate, todėl spaudimas tik stiprės.', 'Rytoj gali būti per vėlu.'),
    A('pervedu', 'rizika', 'Gerai, pervedu dabar, o sutartį pasirašysime vėliau.', 'Pinigai išėjo, o sąlygų nėra. Nežinote nei ar būstas neįkeistas, nei kada avansą atgautumėte.', 'Puiku, laukiu pavedimo.'),
  ] });
  return r;
}

/** Stiprūs atsakymai vienoje vietoje: pasiimti į tikrą pokalbį. */
export const kortele = (s: Scena[]) => s.map((x) => `„${x.sako}“\n– ${x.atsakymai.find((a) => a.poveikis === 'stipru')!.tekstas}`).join('\n\n');
