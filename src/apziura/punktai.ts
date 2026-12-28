import { naujasButas } from '../skaiciai/kaina';
import { NAUJAM } from './naujam';
import type { ApziurosTipas, Bustas, Elementas } from '../tipai';

export type Vieta = 'kiemas' | 'laiptine' | 'koridorius' | 'virtuve' | 'vonia' | 'kambariai' | 'rusys' | 'katiline' | 'sklypas' | 'aplinka';
export type Piesinys = 'blokinis' | 'murinis' | 'karkasinis' | 'medinis' | 'naujas' | 'kambarys' | 'langas' | 'skydine' | 'vonia' | 'virtuve' | 'rusys' | 'palepe' | 'radiatorius' | 'laiptine' | 'katiline' | 'sklypas' | 'pamatas' | 'rusys_namo' | 'vanduo' | 'nuotekos' | 'kaminas' | 'ribos' | 'kelias' | 'registras';

/** Turinys yra bendra statybų praktika (projekto vadovo sąrašas ir mūsų papildymai). Tai patarimas, ne ekspertizė. */
export interface Punktas {
  id: string;
  vieta: Vieta;
  /** Tokios vietos būste gali nebūti: rodome „Čia to nėra“ */
  galiNebuti?: boolean;
  /** Patenka į trumpą ~12 min. apžiūrą */
  butina: boolean;
  /** Tuščia: tinka visiems tipams */
  tipai?: ApziurosTipas[];
  bustas?: Bustas['tipas'];
  /** „Gerai“ visada reiškia „taip“ */
  klausimas: string;
  kaip: string;
  /** Trumpas trūkumo pavadinimas sąrašams, žinutei ir PDF */
  radinys: string;
  /** Ką reiškia blogas atsakymas */
  blogai: string;
  /** Ko klausti pardavėjo, jei blogai arba nepavyko pamatyti */
  klausti: string;
  /** 3: sustoti ir kviesti specialistą; 2: kainuos, derėtis; 1: žinoti */
  svoris: 1 | 2 | 3;
  piesinys: Piesinys;
  zyma: string;
  /** Darbas, kurio kainą turime įkainiuose. Jei nėra, kainos neišgalvojame. */
  elementas?: Elementas;
  /** Jei čia „gerai“ arba tik smulkmena, viso elemento dabar keisti nereikia */
  irodo?: boolean;
  /** Darbas su sava kaina įkainiuose. Su elementu: smulkus, įeina į viso elemento keitimą. Be elemento: klausiame, kiek darbo. */
  darbas?: string;
  /** Kas kitaip, kai perkamas namas, o ne butas */
  namui?: Partial<Punktas>;
}

export const VIETOS: { id: Vieta; pav: string; patarimas: string }[] = [
  { id: 'kiemas', pav: 'Kiemas ir fasadas', patarimas: 'Apeikite namą aplink dieną, geriausia po lietaus.' },
  { id: 'laiptine', pav: 'Laiptinė', patarimas: 'Pirma užlipkite į viršutinį aukštą.' },
  { id: 'koridorius', pav: 'Koridorius ir skydelis', patarimas: 'Prie skydelio tik žiūrėkite, nieko nelieskite.' },
  { id: 'virtuve', pav: 'Virtuvė', patarimas: 'Atsukite karštą vandenį ir palikite bėgti minutę.' },
  { id: 'vonia', pav: 'Vonia', patarimas: 'Pasiruoškite popieriaus lapelį ir žibintuvėlį.' },
  { id: 'kambariai', pav: 'Kambariai', patarimas: 'Žiūrėkite į kampus, lubas ir už baldų.' },
  { id: 'rusys', pav: 'Rūsys ir palėpė', patarimas: 'Paprašykite įleisti. Ant stogo nelipkite.' },
  { id: 'katiline', pav: 'Katilinė', patarimas: 'Nufotografuokite įrenginių lenteles su metais.' },
  { id: 'sklypas', pav: 'Sklypas, vanduo ir nuotekos', patarimas: 'Pasiimkite sklypo planą ir registro išrašą.' },
  { id: 'aplinka', pav: 'Aplinka', patarimas: 'Užsukite dar kartą darbo dienos vakare.' },
];

export const TIPAI: { id: ApziurosTipas; pav: string; apie: string }[] = [
  { id: 'blokinis', pav: 'Blokinis', apie: '1960–1992 m. Silpnos vietos: siūlės tarp plokščių, balkonai, seni stovai, aliuminio laidai.' },
  { id: 'murinis', pav: 'Mūrinis', apie: 'Silpnos vietos: įstriži plyšiai, drėgmė iš pamatų, medinės perdangos.' },
  { id: 'karkasinis', pav: 'Karkasinis', apie: 'Silpnos vietos: drėgmė sienos viduje, sandarumas, apatinis tašas.' },
  { id: 'medinis', pav: 'Senas medinis', apie: 'Silpnos vietos: apatiniai rąstai, kinivarpos, grybas, kaminas.' },
  { id: 'naujas', pav: 'Nauja statyba', apie: 'Silpnos vietos: paslėptas brokas, neužbaigti dokumentai, vėdinimas.' },
];

