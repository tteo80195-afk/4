# SPRENDIMAI ir abejonės

## Skaičiavimai
- **Paskola.** Banko testas: iki 50 % pajamų, įmoka su ne mažesne kaip 6 % norma, įnašas 10 / 15 / 30 %. Senoji 40 % riba nenaudojama.
- **Paskolos kūnas** į 10 ir 20 metų sumą nededamas: jis jau yra būsto kainoje. Dedamos tik palūkanos.
- **Nežinomi dalykai** platina ruožą: palankus galas 0 €, blogas visa keitimo kaina. Todėl su mažai duomenų ruožas labai platus. Tai tyčia.
- **Notarą** numatytai moka pirkėjas (galima pakeisti į per pusę).
- **Renovacijos rizika** į sumą neįtraukta, jei nieko nenuspręsta: rodoma atskirai. Renovuotas namas be žinomos įmokos: nuo 0 iki didžiausios.
- **Radiniai be kainos.** Pavojingi (svoris 3) radiniai niekada nevirsta suma, kol žmogus neįrašo sąmatos. Radus tokį, žinutė pardavėjui prašo įsileisti specialistą, o ne siūlo kainą.
- **Kiek siūlyti**: prašoma kaina minus tik apžiūros radiniai. „Įprastos nuolaidos“ nėra. Panašių skelbimų €/m² žmogus įrašo pats, į pasiūlymą jie neįskaičiuojami.
- **Nuoma prieš pirkimą.** Abu kas mėnesį išleidžia vienodai, kas moka mažiau, skirtumą investuoja. Trys atvejai: palankus pirkimui, vidurys, nepalankus. Ruožas labai platus, nes ateities kainos yra prielaidos.
- **Palyginimas**: pigiausias skelbiamas tik kai jo blogas atvejis pigesnis už visų kitų palankų.

## Kur nukrypau nuo vadovo duomenų
- `renovacija_imoka`: viršutinė riba 3,5 €/m² (vadovo 3,05), nes naujame APVA kvietime po 5 metų palūkanos 3 % + Euribor. Veikia tik suplanuotą arba nežinomos įmokos renovaciją.
- **Suplanuota renovacija** prasideda po 1–3 metų, ne iš karto, ir po jos šildymas pinga. Pradžios data šildymo ir įmokų eilutėse ta pati.
- `banko_mokestis_min`: 0–200 €, nes dalis bankų sutarties mokesčio neima.

## Ko vadovo taisyklės nenustato ir ką pasirinkau
- **Draudimas, notaro projektas, susidėvėjimas per 10 ar 20 metų, sienų šiltinimas** nėra „Iš viso“ dalis. Jie rodomi greta, bloke „Dar gali prisidėti“, kad suma sutaptų su taisyklėmis, bet žmogus tikras išlaidas matytų.
- **Būklė nežinoma**: blogas galas yra vienas kapitalinis remontas. Elektra, vamzdžiai ir vonia jau jame, antrą kartą nepridedami.
- **Klasė ir metai nežinomi**: šildymas nuo naujo iki seno namo. Žinomi seni metai ar medinės sienos: senas namas. Medinis namas nuo 2014 m. skaičiuojamas kaip naujas.
- **Šildymo būdas nežinomas**: bute imame centrinį, name nuo pigiausio iki brangiausio.
- **Atskiras namas** šilumos naudoja 1–1,3 karto daugiau už daugiabutį (prielaida). Taisyklės sako prašyti tikros sumos, todėl ją prašome įrašyti.
- **Namui** skaičiuojami 2 registruojami objektai: namas ir sklypas.
- **Euribor** per visą laikotarpį laikomas pastoviu (3,156 %), kaip taisyklėse. Kas būtų pakilus, rodo atskira lentelė.

- **Radinio apimtis.** Smulkus radinys nebevirsta viso darbo kaina. „Smulku“: į sumą nededama nieko, nes tokios kainos neturime. „Keisti viską“: viso darbo kaina. „Nežinau“: nuo 0 iki viso darbo.
- **Apžiūroje „Gerai“** pašalina to daikto keitimą iš remonto.
- **NT mokestis** skaičiuojamas nuo skelbimo kainos, kol žmogus neįrašo mokestinės vertės (prielaida). Rodomas prie „Dar gali prisidėti“.
- **Skelbimo skaitytuvas nespėja.** Jei tekstas leidžia du atsakymus (PVM, „156/112 kv. m“, „reikia remonto“, „vietinės nuotekos“), laukas lieka tuščias ir programa klausia.

