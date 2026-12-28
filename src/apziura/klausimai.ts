import type { Bustas } from '../tipai';
import { isnarstyti } from '../skaiciai/skelbimas';
import { naujasButas, PRIEDAI, renovacijaGalima } from '../skaiciai/kaina';
import { BE_DEGIMO, neraCia, numatytasTipas, visiPunktai } from './punktai';
import { rizika } from './rizika';
import { zodziai } from '../skaiciai/savininkas';

export interface Klausimas { id: string; tekstas: string; kodel?: string; grupe: string }
export interface Dokumentas { id: string; pav: string; ko: string; kas: string; kaina?: string }

/** Klausimai priklauso nuo pastato, nuo to, ko nežinome, ir nuo to, kas apžiūroje liko „Nematau“ arba „Blogai“. */
export function klausimai(b: Bustas): Klausimas[] {
  const k: Klausimas[] = [], t = numatytasTipas(b), r = rizika(b);
  const d = (grupe: string, id: string, tekstas: string, kodel?: string) => k.push({ id, tekstas, kodel, grupe });
  const A = 'Iš apžiūros';
  for (const p of r.blogi) d(A, `p_${p.id}`, p.klausti, `Rasta: ${p.radinys.toLowerCase()}.`);
  for (const p of r.nematyti) d(A, `p_${p.id}`, p.klausti, 'Apžiūroje pamatyti nepavyko.');
  // Apie tą patį neklausiame du kartus: jei klausia apžiūra ar duomenys, skelbimo ženklo nekartojame.
  const jau = new Set([...(b.dalis ? ['dalis'] : []), ...(b.kelias !== 'bendras' && b.kelias !== 'nezinoma' ? ['servitutas'] : []), ...(b.uzbaigta === 'ne' ? ['neiregistruota'] : [])]), rasta = new Set([...r.blogi, ...r.nematyti, ...visiPunktai(b).filter((p) => neraCia(b, p))].map((p) => p.id)); // ko nėra, to irgi neklausiame
  for (const s of isnarstyti(b.skelbimas).signalai.filter((x) => x.svoris >= 2 && !(b.tipas === 'namas' && jau.has(x.id)))) d('Iš skelbimo', `s_${s.id}`, ({
    dalis: 'Kokia dalis parduodama ir ar yra notaro patvirtinta naudojimosi tvarka?', arestas: 'Ar turtas įkeistas arba areštuotas, kas ir kada tai panaikins?', neiregistruota: 'Kas neįregistruota arba nebaigta, ir ar tai sutvarkysite iki sandorio?',
    nuomininkai: 'Ar nuomos sutartis įregistruota, iki kada galioja, koks depozitas ir kas jį perduos?', aukcionas: 'Koks dalyvio mokestis, iki kada sumokėti visą kainą ir ar viduje dar kas nors gyvena?', sodai: 'Ar pastatas registruotas gyvenamuoju, kas žiemą valo kelią?', patalpos: 'Kokia registruota patalpų paskirtis, ar galima deklaruoti gyvenamąją vietą?',
    neuzbaigta: 'Kada namas bus priduotas ir kas nutiks mano pinigams, jei vėluosite?', bankrotas: 'Kas dabar turi teisę parduoti ir ar kreditoriai dar gali ginčyti pardavimą?', uzufruktas: 'Kas turi teisę čia gyventi ir ar ji bus išregistruota iki sandorio?', kaina_atskirai: 'Ar atskirai mokami priedai privalomi, ar galima pirkti be jų?',
    tik_grynais: 'Kodėl neparduodate su banko paskola?', servitutas: 'Kur sklype eina servitutas ir kas juo naudojasi?', pelesis: 'Kur buvo drėgmė ar pelėsis ir kaip pašalinta priežastis?',
  } as Record<string, string>)[s.id] ?? s.tekstas, `Skelbime: „${s.citata}“.`);
  const zod = zodziai(b);
  for (const z of zod) d('Ką pasakė savininkas', `keista_${z.el}`, `Ar galite parodyti ${z.darbu} darbų dokumentus ir sąskaitą${z.metai ? ` (${z.metai} m.)` : ' su data'}?`, `Savininko žodžiais: ${z.tekstas}`);
  const P = 'Apie pinigus';
  if (!b.sildymasMetams) d(P, 'saskaitos', 'Ar galite atsiųsti praėjusios žiemos (lapkričio–kovo) šildymo sąskaitas?', 'Tai tiksliau už energinę klasę.');
  if (b.tipas === 'butas') {
    if (b.bendrijosMokestis === null && !naujasButas(b)) d(P, 'mokestis', 'Kiek per mėnesį mokate bendrijai ar administratoriui, įskaitant kaupimą?');
    if (!b.metai || b.metai < 1993) d(P, 'planas', 'Ar namas turi patvirtintą ilgalaikį darbų planą ir kokia nustatyta jo techninė būklė?', 'Be plano prastos būklės name kaupiamoji įmoka dauginama iš 2–4.');
    if (b.bendrijosSkola === null) d(P, 'skola', 'Ar namas ir butas neturi skolų bendrijai, ar bendrija turi paskolų?');
    if (b.renovuotas === 'taip' && !b.renovMetai) d(P, 'renov_liko', 'Kokia renovacijos įmoka per mėnesį ir kiek metų liko mokėti?', 'Įmokas po pirkimo mokėsite jūs.');
    if (renovacijaGalima(b)) d(P, 'renov_plan', 'Ar butų savininkai svarstė renovaciją, kada buvo balsuota?');
  }
  d(P, 'kaina', 'Kiek laiko parduodate ir ar kaina jau keista?');
  d(P, 'priezastis', 'Kodėl parduodate ir kada galėtumėte perduoti raktus?');
  const N = 'Apie pastatą';
  if (!b.metai) d(N, 'metai', 'Kelintais metais pastatytas namas?');
  if (b.bukle === 'nezinoma') d(N, 'remontas', 'Kada ir kas remontuota, ar turite sąskaitas?');
  if (naujasButas(b)) {
    d(N, 'ieina', `Kas įeina į kainą: ${PRIEDAI.filter(([id]) => !b.priedai[id]).map(([, x]) => x.toLowerCase()).join(', ') || 'kokia tiksliai apdaila'}, ir kiek kainuotų atskirai?`, 'Tai gali pridėti dešimtis tūkstančių eurų.');
    d(N, 'uzbaigtas', 'Ar viso namo baigtumas registre jau 100 %?', 'Nuo 2024 m. naujame daugiabutyje pirkti galima tik užbaigus statybą. Buto apdaila gali būti ir dalinė.');
    d(N, 'garantija', 'Kurią dieną statybininkai perdavė namą statytojui ir kas taiso defektus?', 'Nuo tos dienos skaičiuojama garantija: 5 metai, paslėptoms dalims 10, tyčia paslėptiems defektams 20.');
    d(N, 'uztikrinimas', 'Ar duosite dokumentą, kas taisys defektus, jei įmonė bankrutuos?', 'Statytojas jį privalo duoti. Jis dengia per pirmus 3 metus rastus defektus.');
    d(N, 'administratorius', 'Kas dabar prižiūri namą ir kiek per mėnesį mokėsiu?', 'Bendrijos naujame name dar gali nebūti.');
  } else if (t === 'naujas') {
    d(N, 'garantija', 'Iki kada galioja statinio garantija ir kas taiso defektus?', 'Statytojas atsako už paslėptus darbus ilgiau nei už matomus.');
    d(N, 'apdaila', 'Kas tiksliai įeina į kainą: apdaila, parkavimas, sandėliukas, rekuperatorius?');
  }
  if (t === 'karkasinis') d(N, 'nuotraukos', 'Ar turite statybos nuotraukų su sandarinimu ir sandarumo bandymo protokolą?');
  if (t === 'medinis') { d(N, 'saugoma', 'Ar namas nėra kultūros paveldas arba saugomoje teritorijoje?', 'Tada net langų keitimą reikia derinti.'); d(N, 'draudimas', 'Ar namas buvo apdraustas ir kiek kainavo?', 'Medinius namus draudžia ne visos įmonės.'); }
  if ((t === 'blokinis' || t === 'murinis') && !['elektra', 'vamzdynai'].every((e) => zod.some((z) => z.el === e && z.metai))) d(N, 'vamzdziai_metai', b.tipas === 'namas' ? 'Kada keisti vamzdžiai ir elektros laidai?' : 'Kada keisti vamzdžiai, stovai ir elektros laidai?');
  if (t !== 'naujas') {
    d(N, 'uzlieta', b.tipas === 'namas' ? 'Ar kada kiuro stogas arba trūko vamzdis, kas sutvarkyta?' : 'Ar būstas ar kaimynai buvo užlieti, kada ir kas sutvarkyta?');
    d(N, 'sienos_g', 'Ar griautos arba perstumtos sienos, ar yra projektas?', 'Neįteisintas pakeitimas tampa jūsų rūpesčiu.');
  }
  if (b.tipas === 'namas') {
    if (b.vanduo === 'nezinoma' || b.nuoteku === 'nezinoma') d(N, 'vanduo', 'Iš kur vanduo ir kur teka nuotekos, ar prijungta prie miesto tinklų?');
    if ((b.vanduo === 'grezinys' || b.vanduo === 'sulinys') && !rasta.has('vanduo_s')) d(N, 'vandens_t', b.vanduo === 'grezinys' ? 'Koks gręžinio gylis, ar jis registruotas ir ar turite vandens tyrimą?' : 'Ar šulinys vasarą neišdžiūsta ir kada tirtas vanduo?', 'Neregistruotą gręžinį gali tekti įteisinti arba panaikinti.');
    if ((b.nuoteku === 'septikas' || b.nuoteku === 'duobe') && !rasta.has('nuotekos')) d(N, 'septikas', `Kiek kartų per metus ${b.nuoteku === 'duobe' ? 'išvežate duobę' : 'tuštinate septiką'} ir ar turite sutartį bei kvitus?`, 'Kvitus privaloma saugoti trejus metus.');
    if (b.nuoteku === 'valymo' && !rasta.has('nuotekos')) d(N, 'valymas', 'Kas prižiūri valymo įrenginį ir kada paskutinį kartą tirtos nuotekos?', 'Į aplinką leidžiamas nuotekas reikia ištirti kasmet.');
    if (b.vanduo !== 'miesto' || b.nuoteku !== 'miesto') d(N, 'tinklai_g', 'Ar miesto tinklai atvesti iki sklypo ir ar gavote pranešimą prisijungti?', 'Jei jūsų nuotekos neatitinka reikalavimų, prisijungti reikės per 9 mėnesius nuo pranešimo.');
    if (b.kelias !== 'bendras' && !rasta.has('kelias_t')) d(N, 'kelias', b.kelias === 'servitutas' ? 'Kas pagal servitutą valo ir taiso kelią ir ar už jį reikia mokėti?' : 'Kam priklauso privažiavimas, ar servitutas įregistruotas ir kas valo kelią žiemą?');
    if (b.matavimai !== 'kadastriniai' && !rasta.has('ribos')) d(N, 'matavimai', 'Ar sklypo matavimai kadastriniai, o jei ne, ar atliksite juos savo lėšomis iki sandorio?', 'Mieste be tikslių ribų koordinačių parduoti negalima.');
    if (b.uzbaigta !== 'taip' && !rasta.has('uzbaigimas_n')) d(N, 'uzbaigta', b.uzbaigta === 'ne' ? 'Kada namas bus užbaigtas registre ir kas už tai sumokės?' : 'Ar namas, garažas ir kiti pastatai registre baigti 100 %?');
    if (b.rusys !== 'ne' && !rasta.has('rusys')) d(N, 'rusys_v', 'Ar rūsyje pavasarį būna vandens?');
    if (b.dalis) d(N, 'dalis_plotas', 'Ar nurodytas plotas ir sklypas yra tik jūsų dalies, ar viso namo?', 'Skaičiuojame pagal jūsų dalies plotą.');
    if (b.dalis) d('Apie sandorį', 'dalis_t', 'Ar yra notaro patvirtinta ir įregistruota naudojimosi tvarka?', 'Kitaip naujas savininkas ja pasikliauti negali.');
    d(N, 'zeme', 'Kokia žemės paskirtis: namų valda, sodas ar žemės ūkio?', 'Žemės ūkio sklypui gali reikėti Nacionalinės žemės tarnybos sutikimo.');
  } else d(N, 'kaimynai', 'Kas gyvena virš buto, šalia ir po juo, ar buvo ginčų?');
  d('Apie sandorį', 'savininkai', 'Kas yra visi savininkai ir ar visi sutinka parduoti?', 'Reikia visų savininkų, o šeimos turtui ir sutuoktinio sutikimo.');
  d('Apie sandorį', 'gyventojai', 'Kas dabar deklaravęs gyvenamąją vietą ir kada išsiregistruos?');
  d('Apie sandorį', 'lieka', 'Kokie baldai ir technika lieka, ar įrašysime juos į sutartį?');
  // Pirkdami iš statytojo buvusių gyventojų ir jų sąskaitų neturite: šie klausimai tik blaškytų.
  if (naujasButas(b)) {
    d('Apie sandorį', 'ikeistas', 'Ar butas ir žemė įkeisti statytojo bankui ir kada įkeitimas bus panaikintas?', 'Prašykite banko rašto prieš mokėdami.');
    d('Apie sandorį', 'igaliojimas', 'Kas pasirašys už įmonę ir ar turi įgaliojimą?');
    return k.filter((x) => !['saskaitos', 'skola', 'gyventojai', 'savininkai', 'kaimynai', 'priezastis', 'mokestis'].includes(x.id));
  }
  return k;
}