/** Radiniai, kuriems reikia dokumentų, o ne statybų specialisto. */
export const dokumentinis = (p: Punktas) => ['kelias_t', 'uzbaigimas_n', 'ribos'].includes(p.id);
export const PUNKTAI: Punktas[] = [
  { id: 'plysiai', vieta: 'kiemas', butina: true, svoris: 3, piesinys: 'murinis', zyma: 'trukis', tipai: ['murinis', 'naujas'],
    klausimas: 'Ar sienos be įstrižų ir laiptuotų plyšių?', kaip: 'Pažiūrėkite iš toliau, ypač nuo langų kampų. Blogas ženklas: plyšys viename gale platesnis.',
    radinys: 'Įstrižas plyšys sienoje', blogai: 'Gali sėsti pamatai, o juos tvirtinti gali būti labai brangu.', klausti: 'Ar buvo atliktas konstrukcijų tyrimas, kada atsirado plyšys?' },
  { id: 'siules', vieta: 'kiemas', butina: true, svoris: 2, piesinys: 'blokinis', zyma: 'siule', tipai: ['blokinis'],
    klausimas: 'Ar siūlės tarp plokščių sandarios?', kaip: 'Pažiūrėkite į siūles ties šiuo butu: ar neištrupėjusi mastika, ar nėra tamsių dėmių.',
    namui: { klausti: 'Kada taisytos siūlės tarp plokščių?', kaip: 'Apeikite namą: ar neištrupėjusi mastika, ar nėra tamsių dėmių.' }, radinys: 'Nesandarios siūlės tarp plokščių', blogai: 'Pro nesandarias siūles gali patekti vanduo ir šaltis, kampuose gali atsirasti pelėsis.', klausti: 'Kada taisytos siūlės ties šiuo butu ir kas už tai mokėjo?' },
  { id: 'balkonas', galiNebuti: true, vieta: 'kiemas', butina: true, svoris: 3, piesinys: 'blokinis', zyma: 'balkonas', tipai: ['blokinis', 'murinis'], bustas: 'butas',
    klausimas: 'Ar balkono kraštai sveiki, nesimato armatūros?', kaip: 'Pažiūrėkite į balkoną iš apačios: ar netrupa betonas, ar nėra rūdžių.',
    radinys: 'Trupantis balkonas', blogai: 'Plokštė gali silpnėti ir tapti pavojinga.', klausti: 'Ar yra balkono būklės aktas ir stiklinimo leidimas?' },
  { id: 'cokolis', vieta: 'kiemas', butina: false, svoris: 2, piesinys: 'murinis', zyma: 'cokolis', tipai: ['murinis'],
    klausimas: 'Ar sienos apačia sausa, be baltų druskų?', kaip: 'Pažiūrėkite į apatinį metrą: ar neatšokęs tinkas, ar nėra baltų apnašų ir samanų.',
    radinys: 'Drėgna sienos apačia', blogai: 'Drėgmė gali kilti iš pamatų, jei bloga jų hidroizoliacija.', klausti: 'Ar daryta pamatų hidroizoliacija ir drenažas?' },
  { id: 'apatinis_tasas', vieta: 'kiemas', butina: true, svoris: 3, piesinys: 'karkasinis', zyma: 'apacia', tipai: ['karkasinis'],
    klausimas: 'Ar sienos apdaila nesiremia į žemę ar trinkeles?', kaip: 'Tarp apdailos ir žemės turi būti matomas tarpas ir pakeltas cokolis.',
    radinys: 'Apdaila remiasi į žemę', blogai: 'Apatinis tašas sienos viduje gali drėkti ir pūti, o iš išorės to gali nesimatyti.', klausti: 'Ar turite statybos nuotraukų, kuriose matosi sienos apačia ir sandarinimas?' },
  { id: 'fasado_tarpas', vieta: 'kiemas', butina: false, svoris: 2, piesinys: 'karkasinis', zyma: 'tarpas', tipai: ['karkasinis'],
    klausimas: 'Ar už fasado apdailos yra vėdinamas tarpas?', kaip: 'Ieškokite tinklelio ar plyšio apdailos apačioje ir po stogo kraštu.',
    radinys: 'Nėra vėdinamo tarpo fasade', blogai: 'Be tarpo siena gali neišdžiūti.', klausti: 'Ar galite parodyti sienos sluoksnius projekte?' },
  { id: 'vainikas', vieta: 'kiemas', butina: true, svoris: 3, piesinys: 'medinis', zyma: 'vainikas', tipai: ['medinis'],
    klausimas: 'Ar apatiniai rąstai kieti ir sausi?', kaip: 'Gavę savininko leidimą, atsuktuvu švelniai spustelėkite rąstą prie pamato. Žemė ir lapai neturi liesti medžio.',
    radinys: 'Minkštas arba drėgnas apatinis rąstas', blogai: 'Rąstai gali būti supuvę, tada juos gali tekti keisti.', klausti: 'Ar keisti apatiniai rąstai, kada ir kurioje pusėje?' },
  { id: 'kinivarpos', vieta: 'kiemas', butina: true, svoris: 3, piesinys: 'medinis', zyma: 'kampas', tipai: ['medinis'],
    klausimas: 'Ar nėra skylučių su šviežiais medžio miltais?', kaip: 'Žiūrėkite į rąstų galus kampuose, palanges, sijas. Švieži miltai būna šviesūs.',
    radinys: 'Skylutės ir medžio miltai medienoje', blogai: 'Jei vabzdžiai dar aktyvūs, mediena gali silpnėti.', klausti: 'Ar mediena buvo apdorota nuo kinivarpų, kada ir kuo?' },
  { id: 'pamatas', vieta: 'kiemas', butina: true, svoris: 3, piesinys: 'pamatas', zyma: 'trukis', bustas: 'namas',
    klausimas: 'Ar pamatas be plyšių, o namas stovi tiesiai?', kaip: 'Apeikite visą namą ir žiūrėkite į pamatą. Atsitraukę palyginkite stogo kraigą su horizontu.',
    radinys: 'Trūkęs pamatas arba pasviręs namas', blogai: 'Namas gali sėsti netolygiai, o tvirtinimas gali būti brangus.', klausti: 'Ar pamatai stiprinti, ar yra inžinieriaus išvada?' },
  { id: 'nuogrinda', vieta: 'kiemas', butina: false, svoris: 1, piesinys: 'pamatas', zyma: 'nuogrinda', bustas: 'namas',
    klausimas: 'Ar aplink namą yra juosta, kuri leidžia vandeniui nutekėti?', kaip: 'Trinkelės, betonas ar skalda prie sienos turi būti nuožulnūs nuo namo.',
    radinys: 'Žemė prie namo krypsta į sieną', blogai: 'Lietaus vanduo gali bėgti prie pamato ir į rūsį.', klausti: 'Ar prie pamatų kaupiasi vanduo, ar yra drenažas?' },
  { id: 'lietvamzdziai', vieta: 'kiemas', butina: false, svoris: 2, piesinys: 'medinis', zyma: 'lietvamzdis', tipai: ['medinis', 'karkasinis', 'murinis', 'naujas'], bustas: 'namas',
    klausimas: 'Ar latakai sveiki ir vanduo teka nuo namo?', kaip: 'Pažiūrėkite į latakų sandūras ir į žemę po lietvamzdžiu. Prie sienos neturi stovėti balos.',
    radinys: 'Netvarkingi latakai, vanduo teka prie namo', blogai: 'Vanduo gali plauti pamatus ir drėkinti sienas.', klausti: 'Kur nuvedamas lietaus vanduo, ar yra drenažas?' },
  { id: 'stogas_lauke', vieta: 'kiemas', butina: true, svoris: 2, piesinys: 'palepe', zyma: 'danga', bustas: 'namas', elementas: 'stogas', irodo: true,
    klausimas: 'Ar stogas lygus, be lopų ir samanų?', kaip: 'Pažiūrėkite iš toliau, ar kraigas neįlinkęs. Seno šiferio nelaužykite: jame gali būti asbesto.',
    radinys: 'Nusidėvėjusi stogo danga', blogai: 'Gali tekti keisti stogą, o tai vienas brangiausių darbų.', klausti: 'Kiek metų stogo dangai, ar ji keista?' },
  { id: 'naujas_fasadas', vieta: 'kiemas', butina: true, svoris: 2, piesinys: 'naujas', zyma: 'fasadas', tipai: ['naujas'],
    klausimas: 'Ar fasadas be plyšių ir varvėjimo žymių?', kaip: 'Žiūrėkite po palangėmis, prie balkonų ir ties stogo kraštu.',
    namui: { piesinys: 'murinis', zyma: 'trukis', kaip: 'Žiūrėkite po palangėmis ir ties stogo kraštu.' }, radinys: 'Fasado defektai naujame name', blogai: 'Vanduo gali patekti į sieną. Platesnius nei 1 mm plyšius turėtų įvertinti specialistas.', klausti: 'Ar apie defektą pranešta statytojui, iki kada galioja garantija?' },
  { id: 'uzbaigta', vieta: 'kiemas', butina: true, svoris: 2, piesinys: 'naujas', zyma: 'kiemas', tipai: ['naujas'],
    klausimas: 'Ar kiemas, liftas ir bendros patalpos baigtos?', kaip: 'Palyginkite, kas pažadėta sutartyje, su tuo, ką matote.',
    namui: { klausimas: 'Ar įvažiavimas, tvora ir kiemo darbai baigti?', piesinys: 'sklypas', zyma: 'parkavimas' }, radinys: 'Nebaigta statyba arba aplinka', blogai: 'Darbai gali užsitęsti, net jei registre jau įrašyta 100 %.', klausti: 'Kada bus baigti likę darbai ir ar tai įrašyta sutartyje?' },
  { id: 'laiptines_lubos', vieta: 'laiptine', butina: true, svoris: 2, piesinys: 'laiptine', zyma: 'lubos', bustas: 'butas',
    klausimas: 'Ar viršutiniame aukšte lubos be dėmių, nesijaučia pelėsio?', kaip: 'Užlipkite iki viršaus ir pažiūrėkite į lubas. Šviežiai nudažytas tik vienas lopas irgi įtartinas.',
    radinys: 'Drėgmės žymės laiptinėje', blogai: 'Vandenį gali leisti stogas arba vamzdynai, o remontą gali tekti apmokėti visiems butams.', klausti: 'Kada taisytas stogas ir ar planuojamas remontas?' },
  { id: 'skelbimai', vieta: 'laiptine', butina: false, svoris: 1, piesinys: 'laiptine', zyma: 'skelbimai', bustas: 'butas',
    klausimas: 'Ar skelbimų lentoje nėra skolų ir ginčų?', kaip: 'Perskaitykite skelbimus: susirinkimai, skolininkai, planuojami darbai.',
    radinys: 'Bendrijos skolos arba ginčai', blogai: 'Bendrija gali neturėti pinigų remontui.', klausti: 'Ar galite atsiųsti paskutinio butų savininkų susirinkimo protokolą?' },
  { id: 'liftas', galiNebuti: true, vieta: 'laiptine', butina: false, svoris: 1, piesinys: 'laiptine', zyma: 'liftas', bustas: 'butas',
    klausimas: 'Ar liftas veikia tyliai ir yra atnaujintas?', kaip: 'Pavažiuokite ir perskaitykite lentelę su metais.',
    radinys: 'Senas liftas', blogai: 'Lifto keitimą gali tekti apmokėti butų savininkams.', klausti: 'Ar planuojama keisti liftą ir kiek teks šiam butui?' },
  { id: 'skydelis', vieta: 'koridorius', butina: true, svoris: 2, piesinys: 'skydine', zyma: 'automatai', elementas: 'elektra',
    klausimas: 'Ar skydelyje automatiniai jungikliai, be apdegimo žymių?', kaip: 'Atidarykite dureles ir tik pažiūrėkite. Keraminiai kamščiai reiškia seną instaliaciją.',
    radinys: 'Senas arba apdegęs elektros skydelis', blogai: 'Instaliaciją gali tekti keisti, ypač jei bus kaitlentė.', klausti: 'Ar keista visa elektros instaliacija, ar tik lizdai?' },
  { id: 'nuotekio_rele', vieta: 'koridorius', butina: false, svoris: 2, piesinys: 'skydine', zyma: 'rele', elementas: 'elektra', darbas: 'nuotekio_rele',
    klausimas: 'Ar yra nuotėkio relė su mygtuku „T“?', kaip: 'Ieškokite platesnio jungiklio su „T“ arba „Test“ mygtuku. Jo nespauskite be savininko.',
    radinys: 'Nėra nuotėkio relės', blogai: 'Vonioje ir virtuvėje gali nebūti apsaugos nuo srovės smūgio.', klausti: 'Ar vonios ir virtuvės lizdai apsaugoti nuotėkio rele?' },
  { id: 'aliuminis', vieta: 'koridorius', butina: false, svoris: 2, piesinys: 'skydine', zyma: 'laidai', tipai: ['blokinis', 'murinis'], elementas: 'elektra',
    klausimas: 'Ar laidai variniai, ne aliuminio?', kaip: 'Paklauskite savininko ir pažiūrėkite į laidus skydelyje iš tolo: aliuminis sidabrinis, varis rausvas.',
    namui: { klausti: 'Ar aliuminio laidai pakeisti visame name?' }, radinys: 'Aliuminio laidai', blogai: 'Seni aliuminio laidų sujungimai gali kaisti ir trupėti.', klausti: 'Ar aliuminio laidai pakeisti visame bute?' },
  { id: 'galia', vieta: 'koridorius', butina: false, svoris: 1, piesinys: 'skydine', zyma: 'skaitiklis',
    klausimas: 'Ar leistinosios galios užteks jūsų reikmėms?', kaip: 'Paprašykite elektros sutarties. Kaitlentei ir orkaitei reikia apie 5–7 kW, namui su siurbliu daugiau.',
    radinys: 'Per maža leistinoji galia', blogai: 'Galią gali tekti didinti, o tai kainuoja ir užtrunka.', klausti: 'Kokia leistinoji naudoti galia kilovatais?' },
  { id: 'karstas_vanduo', vieta: 'virtuve', butina: true, svoris: 2, piesinys: 'virtuve', zyma: 'ciaupas', elementas: 'vamzdynai',
    klausimas: 'Ar karštas vanduo stiprus, skaidrus ir greitai įšyla?', kaip: 'Palikite bėgti vieną minutę. Tuo metu atsukite ir kitą čiaupą.',
    namui: { klausti: 'Kada keisti vandens vamzdžiai name?' }, radinys: 'Silpnas arba rudas vanduo', blogai: 'Vamzdžiai gali būti užakę arba surūdiję.', klausti: 'Kada keisti vandens vamzdžiai bute?' },
  { id: 'po_plautuve', vieta: 'virtuve', butina: false, svoris: 1, piesinys: 'virtuve', zyma: 'plautuve',
    klausimas: 'Ar po plautuve sausa?', kaip: 'Atidarykite spintelę ir perbraukite ranka per sifoną ir spintelės dugną.',
    namui: { klausti: 'Ar buvo trūkę vamzdžiai ar sandūros, kas sutvarkyta?' }, radinys: 'Drėgna po plautuve', blogai: 'Gali lašėti sifonas arba sandūros, gali būti supuvęs baldas ir grindys.', klausti: 'Ar buvo užlieti kaimynai apačioje?' },
  { id: 'plyteles', vieta: 'vonia', butina: true, svoris: 2, piesinys: 'vonia', zyma: 'plyteles', elementas: 'vonia', irodo: true,
    klausimas: 'Ar plytelės laikosi tvirtai, siūlės be juodų dėmių?', kaip: 'Pabelskite į plyteles prie dušo ir pažiūrėkite po vonia. Duslus garsas reiškia, kad plytelė atšokusi.',
    radinys: 'Atšokusios plytelės arba juodos siūlės', blogai: 'Po plytelėmis gali būti drėgmė, vonią gali tekti perdaryti.', klausti: 'Ar daryta vonios hidroizoliacija ir kada?' },
  { id: 'trauka', vieta: 'vonia', butina: true, svoris: 2, piesinys: 'vonia', zyma: 'ventiliacija',
    klausimas: 'Ar vėdinimo grotelės prilaiko popieriaus lapelį?', kaip: 'Praverkite langą kitame kambaryje ir pridėkite lapelį prie grotelių.',
    radinys: 'Neveikia vėdinimo trauka', blogai: 'Drėgmė gali likti viduje, tada gali atsirasti pelėsis.', klausti: 'Kada valyti vėdinimo kanalai?' },
  { id: 'stovai', vieta: 'vonia', butina: false, svoris: 2, piesinys: 'vonia', zyma: 'stovas', tipai: ['blokinis', 'murinis'], bustas: 'butas', elementas: 'vamzdynai',
    klausimas: 'Ar stovas naujas nuo grindų iki lubų?', kaip: 'Atidarykite dureles už klozeto. Ketus ir rūdys ties lubomis reiškia, kad stovas senas.',
    radinys: 'Seni bendri stovai', blogai: 'Keičiant stovą gali tekti ardyti vonios apdailą.', klausti: 'Ar keistas visas stovas, ar tik dalis bute?' },
  { id: 'kampai', vieta: 'kambariai', butina: true, svoris: 2, piesinys: 'kambarys', zyma: 'kampas',
    klausimas: 'Ar lauko sienų kampai sausi, be tamsių dėmių?', kaip: 'Pažiūrėkite už spintos ir užuolaidų, palieskite sieną. Ar nudažyta tik viena siena?',
    radinys: 'Drėgmė arba tamsios dėmės kampuose', blogai: 'Siena gali būti šalta arba vėdinimas blogas. Jei pelėsis tik uždažytas, jis gali grįžti.', klausti: 'Ar kampuose buvo pelėsio, kaip ir kada jis pašalintas?' },
  { id: 'langai', vieta: 'kambariai', butina: true, svoris: 2, piesinys: 'langas', zyma: 'remas', elementas: 'langai', irodo: true,
    klausimas: 'Ar visi langai lengvai užsidaro ir nepučia?', kaip: 'Atidarykite kiekvieną. Prispauskite lange popieriaus lapą: jei išslysta lengvai, langas nesandarus.',
    radinys: 'Nesandarūs arba seni langai', blogai: 'Langus gali tekti reguliuoti arba keisti.', klausti: 'Kelinti metai langams, ar jie reguliuoti?' },
  { id: 'rasa', vieta: 'kambariai', butina: false, svoris: 1, piesinys: 'langas', zyma: 'stiklas',
    klausimas: 'Ar tarp stiklų nėra rasos?', kaip: 'Pažiūrėkite į stiklą kampu prieš šviesą.',
    radinys: 'Rasa tarp stiklų', blogai: 'Stiklo paketas gali būti nesandarus. Dažnai užtenka pakeisti tik stiklą.', klausti: 'Ar stiklo paketams dar galioja garantija?' },
  { id: 'nuolydis', vieta: 'kambariai', butina: true, svoris: 3, piesinys: 'kambarys', zyma: 'grindys', tipai: ['blokinis', 'murinis', 'medinis', 'karkasinis'],
    klausimas: 'Ar rutuliukas nenurieda į vieną pusę?', kaip: 'Padėkite rutuliuką ar telefono gulsčiuką keliose vietose ir pereikite kambarį per vidurį.',
    radinys: 'Pasvirusios arba linkstančios grindys', blogai: 'Gali būti silpna perdanga arba gali sėsti namas.', klausti: 'Kokios perdangos: medinės ar gelžbetoninės, ar jos stiprintos?' },
  { id: 'siena_isgriauta', vieta: 'kambariai', butina: false, svoris: 3, piesinys: 'kambarys', zyma: 'siena',
    klausimas: 'Ar sienos ir durys yra ten, kur nubraižyta plane?', kaip: 'Pasiimkite kadastro bylos planą ir palyginkite kiekvieną kambarį.',
    radinys: 'Planas neatitinka tikrovės', blogai: 'Jei išgriauta laikanti siena, gali būti pavojinga. Jei pakeitimai neįteisinti, juos tvarkyti gali tekti jūsų lėšomis.', klausti: 'Ar sienos ar durys buvo keistos? Jei taip, ar tai įteisinta, ar yra projektas?' },
  { id: 'siules_viduje', vieta: 'kambariai', butina: false, svoris: 2, piesinys: 'kambarys', zyma: 'lubos', tipai: ['blokinis'],
    klausimas: 'Ar palei lubų ir lauko sienos kampą nėra drėgnos juostos?', kaip: 'Žiūrėkite ten, kur susiduria plokštės. Viršutiniame aukšte apžiūrėkite visas lubas.',
    namui: { klausti: 'Ar pro lubas ar sienas buvo prabėgęs vanduo, kada ir iš kur?' }, radinys: 'Drėgna juosta ties lubomis', blogai: 'Vanduo gali patekti pro plokščių siūlę arba stogą.', klausti: 'Ar butas buvo užlietas, kada ir iš kur?' },
  { id: 'perdanga', vieta: 'kambariai', butina: false, svoris: 3, piesinys: 'kambarys', zyma: 'grindys', tipai: ['murinis'], bustas: 'butas',
    klausimas: 'Ar grindys nespyruokliuoja, kai pašokate?', kaip: 'Prieškario ir pokario namuose perdangos dažnai medinės. Stebėkite, ar neskamba indai.',
    radinys: 'Spyruokliuojanti perdanga', blogai: 'Medinės sijos gali būti supuvusios ar per silpnos.', klausti: 'Ar perdangos medinės ir ar jos tikrintos?' },
  { id: 'sandarumas', vieta: 'kambariai', butina: true, svoris: 2, piesinys: 'karkasinis', zyma: 'sluoksniai', tipai: ['karkasinis'],
    klausimas: 'Ar prie lizdų ir grindjuosčių nepučia?', kaip: 'Šaltą dieną perbraukite ranka palei lauko sienų lizdus ir grindjuostes.',
    radinys: 'Skersvėjis prie lizdų arba grindjuosčių', blogai: 'Šiluma gali išeiti laukan, o drėgmė kauptis sienos viduje.', klausti: 'Ar darytas sandarumo bandymas, ar turite protokolą?' },
  { id: 'gipso_bangos', vieta: 'kambariai', butina: true, svoris: 3, piesinys: 'karkasinis', zyma: 'vidus', tipai: ['karkasinis'],
    klausimas: 'Ar sienos lygios, be bangų ir pelėsio kvapo prie grindų?', kaip: 'Pašvieskite žibintuvėliu palei sieną. Ieškokite tamsių varžtų žymių.',
    radinys: 'Banguotos sienos arba pelėsio kvapas', blogai: 'Sienos viduje gali būti drėgmės, tada ji gali pūti iš vidaus.', klausti: 'Ar buvo vandens nutekėjimų, ar siena atidaryta ir tikrinta?' },
  { id: 'grybas', vieta: 'kambariai', butina: true, svoris: 3, piesinys: 'medinis', zyma: 'grindys', tipai: ['medinis'],
    klausimas: 'Ar po grindimis nėra grybo kvapo ir rudų darinių?', kaip: 'Uostykite kampuose ir prie grindų angų. Pažeistas medis skyla kubeliais.',
    radinys: 'Grybo požymiai po grindimis', blogai: 'Jei tai namų grybas, jis gali plisti ir ardyti medines dalis.', klausti: 'Ar rastas grybas, kas ir kada jį šalino?' },
  { id: 'naujo_lygumas', vieta: 'kambariai', butina: true, svoris: 1, piesinys: 'kambarys', zyma: 'siena', tipai: ['naujas'],
    klausimas: 'Ar sienos lygios, langai nesubraižyti, durys nestringa?', kaip: 'Pridėkite 2 m liniuotę arba telefono gulsčiuką, atidarykite visus langus ir duris.',
    radinys: 'Apdailos ir langų defektai', blogai: 'Jei defektų neįrašysite į perdavimo aktą, statytojas gali atsisakyti juos taisyti.', klausti: 'Ar defektai bus įrašyti į perdavimo aktą prieš pasirašant?' },
  { id: 'vedinimas', vieta: 'kambariai', butina: true, svoris: 2, piesinys: 'katiline', zyma: 'rekuperatorius', tipai: ['naujas', 'karkasinis'],
    klausimas: 'Ar rekuperatorius sumontuotas ir veikia?', kaip: 'Paprašykite įjungti ir parodyti filtrus. Kartais išvedžioti tik vamzdžiai.',
    radinys: 'Nėra veikiančio vėdinimo', blogai: 'Sandariame name be vėdinimo gali atsirasti drėgmės ir pelėsio.', klausti: 'Ar rekuperatorius įeina į kainą, kada keisti filtrai?' },
  { id: 'garsas', vieta: 'kambariai', butina: false, svoris: 1, piesinys: 'kambarys', zyma: 'lubos', bustas: 'butas',
    klausimas: 'Ar negirdite kaimynų ir lifto?', kaip: 'Dvi minutes patylėkite. Paprašykite, kad kas nors pavaikščiotų aukštu aukščiau.',
    radinys: 'Prasta garso izoliacija', blogai: 'Triukšmas gali trukdyti kasdien, o jį sumažinti gali būti labai sunku.', klausti: 'Ar buvo ginčų dėl triukšmo su kaimynais?' },
  { id: 'radiatoriai', vieta: 'kambariai', butina: false, svoris: 1, piesinys: 'radiatorius', zyma: 'termostatas',
    klausimas: 'Ar radiatoriai šilti vienodai ir turi reguliatorius?', kaip: 'Palieskite kiekvieną radiatorių viršuje ir apačioje, o jei šildo grindys, ranka patikrinkite, ar šyla visi kambariai. Ne šildymo sezonu paprašykite sąskaitų ir spauskite „Nematau“.',
    radinys: 'Nereguliuojamas arba netolygus šildymas', blogai: 'Viename kambaryje gali būti karšta, kitame šalta, o sąskaitos gali būti didesnės.', klausti: 'Ar galite atsiųsti lapkričio–kovo šildymo sąskaitas?' },
  { id: 'kas_priklauso', vieta: 'kambariai', butina: false, svoris: 1, piesinys: 'naujas', zyma: 'kiemas',
    klausimas: 'Ar aišku, kas įeina į kainą?', kaip: 'Surašykite: parkavimo vieta, sandėliukas, apdailos lygis, baldai, technika.',
    namui: { piesinys: 'sklypas', zyma: 'parkavimas' }, radinys: 'Neaišku, kas įeina į kainą', blogai: 'Parkavimo vieta ar sandėliukas gali kainuoti atskirai.', klausti: 'Kas tiksliai įeina į kainą: parkavimas, sandėliukas, baldai, technika?' },
  { id: 'rusys', galiNebuti: true, vieta: 'rusys', butina: true, svoris: 2, piesinys: 'rusys', zyma: 'siena',
    namui: { piesinys: 'rusys_namo', darbas: 'drenazas', klausti: 'Ar pavasarį rūsyje būna vandens, ar daryta hidroizoliacija ir drenažas?', kaip: 'Ieškokite vandens linijos ant sienos, baltų druskų ir pelėsio kvapo. Jei daiktai sukelti ant palečių, paklauskite kodėl.' },
    klausimas: 'Ar rūsyje sausa?', kaip: 'Pažiūrėkite į sienų apačią ir grindis, pauostykite.',
    radinys: 'Drėgnas rūsys', blogai: 'Gali būti bloga hidroizoliacija arba gali leisti vamzdžiai.', klausti: 'Ar rūsys buvo užlietas, kada paskutinį kartą?' },
  { id: 'rusio_vamzdziai', galiNebuti: true, vieta: 'rusys', butina: false, svoris: 2, piesinys: 'rusys', zyma: 'vamzdis', tipai: ['blokinis', 'murinis'], bustas: 'butas',
    klausimas: 'Ar vamzdžiai rūsyje be rūdžių ir apkabų?', kaip: 'Nauji vamzdžiai plastikiniai arba blizgūs ir apšiltinti.',
    radinys: 'Seni bendri vamzdžiai rūsyje', blogai: 'Gali tekti keisti bendrus namo vamzdžius iš visų butų pinigų.', klausti: 'Ar bendrijos darbų plane numatytas vamzdynų keitimas?' },
  { id: 'palepe', galiNebuti: true, vieta: 'rusys', butina: true, svoris: 2, piesinys: 'palepe', zyma: 'gegnes', bustas: 'namas', elementas: 'stogas', irodo: true,
    klausimas: 'Ar palėpėje sausa, pro dangą nešviečia dangus?', kaip: 'Pašvieskite į gegnes ir šiltinimą: ar nėra vandens dėmių ir šlapios vatos.',
    radinys: 'Drėgmė arba plyšiai palėpėje', blogai: 'Gali tekti keisti dangą, o gal ir dalį gegnių.', klausti: 'Ar stogas kiuro, kas ir kada taisyta?' },
  { id: 'kaminas', galiNebuti: true, vieta: 'rusys', butina: true, svoris: 3, piesinys: 'kaminas', zyma: 'plysys', bustas: 'namas',
    klausimas: 'Ar kaminas be plyšių ir suodžių dėmių?', kaip: 'Apžiūrėkite kaminą palėpėje: medis neturi prie jo liestis.',
    radinys: 'Įtrūkęs arba suodinas kaminas', blogai: 'Gali kilti gaisras arba į patalpas patekti smalkių.', klausti: 'Ar turite kaminkrėčio aktą?' },
  { id: 'katilas', galiNebuti: true, vieta: 'katiline', butina: true, svoris: 2, piesinys: 'katiline', zyma: 'katilas', bustas: 'namas', elementas: 'katilas', irodo: true,
    klausimas: 'Ar šildymo įrenginys jaunesnis nei 12 metų ir prižiūrėtas?', kaip: 'Nufotografuokite lentelę su metais ir modeliu. Paprašykite priežiūros įrašų.',
    radinys: 'Senas arba neprižiūrėtas šildymo įrenginys', blogai: 'Įrenginį gali greitai tekti keisti.', klausti: 'Kas prižiūri katilą ar siurblį, kada paskutinį kartą?' },
  { id: 'kamino_oras', galiNebuti: true, vieta: 'katiline', butina: false, svoris: 2, piesinys: 'kaminas', zyma: 'anga', bustas: 'namas',
    klausimas: 'Ar katilinėje yra oro anga ir smalkių jutiklis?', kaip: 'Ieškokite grotelių sienoje arba duryse. Jutiklis būna ant lubų ar sienos.',
    radinys: 'Katilinėje nėra oro angos arba jutiklio', blogai: 'Kūrenant be oro gali kauptis smalkės. Jos nejaučiamos ir mirtinos.', klausti: 'Kada tikrinta kamino trauka ir ar yra kaminkrėčio aktas?' },
  { id: 'vanduo_s', galiNebuti: true, vieta: 'sklypas', butina: true, svoris: 2, piesinys: 'vanduo', zyma: 'sulinys', bustas: 'namas', elementas: 'vanduo', irodo: true,
    klausimas: 'Ar šulinio ar gręžinio vanduo švarus ir jo užtenka?', kaip: 'Leiskite vandenį 10 minučių ir stebėkite spaudimą bei spalvą. Paprašykite vandens tyrimo ir gręžinio paso.',
    radinys: 'Prastas šulinys arba gręžinys', blogai: 'Gali reikėti naujo gręžinio arba vandens filtrų.', klausti: 'Ar turite vandens tyrimą, gręžinio pasą ir ar šulinys vasarą neišdžiūsta?' },
  { id: 'nuotekos', galiNebuti: true, vieta: 'sklypas', butina: true, svoris: 2, piesinys: 'nuotekos', zyma: 'bakas', bustas: 'namas', elementas: 'nuotekos', irodo: true,
    klausimas: 'Ar septikas ar valymo įrenginys sveikas ir be kvapo?', kaip: 'Paprašykite atidengti dangtį, bet į vidų nesilenkite. Paklauskite, kur teka išvalytas vanduo.',
    radinys: 'Netvarkingos nuotekos', blogai: 'Gali reikėti naujo įrenginio, o už nuotekų išleidimą į žemę gali grėsti bauda.', klausti: 'Ar turite nuotekų išvežimo sutartį ir pastarųjų metų kvitus?' },
  { id: 'ribos', vieta: 'sklypas', butina: true, svoris: 3, piesinys: 'ribos', zyma: 'tvora', bustas: 'namas',
    klausimas: 'Ar tvora, garažas ir šulinys stovi savo sklype?', kaip: 'Palyginkite sklypo planą su tvora: išmatuokite bent dvi kraštines žingsniais. Pasižiūrėkite, ar matavimai kadastriniai.',
    radinys: 'Tvora ar pastatas už sklypo ribos', blogai: 'Gali kilti ginčas su kaimynu, o tikras sklypas gali būti mažesnis.', klausti: 'Ar sklypo matavimai kadastriniai, ar kaimynai pasirašė ribų aktą?' },
  { id: 'kelias_t', vieta: 'sklypas', butina: true, svoris: 3, piesinys: 'kelias', zyma: 'ivaziavimas', bustas: 'namas',
    klausimas: 'Ar iki sklypo veda bendras kelias arba įregistruotas servitutas?', kaip: 'Parodykite plane, per kieno žemę įvažiuojate. Teisė važiuoti per svetimą sklypą turi būti registro išraše.',
    radinys: 'Nėra teisės privažiuoti', blogai: 'Kelio savininkas gali uždaryti įvažiavimą, o bankas gali neduoti paskolos.', klausti: 'Kam priklauso kelias, ar servitutas įregistruotas ir kas kelią valo žiemą?' },
  { id: 'servitutas', vieta: 'sklypas', butina: false, svoris: 2, piesinys: 'kelias', zyma: 'linija', bustas: 'namas',
    klausimas: 'Ar per sklypą neina svetimos linijos, vamzdžiai ar takas?', kaip: 'Dairykitės stulpų, šulinių dangčių ir pramintų takų. Palyginkite su apsaugos zonomis registro išraše.',
    radinys: 'Per sklypą eina svetimi tinklai ar takas', blogai: 'Toje juostoje gali būti draudžiama statyti, ir tai gali likti pasikeitus savininkui.', klausti: 'Kokie servitutai ir apsaugos zonos įregistruoti sklype?' },
  { id: 'uzbaigimas_n', vieta: 'sklypas', butina: true, svoris: 3, piesinys: 'registras', zyma: 'baigtumas', bustas: 'namas',
    klausimas: 'Ar registro išraše baigtumas 100 %, o paskirtis gyvenamoji?', kaip: 'Paprašykite šviežio išrašo ir raskite šias dvi eilutes. Sodo namui paskirtis gali būti kita.',
    radinys: 'Registre statyba nebaigta arba paskirtis kita', blogai: 'Bankas gali prašyti didesnio įnašo, o gyvenamosios vietos deklaruoti gali nepavykti.', klausti: 'Kada bus surašyta ir įregistruota statybos užbaigimo deklaracija?' },
  { id: 'priestatai', vieta: 'sklypas', butina: false, svoris: 2, piesinys: 'registras', zyma: 'priestatas', bustas: 'namas',
    klausimas: 'Ar visi priestatai ir pastatai yra plane?', kaip: 'Palyginkite kadastro bylos planą su tuo, ką matote: veranda, garažas, pirtis, mansarda.',
    radinys: 'Priestatas neatitinka plano', blogai: 'Įteisinti ar nugriauti gali tekti jums.', klausti: 'Ar visi priestatai įteisinti, ar turite jiems dokumentus?' },
  { id: 'uzliejimas', vieta: 'sklypas', butina: false, svoris: 2, piesinys: 'sklypas', zyma: 'vanduo', bustas: 'namas',
    klausimas: 'Ar sklypas sausas ir pavasarį?', kaip: 'Viksvos, nendrės ir gilūs grioviai rodo aukštą vandenį. Paklauskite kaimynų.',
    radinys: 'Šlapias sklypas', blogai: 'Rūsys gali būti šlapias, o nuotekas įrengti gali būti sunkiau.', klausti: 'Ar pavasarį sklype stovi vanduo?' },
  { id: 'triuksmas', vieta: 'aplinka', butina: false, svoris: 1, piesinys: 'sklypas', zyma: 'kelias',
    klausimas: 'Ar viduje tylu, kai langai uždaryti?', kaip: 'Pakartokite vakare ir piko metu.',
    radinys: 'Triukšminga vieta', blogai: 'Gatvės triukšmo gali nepavykti pašalinti.', klausti: 'Ar buvo skundų dėl triukšmo?' },
  { id: 'parkavimas', vieta: 'aplinka', butina: false, svoris: 1, piesinys: 'sklypas', zyma: 'parkavimas',
    klausimas: 'Ar vakare yra kur pastatyti automobilį?', kaip: 'Atvažiuokite darbo dieną po 19 valandos.',
    radinys: 'Trūksta vietos automobiliui', blogai: 'Vietos gali tekti ieškoti kasdien arba už ją mokėti.', klausti: 'Ar parkavimo vieta priklauso būstui ir ar ji registruota?' },
  { id: 'statybos', vieta: 'aplinka', butina: false, svoris: 2, piesinys: 'sklypas', zyma: 'kaimynas',
    klausimas: 'Ar šalia neplanuojamos statybos?', kaip: 'Patikrinkite tuščius sklypus teritorijų planavimo žemėlapyje tpdris.lt.',
    radinys: 'Šalia planuojamos statybos', blogai: 'Gali dingti vaizdas ir šviesa, statybos gali užtrukti ilgai.', klausti: 'Ar žinote apie planuojamas statybas šalia?' },
];