## Nuosavas namas
- **Namo ir sklypo išlaidos** yra atskira tikrosios kainos dalis: vanduo, nuotekos, matavimai, užbaigimo dokumentai, rūsio drenažas (tik radus drėgmę), patikros prieš perkant (kartu vandens tyrimas ir kaminkrėtys). Nežinoma reiškia nuo 0 iki viso darbo.
- **Septikas ar gręžinys** savaime nėra trūkumas: palankus galas 0 €, blogas naujas įrenginys. Septiko tuštinimas 1–6 kartus per metus yra prielaida.
- **Pamatų plyšiai, kaminas, servituto nebuvimas** yra „sustokite“ be kainos: sumos neišgalvojame.
- **Matavimai.** Mieste parduodant reikia tikslių ribų koordinačių, kaime ir soduose tik patariama. Todėl skaičiuojame išlaidas, bet nesakome, kad pirkti negalima.
- **Perkama namo dalis.** Plotą ir sklypą prašome rašyti savo dalies, patys nedaliname.
- **Karkasinis butas** tikrinamas kaip nauja statyba (betoninis karkasas), karkasinis namas kaip medinis karkasas.
- **Pastato tipas** atpažįstamas iš savų piešinių, ne nuotraukų. Neatpažinus paliekame „Nežinau“ ir siunčiame prie registro išrašo eilutės „Sienos“.
- **„Prieš sprendžiant“** rodo iki trijų dalykų: pavojingas radinys, bankas ar įnašas, tada klausimas, kuris labiausiai platina ruožą. Pirkti ar nepirkti nesakoma.

## Derybos, pora, po pirkimo (14:40 kartelė)
- **Neaiški apimtis į pasiūlymą neįeina.** Kol žmogus neatsakė „Smulku“ ar „Keisti viską“, žinutėje tai klausimas be eurų. „Kaina“ ekrane tas pats radinys lieka ruožu nuo 0.
- **Šešios pardavėjo frazės** yra mūsų parinktos kaip dažnos, statistikos apie jas neturime. Programoje jos vadinamos dažnomis, ne dažniausiomis.
- **Repeticijoje rinkos teiginių nėra.** Brangiau ar pigiau už kitus sakoma tik kai žmogus pats įrašė bent tris panašius skelbimus ir skirtumas ne mažesnis kaip 3 %.
- **Dviese: balų ir laimėtojo nerodome.** Vienas „ne“ prie būtino dalyko gali nusverti kelis „taip“. Ribos (3 kambariai, 60 m², 2000 metai, klasė C) yra mūsų pasirinkimas.
- **Poros kode** yra tik atsakymai ir didžiausia suma, vardo nėra. Tai ne šifras: kas turi kodą, gali jį perskaityti.
- **Po pirkimo** rodome tik terminus, kuriuos radome šaltinyje. Kur termino nėra (vanduo, šildymas, bendrija, apėjimas dar kartą), data yra mūsų patarimas. Darbo dienos skaičiuojamos be švenčių.
- **Nerodome, nes nepatikrinta:** ar balkono stiklinimui reikia leidimo (2026-11-01 keitėsi įstatymas), ką daryti su neregistruotu gręžiniu po 2026-07-31, ar pardavėjas gali pasilikti avansą, ar smalkių jutiklis privalomas.
- **Remonto eilė** (sauga, vanduo iš lauko, langai, vamzdžiai, šildymas, vonia, apdaila) yra bendra praktika, ne reikalavimas.
- **Jautrumo sakinys**: parduodant po 5 metų laikome, kad remontas kainos nepakelia, o pajamų mokesčio nėra (prielaida, kad žmogus čia gyveno).
- **Lūžio nuoma**: rinkos prielaidos vidurinės, o ruožą sudaro tik šio būsto neaiškumai (remontas, išlaidos, mokesčiai). Taip pirmas sakinys lieka naudingas, o visas ruožas matomas žemiau.
- **Greito režimo metų grupės** imamos palankiu ir blogu galu: 1960–1992 reiškia nuo 1960 iki 1992 m. namo.

- **Kada sumos nesiūlome.** Jei rasti darbai blogu atveju kainuotų 90 % prašomos kainos ar daugiau, atimti jų nebeprasminga: prašome paaiškinti kainą ir gauti sąmatą. Riba 90 % yra mūsų pasirinkimas.
- **Didelio buto nuoma.** Šaltinyje daugiausia trys kambariai. Didesniam butui viršutinę ribą keliame iki 4 % kainos per metus (ta pati prielaida `nuomos_graza`).
- **Mikrorajonas be miesto**: miesto nespėjame, tik pasiūlome, kur toks rajonas yra.