export function dokumentai(b: Bustas): Dokumentas[] {
  const t = numatytasTipas(b), nam = b.tipas === 'namas', d: Dokumentas[] = [
    { id: 'ntr', pav: 'Nekilnojamojo turto registro išrašas', ko: 'Kas savininkas, ar nėra hipotekos, arešto, nuomos ar servituto. Paskirtis turi būti gyvenamoji, baigtumas 100 %. Išrašas turi būti šviežias.', kas: 'Registrų centras. Užsisakyti galite patys, savininko sutikimo nereikia.', kaina: 'elektroninis apie 2,64 €' },
    { id: 'kadastras', pav: 'Kadastro byla su planu', ko: 'Palyginkite planą su tikrove: sienos, durys, vonia, plotas. Skirtumas reiškia neįteisintą perplanavimą.', kas: 'Pardavėjas arba Registrų centras savininko prašymu.', kaina: '1,45–2,90 € už lapą' },
    { id: 'sertifikatas', pav: 'Energinio naudingumo sertifikatas', ko: 'Klasė ir šilumos poreikis kWh/m² per metus. Įrašykite jį duomenyse. Pasitikrinkite galiojimo datą.', kas: 'Pardavėjas privalo turėti. Išduoda atestuotas ekspertas.' },
    { id: 'saskaitos_d', pav: 'Šildymo ir komunalinės sąskaitos už žiemą', ko: 'Lapkričio–kovo sumos ir ar nėra skolos.', kas: 'Pardavėjas.' },
  ];
  if (!nam) d.push(
    { id: 'bendrija_d', pav: 'Bendrijos ar administratoriaus pažyma', ko: 'Buto skola, bendrijos paskolos, sukauptos lėšos, renovacijos likutis ir mėnesio įmoka.', kas: 'Bendrijos pirmininkas arba administratorius.' },
    { id: 'planas_d', pav: 'Namo ilgalaikis darbų planas ir paskutinio susirinkimo protokolas', ko: 'Ar planuojamas stogas, liftas, vamzdynai, renovacija, ir kiek tai kainuos butui.', kas: 'Bendrija arba administratorius.' });
  if (nam) d.push(
    { id: 'sklypas', pav: 'Sklypo dokumentai', ko: 'Matavimai kadastriniai ar preliminarūs, žemė nuosava ar nuomojama, kokia paskirtis, kelio servitutas, apsaugos zonos.', kas: 'Registrų centras.' },
    { id: 'tinklai', pav: 'Vandens, nuotekų, dujų ir elektros sutartys', ko: 'Leistinoji galia, nuotekų išvežimo ar priežiūros sutartis, trejų metų kvitai, vandens tyrimas, gręžinio pasas.', kas: 'Pardavėjas ir tinklų įmonės.' });
  if (nam) d.push({ id: 'deklaracija', pav: 'Statybos užbaigimo deklaracija', ko: 'Vieno ar dviejų butų namui užtenka deklaracijos, akto nereikia. Neužbaigtą namą parduoti galima, bet pardavėjas turi perduoti visus statybos dokumentus.', kas: 'Pardavėjas arba infostatyba.lt.' });
  if (nam && b.dalis) d.push({ id: 'dalis_d', pav: 'Kitų savininkų atsisakymas pirkti ir naudojimosi tvarka', ko: 'Kiti savininkai vieną mėnesį turi pirmumo teisę. Naudojimosi tvarka turi būti patvirtinta notaro ir įregistruota.', kas: 'Pardavėjas per notarą.' });
  if (t === 'naujas' || t === 'karkasinis') d.push(
    { id: 'leidimas', pav: 'Statybos leidimas ir statybos užbaigimo dokumentas', ko: 'Ar statyba teisėtai baigta, ar registre baigtumas 100 %. Leidimą pagal adresą galite rasti patys sistemoje „Infostatyba“.', kas: 'Pardavėjas arba infostatyba.lt.' },
    { id: 'sandarumas_d', pav: 'Sandarumo bandymo protokolas', ko: 'Ar rezultatas atitinka deklaruotą energinę klasę.', kas: 'Pardavėjas arba statytojas.' });
  if (t === 'naujas') d.push({ id: 'perdavimas', pav: 'Perdavimo–priėmimo aktas', ko: 'Visus trūkumus surašykite prieš pasirašydami: vieta, nuotrauka ir iki kada sutvarkys.', kas: 'Statytojas.' });
  if (t === 'medinis') d.push({ id: 'paveldas', pav: 'Kultūros vertybių registro patikra', ko: 'Ar pastatas ir vietovė nesaugomi.', kas: 'Patikrinkite patys: kvr.kpd.lt.' });
  if ((nam && !BE_DEGIMO.has(b.sildymas)) || (t === 'medinis' && b.apziura.kaminas?.atsakymas !== 'nera')) d.push({ id: 'kaminas_d', pav: 'Kaminkrėčio ir šildymo įrenginio priežiūros aktai', ko: 'Paskutinio valymo ir patikros data.', kas: 'Pardavėjas.' });
  d.push(
    { id: 'bankas_d', pav: 'Pardavėjo banko sutikimas, jei registre yra hipoteka', ko: 'Skolos likutis ir tvarka, kaip hipoteka bus nuimta.', kas: 'Pardavėjo bankas.' },
    { id: 'seima_d', pav: 'Sutuoktinio sutikimas, kartais ir teismo leidimas', ko: 'Teismo leidimo gali reikėti, jei tai šeimos būstas ir yra nepilnamečių vaikų. Notaro klauskite iš anksto.', kas: 'Pardavėjas, teismas.' },
  );
  d.push({ id: 'preliminari', pav: 'Preliminarioji sutartis prieš avansą', ko: 'Turi būti parašyta, kada grąžinamas avansas: jei bankas neduos paskolos, jei registre atsiras areštas, jei paaiškės neįteisinti pakeitimai.', kas: 'Paruošia šalys. Saugiau pas notarą.' });
  if (naujasButas(b)) {
    d.push({ id: 'garantija_d', pav: 'Statytojo dokumentas apie defektų taisymą', ko: 'Kas taisys per pirmus 3 metus rastus defektus, jei įmonė bankrutuotų, ir nuo kurios dienos skaičiuojama garantija.', kas: 'Statytojas.' }, { id: 'administravimas_d', pav: 'Namo administravimo sutartis', ko: 'Mėnesio mokestis ir kas į jį įeina.', kas: 'Statytojas arba administratorius.' });
    return d.filter((x) => !['saskaitos_d', 'bendrija_d', 'planas_d', 'seima_d'].includes(x.id));
  }
  return d;
}