export function numatytasTipas(b: Bustas, siemet = new Date().getFullYear()): ApziurosTipas {
  if (b.apziurosTipas) return b.apziurosTipas;
  if (b.sienos === 'medinis') return 'medinis';
  // Bute „karkasinis“ reiškia betoninį karkasą, o ne medinį.
  if (b.sienos === 'karkasinis' && b.tipas === 'namas') return 'karkasinis';
  if (b.metai && b.metai >= siemet - 10) return 'naujas';
  if (b.sienos === 'blokinis') return 'blokinis';
  if (b.sienos === 'monolitinis' || b.sienos === 'karkasinis') return 'naujas';
  if (b.sienos === 'murinis' || b.tipas === 'namas') return 'murinis';
  return b.metai && b.metai >= 1960 && b.metai <= 1992 ? 'blokinis' : 'murinis';
}

export const BE_DEGIMO = new Set<Bustas['sildymas']>(['elektra', 'siurblys', 'centrinis']);
/** Žmogus pasakė, kad tokios vietos čia nėra. */
export const neraCia = (b: Bustas, p: Punktas) => !!p.galiNebuti && b.apziura[p.id]?.atsakymas === 'nera';
/** Vietos, iš kurių skaičiuojame ir darome išvadas: be tų, kurių būste nėra. */
export const punktaiBustui = (b: Bustas): Punktas[] => visiPunktai(b).filter((p) => !neraCia(b, p));
/** Visas sąrašas ekranams, kuriuose atsakymą „Čia to nėra“ galima pakeisti. */
export function visiPunktai(b: Bustas): Punktas[] {
  const t = numatytasTipas(b);
  return PUNKTAI.filter((p) => (!p.tipai || p.tipai.includes(t)) && (!p.bustas || p.bustas === b.tipas) && !(p.elementas === 'katilas' && b.sildymas === 'centrinis') && !(p.id === 'kamino_oras' && BE_DEGIMO.has(b.sildymas))
    && !(b.tipas === 'namas' && ((p.elementas === 'vanduo' && b.vanduo === 'miesto') || (p.elementas === 'nuotekos' && b.nuoteku === 'miesto') || (p.id === 'rusys' && b.rusys === 'ne'))))
    .map((p) => (b.tipas === 'namas' && p.namui ? { ...p, ...p.namui } : naujasButas(b) ? { ...p, ...NAUJAM[p.id], elementas: undefined, darbas: undefined } : p))
    // Židinys gali būti ir elektra šildomame name, bet tada tai nebe būtiniausia vieta.
    .map((p) => (p.id === 'kaminas' && BE_DEGIMO.has(b.sildymas) ? { ...p, butina: false } : p));
}
/** Triukšmo, parkavimo ar skelbimų laiptinėje meistras nepataiso: sąmatos jiems neprašome. */
export const neDarbas = (p: Punktas) => p.vieta === 'aplinka' || ['skelbimai', 'kas_priklauso'].includes(p.id);