- **Naujo namo šiluma 35–60 kWh/m².** Vadovo pavyzdžiai skaičiuoti su 40–67. Testuose formulę tikriname su vadovo ruožu, o programoje imame auditą (šilumos tiekėjų asociacija). Todėl B02 ir B03 šildymas programoje šiek tiek mažesnis nei vadovo lentelėje.
- **Septikas ir duobė atskirai.** Septikas tuštinamas 1–2, duobė be nutekėjimo 6–12 kartų per metus. Abu dažniai yra prielaida, paremta viena įmone.
- **Savininko žodis.** „Keista 2019 m.“ keitimą iš kainos išima, bet klausimuose ir PDF lieka „savininko žodžiais, parodykite sąskaitą“. Be metų nieko nekeičiame. Jei patys pamatėte blogai, tai svarbiau už žodžius.
- **Vedlys neklausia du kartus.** Einama prie kitos neatsakytos vietos į priekį, praleistos primenamos pabaigoje, o ne grąžinama automatiškai: kitaip „Praleisti“ suktųsi ratu.
- **Žinutė broliui vietoj bendros nuorodos.** Serverio nėra, todėl kitas žmogus gauna klausimus žinute ir atsako „1 gerai, 2 blogai“. Atsakymą įklijuojate patys.
- **„Dviese“ biudžetas** yra savi pinigai be paskolos: su jais lyginame įnašą, pirkimo išlaidas ir remontą.
- **Meistro ataskaitoje mūsų kainų nėra**, tik jo paties sąmatos. Kitaip atrodytų, kad jas patvirtino meistras.
- **Marža** per auditą antrą kartą nepatikrinta, palikome ankstesnę.

## Ką radome, bet palikome
- Energinė klasė „Nežinau“ spėjama pagal statybos metus.
- Būklės „Nežinau“ palankus galas lieka mažas: to reikalauja vadovo kontrolinis pavyzdys.
- Sienų šiltinimas nežinant į sumą neįeina, jis rodomas prie „Dar gali prisidėti“.
- Dalis namo piešinių (latakai, stogas iš lauko) supaprastinti.

## Duomenys ir privatumas
- Viso eksporto faile yra pajamos (kad rezultatai sutaptų), apie tai parašyta prie mygtuko. **Vieno būsto** faile pajamų ir kitų paskolų nėra, nes jis skirtas siųsti.
- PDF meistrui: be kainos ir pinigų. PDF šeimai: pajamos tik pažymėjus.
- Nuotraukos sumažinamos iki 1400 px, kartu dingsta vietos (GPS) duomenys.
- Importas tikrina kiekvieną lauką ir įrašo viena operacija: arba viskas, arba nieko.

## Vėlesni sprendimai (po 16:00)
- Neaiškaus kito žmogaus atsakymo („11 rūsy drėgna“) nespėjame: rodome ir prašome pažymėti ranka.
- Vieno būsto faile lieka pradinis įnašas (nuo jo priklauso sumos), bet nėra pajamų, kitų paskolų ir santaupų. Kliento būsto faile finansų nėra visai.
- PDF šrifte nesant raidės (pvz., kirilicos), ji perrašoma lotyniškai arba keičiama „?“, o ne tyliai dingsta.
- Nekilnojamojo turto mokestis 90 dienų plane rodomas už pirmus metus, kuriais jau esate savininkas.
- „Ar užteks savų pinigų“ žalia tik tada, kai užtenka ir remontui blogu atveju.
- Apžiūros išvadai reikia pamatyti 70 % būtiniausių vietų. Ta pati riba galioja apžiūrai, deryboms, palyginimui ir PDF; žalia spalva tik pamačius visas.
- Triukšmo, parkavimo ir skelbimų laiptinėje meistras nepataiso, todėl sąmatos jiems neprašome.
- Dalyvio mokestį (10 %) rodome tik prie antstolio varžytynių. Kitų aukcionų taisyklių nežinome.
- Apie tai, ar nuomos sutartis lieka galioti pirkėjui, nieko neteigiame: šaltinio neturime.
- Nuotėkio relė atskirai neskaičiuojama, kai skaičiuojama visa elektra.
- Meistro sąmata darbui, kuris įeina į bendrą remontą, pakeičia mūsų ruožą, bet sunkesnis remontas niekada nepigesnis už lengvesnį su ta sąmata.
- Bendrijos skola nuomos palyginime yra vienkartinė, kaip notaro išlaidos.
- Blogos duobės atveju skaičiuojame ir naują valymo įrenginį, ir duobės tuštinimą: nežinome, kada pakeisite. Tai ruožą pakelia, todėl prie eilutės tai parašyta.
- Neįrašius miesto imama šalies vidutinė šilumos kaina. Kaune ar Klaipėdoje ji kitokia, todėl miestą verta įrašyti.
- Kaupiamosios įmokos didėjimo į sumą nededame, nes namo būklės nežinome.

## Nuosprendis, dalinimasis, naujas butas (po 16:55)
- **Nuosprendis niekada nesako „pirkite“ ar „nepirkite“.** Jis sako, ar jau galima siūlyti kainą ir kiek. „Drąsiai“ parašo tik tada, kai radiniai turi kainą, pavojingos vietos pamatytos, paskola ar savi pinigai patikrinti ir yra bent trys panašūs skelbimai.
- **Stabdo prieš kainą:** areštas, varžytynės, bankrotas, uzufruktas, dalis, neužbaigta statyba, kelias be servituto ir bet koks pavojingas radinys, net jei jam įrašyta sąmata. Areštui ar daliai pardavėjo žodžio neužtenka: reikia pažymėti, kad gautas registro išrašas.
- **Ar brangoka, sprendžia tik žmogaus surasti skelbimai.** Reikia bent trijų, ir brangiausias negali būti daugiau kaip 1,6 karto brangesnis už pigiausią. Ribos 3 %, 15 % ir 25 % yra mūsų pasirinkimas.
- **Banko vertinimas mažesnis už kainą** riboja siūlomą sumą.
- **Mažesnė ruožo suma nėra pažadas.** Po rezultatu ir prieš siūlymą rodome iki penkių sąlygų, kada ji teisinga, ir kiek kainuotų, jei ne.
- **Naujas butas:** dalinė apdaila arba namui ne daugiau kaip dveji metai. Defektų į pirkėjo išlaidas nedėjome, nes juos taiso statytojas. Parkavimą ir sandėliuką skaičiuojame tik pasakius, kad pirksite: nežinomus parodome kaip neįtrauktus. Parkavimo ruožą turime tik Vilniui, sandėliuko kainos nerado niekur.
- **Garantija** 5, 10 ir 20 metų skaičiuojama nuo darbų perdavimo užsakovui, ne nuo jūsų pirkimo (Civilinio kodekso 6.698 str.). Treji metai yra tik statytojo finansinis užtikrinimas (Statybos įstatymo 41 str.).
- **Viena taisyklė visiems ekranams.** Derybos, žinutė pardavėjui, repeticija ir PDF siūlomą sumą ima tik per nuosprendį (`leistina`). Jei sakinys sako „nesiūlykite“, sumos nėra niekur.
- **Pavojingam radiniui sąmatos neužtenka.** Reikia dar pažymėti, kad specialistas raštu patvirtino, jog sutvarkius bus saugu. Programa to rašto netikrina.
- **Pardavėjo žodžių nespėliojame.** Stabdantį pavojų (areštas, bankrotas, uzufruktas ir kt.) nuima tik paties žmogaus pasirinkimas „Išspręsta“, o registro dalykams dar ir pažymėtas gautas išrašas. Bandėme suprasti atsakymo tekstą, bet „arešto nėra, bet hipoteka yra“ stabdį nuimdavo, todėl to atsisakėme.
- **Įprasta hipoteka** nėra aklavietė: pasirinkus „Tik banko hipoteka“ ir pažymėjus išrašą bei pardavėjo banko sutikimą, siūlyti galima, bet sakinys primena mokėti tik notaro sutartyje aprašyta tvarka. Šią taisyklę turi peržiūrėti teisininkas.
- **Banko vertinimas** yra viršutinė riba, trūkumų iš jo antrą kartą neatimame, nes vertintojas būstą matė. Jei riba mažesnė nei 35 % kainos, sumos nesakome.
- **Nuorodoje nėra:** pavadinimo ir gatvės (jei nepažymėta), pajamų, santaupų, pastabų, nuotraukų, skelbimo teksto. Pavojaus ženklai keliauja vardais, kad gavėjui nuosprendis nesušvelnėtų. Įnašas ir paskolos sąlygos yra, nes be jų sumos nesutaptų. Siunčiame ir tai, kurie pavojai jau išsiaiškinti, bet ne pačius atsakymus.
- **Kainos istorija:** taisymas per 10 minučių laikomas tikslinimu, vėlesnis – pasikeitusia kaina. Rodome 14 dienų.

## Abejonės, kurias verta patikrinti žmogui
- Dalis oficialių svetainių (LB, Registrų centras, Vyriausybė) automatinį skaitymą atmetė, todėl kai kurie įkainiai paremti antriniais šaltiniais ar paieškos ištrauka (laukas `skaityta` faile `data/ikainiai.json`). Prieš viešą paleidimą verta sutikrinti su originalu.
- Dokumentų kainos (registro išrašas apie 2,64 €, kadastro lapas 1,45–2,90 €) ir apžiūros patarimai yra tekste, ne įkainių lentelėje.
- Apžiūros patarimai yra bendra praktika. Statybų specialistas jų neperžiūrėjo.
