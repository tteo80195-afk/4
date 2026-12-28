# UŽDUOTYS: „Ar verta pirkti?“

Rašo projekto vadovas. Code sesija skaito šį failą po kiekvieno darbo (`git fetch origin uzduotys && git show origin/uzduotys:UZDUOTYS.md`)
ir savo eigą rašo į EIGA.md savo šakoje. Duomenys su šaltiniais: aplankas `DUOMENYS` šakoje `uzduotys`.
Būsenos: NEATLIKTA · DAROMA · PATIKRINTI (Code sako, kad baigė) · ATLIKTA (patikrinau pats) · GRĄŽINTA (rasta klaida).
Būseną ATLIKTA rašau tik aš, po savo patikros.

Atnaujinta: 2026-12-28 17:44 (Vilnius), baigiamoji patikra. Tikrinta Code versija 4dcc536 (švari kopija, viskas nuo nulio)

## Bendros taisyklės (galioja visoms užduotims)
- Kiekvienas skaičius rodomas intervalu nuo–iki, su šaltiniu ir data; jei šaltinio nėra, matoma žyma „prielaida“.
- Kiekviename rezultato ekrane ir kiekviename PDF puslapyje: „Tai ne turto vertinimas ir ne finansinė konsultacija“.
- Jokio skelbimų svetainių skaitymo: tik žmogaus įklijuotas tekstas.
- Vieša repozicija: jokių raktų, asmens duomenų, tikrų adresų testuose.
- Pirma veikia pagrindinės funkcijos, tik tada papuošimai.

---

## 1. Tikroji kaina per 10 ir 20 metų, su atskiriamomis dalimis
**Kodėl svarbu:** tai pagrindinis programos pažadas. Pirkėjas lygina skelbimo kainas, o skirtumą padaro šildymas, remontas ir renovacija.
**Ką padaryti:** suma = kaina + sandorio išlaidos + būtinas remontas + šildymas per N metų + bendrija ir kaupimas per N metų + renovacijos įmokos per N metų + paskolos palūkanos per N metų (jei perkama su paskola). Paskolos grąžinamos dalies antrą kartą NEPRIDĖTI (ji jau kainoje). Kiekviena dalis atskira eilute, nuo–iki. Kainų augimas – aiški prielaida, kurią žmogus gali pakeisti: suma = C × ((1+g)^N − 1)/g, kai g = 0, tai C × N.
Formulės ir trys pavyzdžiai su atsakymais: `DUOMENYS/05-skaiciavimo-taisykles.md`, įkainiai: `DUOMENYS/ikainiai.json` (galima kopijuoti tiesiai).
**Kaip tikrinsiu:** 10 skirtingų būstų suskaičiuosiu atskirai (3 paskelbti, 7 ne); kiekviena eilutė ir bendra suma turi sutapti 1 € tikslumu abiejuose intervalo galuose. Dvigubo skaičiavimo (paskolos kūnas, renovacija bendrijos mokestyje) – nulis.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – 10 iš 10 būstų sutapo su mano skaičiavimu 1 € tikslumu (10 ir 20 m., abu galai)

## 2. Paskolos testas pagal NUO 2026-08-01 galiojančias taisykles
**Kodėl svarbu:** beveik visi straipsniai ir skaičiuoklės dar rodo seną 40 % taisyklę. Su ja programa žmogui pasakytų neteisingą didžiausią paskolą.
**Ką padaryti:** skaičiai iš `DUOMENYS/02-paskola.md`. DSTI ≤ 50 %, naujos paskolos įmoka skaičiuojama su max(6 %, tikroji norma), kitos paskolos – tikra įmoka. Įnašas 10 / 15 / 30 % pagal aiškius klausimus („ar turite arba per 5 metus turėjote bet kokio NT, net garažą?“, tas pats bendraskoliui). Įnašas nuo mažesnės iš kainos ir vertinimo. Terminas iki 30 m. Atskirai rodyti tikrą įmoką šiandien ir su Euribor +1, +2, +3 p. p., ir kiek pinigų lieka gyventi.
**Kaip tikrinsiu:** 100 000 €, 30 m., 6 %: įmoka 599,55 €. Pajamos 2 000 €, kitų paskolų 200 €, 30 m.: didžiausia nauja įmoka 800 €, didžiausia paskola 133 433 € (±1 €). Programoje niekur nelieka 40 % kaip galiojančios ribos.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – abu kontroliniai skaičiai ir palūkanų eilutės sutampa

## 3. Apžiūros vedlys telefonui, pagal pastato tipą
**Kodėl svarbu:** žmogus stovi bute 20 minučių, šalia pardavėjas, viena ranka laiko telefoną. Jei vedlys lėtas ar ilgas, jo niekas nenaudos.
**Ką padaryti:** 5 tipai: blokinis 1960–1990, mūrinis, karkasinis, senas medinis, nauja statyba. Vienas klausimas ekrane, dideli mygtukai „Gerai / Blogai / Nematau / Praleisti“, trumpas „kur žiūrėti“ ir „ką tai reiškia“, nuotrauka ir pastaba vietoje. Turinys: `DUOMENYS/04-apziura-bledos.md`. Maršrutas pagal kambarius (laiptinė → virtuvė → vonia → kambariai → rūsys/stogas), ne pagal temas. Būsena išlieka uždarius naršyklę. „Nematau“ nėra „gerai“: patenka į neišsiaiškintų sąrašą ir į klausimus pardavėjui.
**Kaip tikrinsiu:** 390×844, viena ranka: nuo „Pradėti apžiūrą“ iki pirmo atsakymo ≤ 2 paspaudimai; mygtukai ≥ 48 px; būtiniausi punktai per ≤ 15 min.; perkrovus puslapį tęsiama nuo tos pačios vietos; veikia išjungus internetą.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – perėjau du kelius (blokinis 11 vietų, medinis 21): slinkti nereikia, dvigubas bakstelėjimas neperšoka, grįžus tęsia; liko 22 ir 23 užduotys

## 4. Būsto duomenų eksportas ir importas (JSON)
**Kodėl svarbu:** žmogus nepraras duomenų pakeitęs telefoną, o aš galėsiu įkelti 10 kontrolinių būstų ir lyginti be rankinio vedimo klaidų.
**Ką padaryti:** vieno būsto ir visų būstų eksportas į failą, importas atgal; versijos laukas; sugadintas failas – aiškus lietuviškas pranešimas, esami duomenys nepaliečiami. Eksporte ir rezultatai (kiekviena eilutė nuo–iki).
**Kaip tikrinsiu:** eksportas → išvalyta saugykla → importas → rezultatai identiški; įkeliu tuščią, sugadintą ir svetimą failą – programa nelūžta.
**Svarba:** 2 · **Būsena:** ATLIKTA – 10 importų ir eksportų per naršyklę, sugadintas failas atmetamas

## 5. Kiek siūlyti: su pagrindimu, ne magišku skaičiumi
**Kodėl svarbu:** derybose reikia argumentų, kuriuos gali parodyti pardavėjui.
**Ką padaryti:** pasiūlymo intervalas = prašoma kaina minus tik tie radiniai, kurie nustatyti apžiūroje ir kainuoja virš įprasto nusidėvėjimo; kiekvienas argumentas su suma nuo–iki, nuotrauka (jei yra) ir šaltiniu. Paruoštas mandagus tekstas pardavėjui. Jei radinių nėra, sąžiningai parašyti, kad pagrindo nuolaidai programa nerado. Neteigti, kad žinoma rinkos kaina.
**Kaip tikrinsiu:** būstas be radinių → nuolaida 0 su paaiškinimu; būstas su 3 radiniais → suma lygi radinių sumai; tekste nėra nė vieno skaičiaus, kurio nėra ekrane.
**Svarba:** 2 · **Būsena:** ATLIKTA – klaidos ištaisytos (9 užduotis); liko 16 užduotis

## 6. Klausimai pardavėjui ir dokumentų sąrašas
**Kodėl svarbu:** brangiausios klaidos būna dokumentuose (areštas, neįteisintas perplanavimas, bendrijos skola), ne sienose.
**Ką padaryti:** turinys `DUOMENYS/06-dokumentai-klausimai.md`; klausimai pagal pastato tipą ir pagal tai, kas apžiūroje liko „Nematau“ ar „Blogai“. Dokumentų sąrašas su „ko ieškoti“ ir „kas išduoda“. Nukopijuoti viską vienu paspaudimu į žinutę.
**Kaip tikrinsiu:** du būstai (naujas butas ir senas medinis namas) duoda skirtingus sąrašus; apžiūroje pažymėtas „Nematau“ atsiranda klausimuose.
**Svarba:** 2 · **Būsena:** ATLIKTA – „Nematau“ patenka į klausimus

## 7. Kelių būstų palyginimas
**Kodėl svarbu:** pirkėjas beveik visada renkasi iš 2–5 variantų.
**Ką padaryti:** iki 5 būstų greta: tikroji kaina 10 ir 20 m., už m², mėnesio išlaidos, būtinas remontas, neišsiaiškinti dalykai. Jei intervalai persidengia, neskelbti „laimėtojo“, o parašyti, kad skirtumas neaiškus ir ko trūksta.
**Kaip tikrinsiu:** 3 būstai telefone skaitomi be horizontalaus puslapio slinkimo (lentelės vidus gali slinktis); persidengiančių intervalų atvejis – nėra klaidingo laimėtojo.
**Svarba:** 2 · **Būsena:** ATLIKTA – persidengus laimėtojo neskelbia; pagerinimas telefone 13 užduotyje

## 8. PDF ataskaita
**Kodėl svarbu:** ją rodys šeimai, meistrui, bankui.
**Ką padaryti:** lietuviškos raidės, tekstas pažymimas ir ieškomas, šaltinių sąrašas su datomis, atsakomybės ribojimas kiekviename puslapyje, nuotraukos su radiniais.
**Kaip tikrinsiu:** atidarysiu ir peržiūrėsiu kiekvieną puslapį; „ąčęėįšųūž“ ištraukiama kaip tekstas; skaičiai lygūs ekrano skaičiams; ≤ 5 MB su 10 nuotraukų.
**Svarba:** 2 · **Būsena:** ATLIKTA

## 9. KLAIDA: smulkus radinys virsta viso darbo kaina
**Kodėl svarbu:** pardavėjas tokį argumentą sugriaus per minutę ir žmogus praras pasitikėjimą visu sąrašu. Tai nesąžininga ir pardavėjui.
**Rasta (50 m² butas, 60 000 €, būklė „tvarkingas“):** vien „nėra nuotėkio relės“ → siūlo nuleisti 1 400–3 500 € (visa elektros instaliacija), nors relės įrengimas kainuoja dešimtis eurų. Vien „langas pučia“ → 900–2 520 € (visų langų keitimas), nors dažnai užtenka sureguliuoti. Ta pati problema: silpnas karštas vanduo → visi vamzdžiai, juodos siūlės → visa vonia.
**Ką padaryti:** kiekvienam punktui nurodyti darbo apimtį. Radus „blogai“, paklausti vieno papildomo dalyko: „Smulku / Keisti viską / Nežinau“ (vienas paspaudimas, galima praleisti). Smulku → smulkaus darbo kaina arba „kainos neturime“; keisti viską → dabartinė kaina; nežinau → nuo smulkaus iki viso. Relei įkainis `nuotekio_rele` (40–150 €). Langų reguliavimo kainos šaltinio neradau: rodyti „be kainos“. Tas pats turi galioti ir tikrajai kainai.
**Kaip tikrinsiu:** tik `nuotekio_rele` blogai → nuolaida ne didesnė kaip 150 €; tik `langai` + „Smulku“ → 0 € ir „be kainos“; tik `skydelis` + „Keisti viską“ → kaip dabar; žinutėje pardavėjui suma lygi ekrano sumai.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – relė 40–150 €, langai „Smulku“ 0 € be kainos, skydelis „Keisti viską“ kaip anksčiau

## 10. KLAIDA: skelbimo skaitytuvas praleidžia dalykus, kurie keičia kainą dešimtimis tūkstančių
**Kodėl svarbu:** pirmas įspūdis. Jei kaina paimta neteisinga, neteisinga viskas toliau.
**Rasta (mano išgalvoti tekstai):**
| Tekstas | Dabar | Turi būti |
|---|---|---|
| „Kaina nuo 164 900 Eur + PVM. Parkavimo vieta 12 000 Eur“ | 164 900, jokio įspėjimo | klausti „Ar prie kainos reikia pridėti PVM?“, rodyti 199 529 €; įspėti, kad kaina „nuo“ ir parkavimas atskirai |
| „Kaina sumažinta! Buvo 178 000 €, dabar 165 000 €“ | paima SENĄ 178 000 | 165 000 ir signalas, kad kaina jau mažinta |
| „mūrinis, 1958 m., 2/4 aukštas“; „1932 m., medinis“ | metų neranda | 1958; 1932 |
| „medinis, apkaltas lentelėmis“, „malkinis šildymas“ | sienų ir šildymo neranda | medinis, kietas kuras |
| „2k butas“, „5/5“, „4 a. iš 5“ | neranda | 2 kamb.; 5 iš 5; 4 iš 5 |
| „Reikia remonto“ | kosmetinis (pats pigiausias) | „Nežinau“ arba paklausti: skelbimas slepia apimtį, negalima spėti pigiausio |
**Kaip tikrinsiu:** šie 6 tekstai ir dar 10 naujų, kurių iš anksto neskelbsiu; neteisingai paimtų kainų – 0; neaiškų dalyką geriau palikti tuščią.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – 4 pakartoti ir 10 naujų tekstų: neteisingų kainų 0, neaiškūs dalykai paklausiami; smulkmenos 19 užduotyje

## 11. KLAIDA: „sustok“ ir kaina tuo pačiu metu PDF ataskaitoje
**Kodėl svarbu:** žinutė pardavėjui, radus pavojingą trūkumą, teisingai kainos nesiūlo, o PDF tame pačiame būste didelėmis raidėmis rašo „85 500–87 500 €“. Šeima pamatys tik skaičių.
**Ką padaryti:** kol yra 🔴 radinys be sąmatos, PDF ir derybų ekrane vietoj didelio skaičiaus – „Kainos dar nesiūlykite“, o žinomų trūkumų suma mažesnė, žemiau ir su paaiškinimu.
**Kaip tikrinsiu:** pavyzdinis būstas su „trupantis balkonas“: PDF tekste nėra pasiūlymo intervalo kaip antraštės; įrašius sąmatą – atsiranda.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – ekrane ir PDF kainos nebesiūlo

## 12. Atsakymas į programos pavadinimą per 10 sekundžių
**Kodėl svarbu:** programa vadinasi „Ar verta pirkti?“, bet atidarius būstą atsakymo nėra: 3 000 px slinkimo telefone, 10 ir 20 metų suma apačioje.
**Ką padaryti:** kainos ekrano viršuje vienas blokas: tikroji pirkimo kaina, suma per 10 metų, mėnesio išlaidos, ir „Prieš sprendžiant“ – iki 3 svarbiausių dalykų pagal svarbą (🔴 radinys, bankas neduotų, įnašo trūksta, didžiausią ruožo dalį sukuriantis nežinomas dalykas). Kiekvienas su mygtuku, kur tai sutvarkyti. NESAKYTI „pirkite“ ar „nepirkite“: tai būtų konsultacija.
**Kaip tikrinsiu:** 390×844 be slinkimo matosi visi keturi dalykai; trys skirtingi būstai duoda skirtingus „Prieš sprendžiant“; nėra žodžių „rekomenduojame pirkti“.
**Svarba:** 2 · **Būsena:** ATLIKTA – viskas telpa pirmame ekrane, „Prieš sprendžiant“ skiriasi pagal būstą

## 13. Palyginimas telefone: trečias būstas pasislėpęs
**Kodėl svarbu:** 390 px lentelė rodo pusantro būsto, o tai, kad ji slenka, nematyti. Skaičiai nukerpami viduryje („143 000“ atrodo kaip visa kaina).
**Ką padaryti:** telefone – kiekvienai eilutei būstai vienas po kitu, arba pririštas pirmas stulpelis ir aiškus slinkimo ženklas; nukirptų skaičių neturi būti.
**Kaip tikrinsiu:** 3 ir 5 būstai, 360 ir 390 px: nė vienas skaičius nenukirptas pradinėje padėtyje.
**Svarba:** 2 · **Būsena:** ATLIKTA – nukirptų skaičių nematau

## 14. NT mokestis: šaltinis rastas
**Kodėl svarbu:** nuo 2026 m. antras būstas apmokestinamas jau nuo 50 000 €, daug pirkėjų to nežino.
**Ką padaryti:** klausimas „Ar čia deklaruosite gyvenamąją vietą?“. Taip ir vertė iki 450 000 € → 0 €. Ne → laipsniai iš `nt_mokestis_kitas`. Rodyti prie „Dar gali prisidėti“, nes mokestinė vertė nėra kaina: imti kainą kaip prielaidą, leisti įrašyti tikrą.
**Kaip tikrinsiu:** 120 000 €, nedeklaruota: (120 000 − 50 000) × 0,2 % = 140 € per metus. 300 000 €, nedeklaruota: 300 + 400 = 700 €. 500 000 €, deklaruota, 0,1 %: 50 €.
**Svarba:** 3 · **Būsena:** ATLIKTA – 140, 700 ir 50 € per metus sutampa

## 15. Netikras tikslumas
**Kodėl svarbu:** visur skaičiai apvalinti, bet „Didžiausia paskola 178 467 €“ atrodo kaip banko pažadas.
**Ką padaryti:** apvalinti žemyn iki 1 000 € ir parašyti „apie … , galutinai sprendžia bankas“; tikslus skaičius – tik paaiškinime. Greta parodyti didžiausią būsto kainą su turimu įnašu.
**Kaip tikrinsiu:** pajamos 2 000 €, kitos įmokos 200 €, 30 m.: rodo „apie 133 000 €“, paaiškinime 133 433 €.
**Svarba:** 3 · **Būsena:** ATLIKTA

## 16. Žinutė pardavėjui prašo didžiausios nuolaidos už tai, ko pats pirkėjas nežino
**Kodėl svarbu:** pardavėjas perskaitys „iki 9 000 €“ ir supras, kad skaičius iš oro. Rimtas argumentas virsta blefu.
**Rasta:** pavyzdinis būstas 89 000 €: vonia ir elektra pažymėtos „Blogai“, apimtis neatsakyta. Programa siūlo rašyti 76 500 € (atima abu maksimumus) ir teigia „radome darbų, kuriuos TEKS atlikti“.
**Ką padaryti:** jei bent vieno radinio apimtis nežinoma, prieš žinutę paklausti „Smulku / Keisti viską“ čia pat (ne siųsti atgal į apžiūrą). Neatsakius – numatytasis pasiūlymas skaičiuojamas tik iš patvirtintų radinių, o nežinomi žinutėje eina kaip klausimas („norėtume pasitikslinti, ar…“), be eurų.
**Kaip tikrinsiu:** tas pats būstas be atsakymų → žinutėje nėra „iki“ ir nėra 76 500; abu „Keisti viską“ → suma ir žinutė sutampa; vienas patvirtintas, kitas ne → atimtas tik patvirtintas.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – neatsakius sumos nėra, žinutėje tik klausimai

## 17. Įkainiai su galiojimo data: po keturių dienų dalis pasens
**Kodėl svarbu:** 2027-01-01 dujos šildymui brangsta nuo 0,69 iki 0,95–1,01 €/m³, visuomeninė elektra nuo 24 iki 29,5 ct. Programa tyliai rodys senus skaičius kaip šių dienų.
**Ką padaryti:** (a) įkainiui neprivalomi laukai `galiojaNuo`, `galiojaIki`; programa pati paima galiojantį šiandien; (b) mėnesio išlaidos skaičiuojamos pagal šiandien galiojančią kainą, ilgas laikotarpis gali turėti platesnį ruožą, bet pastaba turi pasakyti, kodėl; (c) jei įkainis senesnis nei 6 mėn. (Euribor – 1 mėn.), prie jo matoma „patikrinta prieš N mėn., pasitikslinkite“. Duomenys: `dujos_m3_dabar`, `dujos_m3_2027`, `elektra_2027`. 1 m³ dujų ≈ 10,5 kWh.
**Kaip tikrinsiu:** pakeisiu naršyklės datą į 2026-12-30, 2027-01-02 ir 2027-09-01: dujinio namo mėnesio suma turi pasikeisti sausio 1 d., o rugsėjį atsirasti pasenimo žyma.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – sausio 1 d. dujinio namo mėnuo 150–360 → 170–410 €, rugsėjį atsiranda žyma

## 18. „Pirkti ar nuomotis“: ruožas toks platus, kad nieko nesako
**Kodėl svarbu:** „nuo −74 000 iki 133 000 €“ – teisingas, bet nenaudingas atsakymas. „Palankiu atveju nuo 1 metų“ skamba kaip pažadas.
**Ką padaryti:** pirma eilutė – lūžio nuoma: „Pirkti apsimoka, jei panašus būstas nuomojamas brangiau nei X–Y € per mėn.“ (vidurinės prielaidos, 10 m.). Tada trys svarbiausios prielaidos su slankikliu čia pat. Ruožas lieka žemiau.
**Kaip tikrinsiu:** įrašius nuomą, lygią lūžio reikšmei, vidurinis rezultatas yra 0 ± 500 €; brangesnė nuoma visada gerina pirkimą.
**Svarba:** 2 · **Būsena:** ATLIKTA – lūžio nuomą atskirai suskaičiavau 3 būstams: 448,8 / 453,9 / 417,2 €, sutampa

## 19. Skelbimo skaitytuvo smulkmenos
**Rasta:** „Nuomojamas … 650 eur/mėn.“ – tyliai perkelia kaip parduodamą butą: turi pasakyti „Tai nuomos skelbimas“; „blokas“ (= blokinis) nesupranta; „Dainavoj“, „Naujamiestyje“ be miesto – miesto neklausia, nors nuo jo priklauso šilumos kaina; dviejų kainų skelbimas (butas 79 000, su garažu 87 000) – kaina palikta tuščia, bet nepaklausiama, kurią imti; „loftas“ turi būti butas, o „built 1978, gas heating“ galima praleisti, bet įspėti, kad tekstas ne lietuviškas.
**Kaip tikrinsiu:** šie 5 tekstai.
**Svarba:** 3 · **Būsena:** ATLIKTA iš dalies – 4 iš 5; dviejų kainų skelbimas perkeltas į 25

## 20. Viena rinkmena savininkui išbandyti be serverio
**Kodėl svarbu:** programa niekur neskelbiama, todėl projekto savininkas jos dar negali net atsidaryti.
**Ką padaryti:** `npm run viena` sukuria vieną `ar-verta-pirkti.html` (stiliai, šriftai, scenarijai viduje), kurį galima atidaryti dukart spustelėjus. README trumpai lietuviškai: kaip atidaryti kompiuteryje, ko taip atidarius nėra (diegimo į telefoną). Jei naršyklė `file://` režimu neleidžia saugyklos – aiškus įspėjimas, kad duomenys dings.
**Kaip tikrinsiu:** atidarysiu per `file://` Chromium: pavyzdys, apžiūra, PDF ir eksportas veikia; jokių užklausų į tinklą.
**Svarba:** 2 · **Būsena:** ATLIKTA – per file:// veikia, PDF atsisiunčia, duomenys išlieka, užklausų į tinklą 0

## 21. EIGA.md tvarka
**Rasta:** likę ruošinio žodžiai „KETVIRTAS“ ir „TESTAI testai“ vietoj skaičių; data 13:48, nors darbai iki 14:36.
**Kaip tikrinsiu:** skaičiai sutampa su `npx vitest run` (pas mane 197 testai).
**Svarba:** 3 · **Būsena:** ATLIKTA

## 22. KLAIDA: pasukus telefoną gulsčiai, vedlyje dingsta klausimas
**Kodėl svarbu:** fotografuojant telefonas pasukamas. Žmogus mato keturis mygtukus ir nupjautą piešinį, bet nemato, į ką atsako.
**Rasta (844×390):** klausimas yra 273–303 px aukštyje, o mygtukai prasideda ties 203 px ir jį uždengia.
**Ką padaryti:** kai aukštis < 500 px: klausimas kairėje, mygtukai dešinėje, piešinys mažas arba paslėptas.
**Kaip tikrinsiu:** 844×390 ir 740×360: klausimas ir visi 4 mygtukai matosi be slinkimo, nesikerta; tas pats su atidarytu „Blogai“ bloku (jis gali slinktis, mygtukai lieka).
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – 740×360 ir 844×390 klausimas ir mygtukai matosi

## 23. Pardavėjas veda ne ta tvarka
**Kodėl svarbu:** tikroje apžiūroje pardavėjas pirmiausia parodo svetainę, o vedlys klausia apie kiemą. Dabar iš vedlio į kitą kambarį patenkama tik baigus ir susiradus sąrašą.
**Ką padaryti:** vedlio viršuje kambario pavadinimas – mygtukas: atidaro kambarių sąrašą su „0 iš 3“ ir nukelia ten. Baigus kambarį, siūlo artimiausią nebaigtą. Praleisti kambariai nedingsta: pabaigoje primena „Kieme liko 2 vietos: pažiūrėkite išeidami“.
**Kaip tikrinsiu:** iš 1 klausimo iki vonios ≤ 2 paspaudimai; apėjus atvirkščia tvarka, atsakyti visi 11, nė vienas neklausiamas du kartus; grįžus po perkrovos – tas pats kambarys.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – iki vonios 2 paspaudimai, atvirkščia tvarka 11 iš 11

## 24. Duomenys: banko mokestis iki 0,5 %, ne 0,4 %
**Kodėl svarbu:** Citadele ir Luminor taiko 0,5 %, todėl blogas atvejis buvo per mažas.
**Ką padaryti:** `banko_mokestis` 0–0,5 %, `banko_mokestis_min` 0–200 € iš `DUOMENYS/ikainiai.json`. Mano pavyzdžiai B01–B03 faile `05-skaiciavimo-taisykles.md` jau perskaičiuoti.
**Kaip tikrinsiu:** mano 10 būstų patikra vėl sutampa 1 € tikslumu.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – sutampa 20 iš 20 būstų

## 25. Dvi kainos skelbime ir klaidingas paaiškinimas
**Rasta:** „butas ir garažas kartu už 87 000, atskirai butas 79 000, garažas 9 000“ → kaina tuščia, niekas nepaklausiama, o apie 87 000 rašoma „Ši suma mokama atskirai“. Tai netiesa: 87 000 yra bendra kaina.
**Ką padaryti:** paklausti „Ką perkate?“: tik butą 79 000 / kartu su garažu 87 000. Pasirinkus antrą, objektų skaičius = 2.
**Kaip tikrinsiu:** šis tekstas ir dar du panašūs.
**Svarba:** 2 · **Būsena:** ATLIKTA – klausia, ką perkate

## 26. Prie apžiūros patarimų – šaltinis arba sąžininga žyma
**Kodėl svarbu:** kainos turi šaltinius, o patarimai ne. Žmogus turi žinoti, kas patvirtinta tyrimais, o kas tik praktika.
**Ką padaryti:** lentelė „Šaltiniai pagal teiginį“ faile `DUOMENYS/04-apziura-bledos.md`: prie tų punktų mažas „Šaltinis“; kiti – „bendra praktika, be šaltinio“. Vedlyje tai turi netrukdyti (po „Daugiau“ ar suvestinėje), PDF – sąraše.
**Kaip tikrinsiu:** siūlės, balkonas, vainikas, šiferis turi veikiančią nuorodą; karkasiniai punktai pažymėti „be šaltinio“.
**Svarba:** 2 · **Būsena:** ATLIKTA – 4 rate pridėjau karkasinių namų, naujos statybos ir nuotekų šaltinius: perkelti, kai bus laiko

## 27. Savininkas pasako – ruožas iš karto siaurėja
**Kodėl svarbu:** apžiūroje pardavėjas pasako „elektra keista 2019“, bet vedlyje tam vietos nėra: atsakymas „Gerai“ apie skydelį nereiškia, kad laidai nauji.
**Ką padaryti:** prie elektros, vamzdžių, langų, vonios, stogo ir katilo – „Keista? Taip, kelintais / Ne / Nežino“ (praleidžiama). Atsakymas pakeičia elemento būseną ir prie jo lieka „savininko žodžiais, paprašykite sąskaitos“.
**Kaip tikrinsiu:** blokinis 1979 m.: pažymėjus, kad elektra keista 2019, elektros eilutė dingsta, o klausimuose atsiranda „paprašyti elektros darbų dokumentų“.
**Svarba:** 2 · **Būsena:** ATLIKTA

## 28. Pranešimas uždengia vedlio mygtukus
**Rasta:** juodas pranešimas („Įkelta: 1 būstas.“) kelias sekundes dengia „Nematau“ ir „Praleisti“.
**Ką padaryti:** vedlyje pranešimus rodyti viršuje arba dingti po pirmo paspaudimo.
**Kaip tikrinsiu:** ekrano nuotrauka su pranešimu vedlyje: nė vienas mygtukas neuždengtas.
**Svarba:** 3 · **Būsena:** ATLIKTA

## 29. Kaupiamoji įmoka gali padidėti 2–4 kartus
**Kodėl svarbu:** nuo 2026-07-01 blogos būklės namuose be ilgalaikio plano ji dauginama. Pirkėjas tai sužino iš pirmos sąskaitos.
**Ką padaryti:** duomenys ir formulė – `DUOMENYS/07-kaupimas-ir-2027.md`, įkainiai `kaupimas_min_2026`, `kaupimas_min_2027`. Daugiabučiui klausimas pardavėjui apie ilgalaikį planą ir būklę. Jei mokestis nežinomas ir namas senesnis nei 1993 m., prie „Dar gali prisidėti“ rodyti riziką be sudėjimo į sumą.
**Kaip tikrinsiu:** 50 m², 1975 m.: klausimas yra; rizikos eilutė iki 0,1383 × 4 × 50 − 0,1383 × 50 = 20,75 € per mėn. (su 2027 m. data); naujame name nerodoma.
**Svarba:** 2 · **Būsena:** ATLIKTA – klausimas yra, Utenos 1975 m. butui rodoma „iki 19 € per mėnesį“ (2026 m. įkainis), į sumą neįeina

## 30. Skelbimo skaitytuvas: aukcionas ir nutylėti dalykai
**Rasta (10 naujų tekstų, neteisingų kainų 0):** „Butas aukcione. Pradinė pardavimo kaina 41 300“ – nė žodžio, kad kaina kils ir kad taikomos kitos taisyklės; „Nuomojamas butas (nuoma 420 €/mėn.) parduodamas už 72 000“ – nei nuomininkų signalo, nei nuomos sumos; „bendras 71,20 (gyv. 44,1) m², namas 1968 m.“ – plotas ir metai tylia dingsta, nors turėtų bent paklausti; „bendrijos mokestis 18 eur“ nepaimtas.
**Kaip tikrinsiu:** šie 4 tekstai ir 6 nauji. Kainų klaidų vis dar 0.
**Svarba:** 2 · **Būsena:** ATLIKTA – 4 seni ir 8 nauji tekstai, neteisingų kainų 0

## 31. „Ar bankas duotų 10 %?“ – sąžiningas paaiškinimas
**Kodėl svarbu:** programa pasako „mažiausias įnašas 8 900 €“, o bankas senam ar atokiam būstui gali jo neduoti.
**Ką padaryti:** kai įnašas < 15 %, šalia sakinys: bankas žiūri į metus, klasę, baigtumą, vietą, būklę; senam ar atokiam būstui gali prašyti daugiau. Ir antras skaičius: kiek reikėtų su 15 %. Jokių išgalvotų ribų.
**Kaip tikrinsiu:** 89 000 €: matosi 8 900 € ir 13 350 €; su šaltiniu.
**Svarba:** 2 · **Būsena:** ATLIKTA – 8 900 € ir 13 350 € matosi, šaltinis yra

## 32. Prielaidų keitimas testuose be įspėjimo
**Rasta:** pakeitus `kwh_naujas` į 35–60, mano pavyzdžiai B02 ir B03 teste liko su senu ruožu 40–67. Paaiškinta, bet taip testas nebetikrina to, ką mato žmogus. Pakeitimus perėmiau, B01–B03 faile `05` jau su naujais įkainiais.
**Ką padaryti:** perkelti naujas B01–B03 reikšmes ir testuose naudoti tikrus įkainius. Toliau įkainį keisti tik kartu su įrašu AUDITAS.md (kaip ir padarei – gerai).
**Kaip tikrinsiu:** teste nebėra perrašyto `kwh_naujas`, praeina.
**Svarba:** 2 · **Būsena:** ATLIKTA – 10 iš 10 ir 10 iš 10 būstų sutampa

## 33. Užbaigimas: nuo 17:15 – tik klaidų taisymas
**Kodėl svarbu:** per 4 ratus programa išaugo kelis kartus. Paskutinę pusvalandį nauja funkcija pavojingesnė už jos nebuvimą.
**Ką padaryti:** iki 17:30: visi testai ir trijų naršyklių patikros; `ar-verta-pirkti.html` iš paskutinio kodo; EIGA.md skaičiai (dabar rašoma 399 testai, o paleidus – 452); README, kaip atsidaryti; sąžiningas neveikiančių ar neišbandytų dalykų sąrašas.
**Kaip tikrinsiu:** 17:38 paimsiu paskutinę versiją ir paleisiu viską nuo nulio; `npm run viena` failo nepakeičia.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – 900 testų, 20 iš 20 būstų, `npm run viena` failo nekeičia, README yra; išimtis – `stovint` (48)

## 34. „0 € nuolaidos“ po vieno atsakymo „Gerai“
**Kodėl svarbu:** 1975 m. butas, vedlyje vienas „Gerai“, tada „Kiek siūlyti“: dideliu šriftu „0 € nuolaidos … pagrindo prašyti nuolaidos programa nemato“. Tuo pat metu apžiūra sako „Dar per anksti spręsti“, o remontas skaičiuojamas 500–23 000 €. Žmogus gali nesiderėti dėl vieno paspaudimo. Tas pats matant 6 iš 11.
**Priežastis:** `Derybos.tsx` tikrina tik `s.riz.patikrinta === 0`.
**Ką padaryti:** kol apžiūros išvada yra „Dar per anksti spręsti“, rodyti „Suma bus po apžiūros“ su „pamatėte X iš Y būtiniausių“. Kai pamatyta pakankamai ir trūkumų nėra – ne „0 €“, o „Argumentų nuolaidai neradote“ ir sakinys, kad derėtis galima ir dėl panašių skelbimų kainų. Patikrinti ir PDF, ir repeticiją, ir palyginimą.
**Dar dvi vietos su ta pačia bėda:** PDF visai neapžiūrėtam butui (0 iš 11) rašo „Pagrindo nuolaidai nėra“, turi būti „Suma bus po apžiūros“; palyginime po vieno „Gerai“ iš sąrašo „Išsiaiškinkite“ dingsta „apžiūros rezultatai“. Geriausia – viena bendra funkcija „ar apžiūros užtenka išvadai“ visiems ekranams ir PDF.
**Kaip tikrinsiu:** 1 „Gerai“, 6 iš 11, 8 iš 11, 11 iš 11: apžiūra ir derybos niekur neprieštarauja; „0 € nuolaidos“ nėra niekur.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – 0, 1, 6, 8 ir 11 iš 11: apžiūra, derybos, PDF ir palyginimas sako tą patį

## 35. „Maža rizika“ pažada per daug
**Kodėl svarbu:** 1975 m. bute pamatyta 8 iš 28 vietų, tarp nematytų 3 būtiniausios, o ekranas žalias: „Maža rizika“. Programa nežino nei elektros, nei vamzdžių amžiaus.
**Ką padaryti:** antraštė pagal tai, kas matyta: „Rimtų trūkumų nematėte“. Po ja – kas liko nematyta (iki 3 vietų vardais) ir ko dar nežinome iš savininko. Žalia tik tada, kai matytos visos būtiniausios.
**Kaip tikrinsiu:** 8 iš 11 – ne žalia, trys nematytos vietos įvardytos; 11 iš 11 – žalia, bet be žodžių „maža rizika“; PDF tas pats žodis.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – 8 iš 11 vardija tris nematytas vietas, „Maža rizika“ nebėra

## 36. Vedlio „Atgal“ po baigtos apžiūros veda į seną kelią
**Rasta:** baigus trumpą apžiūrą ir atidarius vedlį iš naujo, pirmame klausime („Ar siūlės sandarios?“) matosi „Atgal“ ir nuveda į paskutinį praeitos apžiūros klausimą („Ar rūsyje sausa?“).
**Ką padaryti:** baigus ar išėjus iš vedlio nuvalyti `takas`.
**Kaip tikrinsiu:** pakartosiu tą patį kelią; tuomet „Atgal“ pirmame klausime nėra. Įprastas „Atgal“ (3 žingsniai) veikia kaip dabar.
**Svarba:** 2 · **Būsena:** ATLIKTA – pakartojau tą patį kelią, „Atgal“ pirmame klausime nebėra

## 37. `stovint.mjs` nebepraeina, nes pakeistas sakinys
**Rasta:** patikra ieško „iš jų 11 iš 11 būtiniausių“, o ekrane dabar „būtiniausių 11 iš 11“. Programa gera, pasenęs testas.
**Ką padaryti:** tikrinti skaičius, ne frazę; įtraukti `stovint.mjs` ir `vienas-namas.mjs` į `visos.sh`, kad tokie dalykai nepraslystų.
**Kaip tikrinsiu:** `sh irankiai/visos.sh` paleidžia viską, blogai 0.
**Svarba:** 2 · **Būsena:** ATLIKTA – `visos.sh` paleidžia viską: 100 gerai, 0 blogai

## 39. PDF nerodo kaupiamosios įmokos rizikos
**Rasta:** skiltyje „Kaina“ parašyta „Kaupiamoji įmoka gali padidėti iki 19 € per mėnesį“, o to paties buto PDF minima tik renovacijos rizika. PDF žmogus rodo šeimai ar bankui, todėl turi matyti tas pačias rizikas.
**Kaip tikrinsiu:** Utenos 1975 m. 50 m² buto PDF abi rizikos; 2022 m. buto – nė vienos.
**Svarba:** 2 · **Būsena:** ATLIKTA – abi rizikos yra PDF

## 38. Varžytynės ir nuomininkai: konkretūs klausimai
**Ką padaryti:** duomenys – `DUOMENYS/08-varzytynes-ir-nuomininkai.md`. Prie varžytynių signalo: dalyvio mokestis paprastai 10 % pradinės kainos, bute gali likti gyventojų, kaina kils. Prie nuomininkų: ar sutartis įregistruota, iki kada galioja, kas perduos depozitą. Nieko neteigti apie tai, ar sutartis privaloma pirkėjui: šaltinio neturiu.
**Kaip tikrinsiu:** „Antstolis parduoda iš varžytynių… 41 300“ rodo 4 130 €; „aukcionas“ be antstolio 10 % nerodo.
**Svarba:** 3 (tik jei 34–37 baigtos iki 17:15) · **Būsena:** ATLIKTA – 41 300 € rodo mokestį 4 130 €, apie nuomos sutarties galią nieko neteigia

## 40. Vedlyje trūksta atsakymo „Čia to nėra“
**Kodėl svarbu:** rūsys yra būtina vieta visuose pastatuose, o patarimas sako „Jei rūsio nėra, praleiskite“. Praleidus programa rašo „Dar nematėte: rūsio drėgmė“, ir 11 iš 11 pasiekti neįmanoma. Žmogus verčiamas meluoti „Gerai“. Tas pats su kaminu, palėpe, katiline, liftu, balkonu, septiku.
**Ką padaryti:** kur vietos gali nebūti, po mygtukais mažas „Čia to nėra“. Tokia vieta išimama iš skaičiaus (tada 10 iš 10), neklausiama pardavėjo ir nerodoma tarp nematytų; atsakymą galima pakeisti. Sakinį „jei nėra, praleiskite“ pašalinti.
**Kaip tikrinsiu:** blokinis be rūsio: „10 iš 10“, žalia, jokio „rūsio drėgmė“; medinis be kamino ir rūsio; perkrovus lieka; PDF ir atsarginė kopija taip pat; 740×360 mygtukai telpa.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – blokinis be rūsio: 10 iš 10, tarp nematytų rūsio nebėra

## 41. Naujame name klausiama „Ar vonia jau remontuota?“
**Rasta:** 2026 m. statybos butas: vedlys klausia, ar elektros laidai, vamzdžiai, vonia ir langai „jau keisti“. Prie statytojo atrodo kvailai. 2015 m. name tas pats dėl stogo ir laidų.
**Ką padaryti:** `klausiaSavininko` elementą įtraukti tik tada, kai pastatas senesnis už trumpiausią to elemento tarnavimo laiką (`trukme_*`.nuo). Metai nežinomi – klausti kaip dabar.
**Kaip tikrinsiu:** 2026 m. butas – 0 tokių klausimų; 1975 m. – visi kaip dabar; 2000 m. – tik tie, kurių laikas atėjo.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – 2026 m.: 0 klausimų, 2000 m.: vonia ir langai, 1975 m.: visi

## 42. Piešinys „Registro išrašas“ atrodo kaip šio būsto duomenys
**Rasta:** mediniame name piešinyje parašyta „Baigtumas: 82 %, Sienos: plytos“. Skubėdamas žmogus gali palaikyti tai savo namo išrašu.
**Ką padaryti:** ant piešinio aiškiai „Pavyzdys“, eilutę „Sienos: plytos“ išimti.
**Kaip tikrinsiu:** pamatysiu ekrane; ekrano skaitytuvui aprašas irgi sako „pavyzdys“.
**Svarba:** 2 · **Būsena:** ATLIKTA – ant piešinio didelis „PAVYZDYS“, aprašas irgi sako, kad tai ne šio būsto dokumentas

## 43. „Ar radiatoriai šilti?“ name su grindiniu šildymu ar vasarą
**Ką padaryti:** patarime pridėti: jei šildo grindys – ranka patikrinkite, ar šyla visi kambariai; ne šildymo sezonu – prašykite sąskaitų ir spauskite „Nematau“.
**Kaip tikrinsiu:** 2015 m. karkasinis su šilumos siurbliu ir 1975 m. blokinis.
**Svarba:** 3 · **Būsena:** ATLIKTA

## 46. Ataskaita tvirtina tai, ko niekas nematė
**Kodėl svarbu:** meistras prie siūlių paspaudė tik „Blogai“, o jo vardu pasirašytame PDF klientui atsirado „Pro siūles eina vanduo ir šaltis, kampuose auga pelėsis“. Kampų jis netikrino. Už tokį sakinį meistras atsako, o pardavėjas pagrįstai supyks.
**Ką padaryti:**
1. PDF ir ekrane prieš paruoštą sakinį rašyti „Kuo gali grėsti:“ ir vartoti sąlyginę formą. Atskirai rodyti tai, ką žmogus pats parašė pastaboje.
2. Perrašyti sakinius, kurie dabar yra teiginiai apie šį būstą: `siules`, `cokolis`, `apatinis_tasas`, `kinivarpos`, `pamatas`, `balkonas`, `lietvamzdziai`, `naujas_fasadas`, `laiptines_lubos`, `karstas_vanduo`, `po_plautuve`, `kampai`, `siules_viduje`, `sandarumas`, `rusys`, `ribos`. Pvz.: „Pro nesandarias siūles gali patekti vanduo ir šaltis, kampuose gali atsirasti pelėsis.“
3. `siena_isgriauta`: „Neįteisintas perplanavimas“ → „Planas neatitinka tikrovės“. Ar neįteisinta, parodo tik dokumentai. Tą patį patikrinti žinutėje pardavėjui.
**Kaip tikrinsiu:** pažymėsiu „Blogai“ visuose punktuose ir perskaitysiu abu PDF bei žinutę: nė vieno teiginio, kurio iš „Blogai“ neišplaukia. „Patikrinta 2 vietos“ → „Patikrintos 2 vietos“.
**Svarba:** 1 (būtina) · **Būsena:** ATLIKTA – perskaičiau visus sakinius: visi sąlyginiai

## 44. Kito žmogaus žinutė: 👍, 👎, „+“, „-“ ir „viskas gerai“
**Kodėl svarbu:** taip atsako dauguma žmonių telefonu. Dabar „1 👍 2 👎 3 👍“, „1)+ 2)-“ ir „Viskas gerai“ neduoda nė vieno atsakymo.
**Kas jau gerai:** iš 11 mano žinučių nė vienas atsakymas nesuprastas priešingai, abejotini grąžinami rankai. Šito nesugadinti.
**Ką padaryti:** 👍 ✅ + = gerai; 👎 ❌ - = blogai (minusas tik iškart po numerio ir be teksto, kitaip „2 - gerai“ virstų blogu); ❓ ? = nemačiau. „Viskas gerai“ be jokių numerių – paklausti „Pažymėti visas N vietų gerai?“, pačiam nežymėti.
**Kaip tikrinsiu:** šios žinutės ir „1 - gerai, 2 - blogai“, „1-3 👍 4 👎“, „viskas gerai, tik 6 blogai“ (6 blogai, kitų nežymi be klausimo).
**Svarba:** 3 (tik po 40 ir 41) · **Būsena:** ATLIKTA – 8 žinutės suprastos teisingai, nė viena atvirkščiai

## 45. „Po pirkimo“: darbo dienos per šventes
**Rasta:** nuo gruodžio 28 d. „5 darbo dienos“ rodo sausio 4 d., o su sausio 1 d. išeina sausio 5 d.
**Ką padaryti:** praleisti valstybines šventes (fiksuotas datas ir Velykas) arba prie datos rašyti „ne anksčiau kaip“.
**Kaip tikrinsiu:** 2026-12-28 → 2027-01-05; 2027-06-21 → 2027-06-29 (birželio 24 d. šventė).
**Svarba:** 3 · **Būsena:** ATLIKTA – 2026-12-28 → 2027-01-05, 2027-06-21 → 2027-06-29

## 47. REGRESIJA: „Greitas atsakymas“ – rezultatas uždengia pasirinkimus
**Kodėl svarbu:** tai pirmas mygtukas programoje. 390×844 telefone įrašius kainą ir plotą, apatinis langelis (559–844 px) uždengia VISUS būklės mygtukus. 360×640 – pusę ekrano: nuo „Butas / Namas“ iki galo. Bandant spausti „Kosmetinis“ atsidaro skaičiaus paaiškinimas. Priežastis – į lipnų langelį pridėta „Suskaičiuota iš 17 įkainių…“.
**Ką padaryti:** lipniame langelyje palikti tik antraštę, ruožą ir vieną eilutę po juo. Šaltinių eilutę, „Perkate už savo pinigus?“ perkelti į paprastą bloką žemiau. Kai ekranas žemesnis nei 700 px, langelis dar mažesnis arba nelipnus.
**Kaip tikrinsiu:** 390×844 ir 412×915 po kainos ir ploto būklės mygtukų pirma eilė neuždengta; 360×640 langelis ne aukštesnis nei 30 % ekrano ir kiekvieną mygtuką galima nuslinkti į matomą vietą.
**Svarba:** 1 (būtina, pirma visų) · **Būsena:** ATLIKTA – 390×844 ir 412×915 neuždengta nieko; 360×640 langelis 105 px (16 %), mygtukus galima nuslinkti

## 48. Patikros nebuvo paleistos po paskutinių pakeitimų
**Rasta:** EIGA.md rašo „Chromium 100 patikrų, blogai 0“, o mano paleistas `visos.sh` su 55ee2d4: `klaidos` sustoja ties „greitas režimas“ (47 užduotis, kiekvieną kartą), `stovint` sustojo 2 kartus iš 3 (po Escape dialogas dar atidarytas, patikra jau spaudžia `.kambarys`).
**Ką padaryti:** 47 pataisyti programoje, ne testą. `stovint` – palaukti, kol dialogas užsidarys. Po paskutinio pakeitimo paleisti `visos.sh` tris kartus iš eilės ir tik tada rašyti į EIGA.md.
**Kaip tikrinsiu:** 17:38 paleisiu pats, blogai 0.
**Svarba:** 1 (būtina) · **Būsena:** GRĄŽINTA – `klaidos`, `patikra`, `vienas-namas` praeina 2 iš 2, bet `stovint` pas mane sustojo 2 iš 2 (laukiant, kol užsidarys `dialog[open]`, `stovint.mjs:25`). Programoje langas užsidarė 56 iš 56 kartų, todėl tai patikros, ne programos bėda. Tikėtina, kad Escape paspaudžiamas dar neatsidarius langui: prieš Escape laukti `dialog[open]`

## 49. Nuosprendis: be žodžio „drąsiai“
**Kodėl svarbu:** nuosprendis man patinka: atsargus ir su priežastimi. Bet „Galite drąsiai siūlyti“ skamba kaip patikinimas, o mes – ne finansinė konsultacija.
**Ką padaryti:** visur tik „Galite siūlyti“.
**Kaip tikrinsiu:** žodžio „drąsiai“ `src` nėra.
**Svarba:** 2 · **Būsena:** ATLIKTA

## 50. Išbandyti tikrame telefone
**Kodėl svarbu:** viskas tikrinta tik kompiuteryje su telefono dydžio langu. iPhone „Failai“ .html gali atidaryti tik kaip peržiūrą.
**Ką padaryti:** savininkas atidaro failą savo telefone, pereina vedlį ir įrašo, kas netiko. Code pataiso.
**Kaip tikrinsiu:** bent vienas Android ir vienas iPhone: nuo skelbimo iki PDF, nuotrauka, perkrovus duomenys lieka.
**Svarba:** 1 · **Būsena:** NEATLIKTA (reikia savininko)

## 51. Adresas internete (HTTPS)
**Kodėl svarbu:** be jo neveikia nuoroda šeimai ir diegimas į telefoną. Skelbti be savininko sprendimo negalima.
**Kaip tikrinsiu:** po savininko „taip“: atsidaro telefone, veikia išjungus internetą, nuoroda atsidaro kitame telefone.
**Svarba:** 1 · **Būsena:** NEATLIKTA (reikia savininko sprendimo)

## 52. Trijų tikrų pirkėjų bandymas
**Kodėl svarbu:** ar žmogus per minutę supranta atsakymą ir juo tiki, joks testas nepasakys.
**Kaip tikrinsiu:** trys žmonės be pagalbos nuo skelbimo iki „kiek siūlyti“; užrašyta, kur sustojo.
**Svarba:** 1 · **Būsena:** NEATLIKTA (reikia savininko)

## 53. Specialisto peržiūra
**Ką padaryti:** statybų specialistas perskaito apžiūros patarimus ir remonto ruožus, notaras ar teisininkas – dokumentų, varžytynių ir nuomininkų sakinius. Dalis patarimų dabar be šaltinio.
**Kaip tikrinsiu:** pastabos įrašytos į AUDITAS.md.
**Svarba:** 2 · **Būsena:** NEATLIKTA (reikia savininko)

---
## Vadovo sprendimai
- 2026-12-28 17:29: nuosprendis patikrintas su 4 000 atsitiktinių būstų (e5548c4): pavojingas radinys niekada nenutylimas, nesiūloma daugiau, nei prašo, žodžių „pirkite“ ar „nepirkite“ nėra.
- 2026-12-28 17:27: NUO DABAR JOKIŲ NAUJŲ FUNKCIJŲ. Tik 47, 48, 49 ir 33. Paskutinis įkėlimas iki 17:37. Jei po pakeitimo patikros nepraeina, grąžinti ankstesnę versiją.
- 2026-12-28 17:27: nuorodos siuntimą priimu: dekodavau kodą, jame nėra adreso, pavadinimo, pajamų, santaupų, pastabų ir skelbimo teksto; yra pradinis įnašas ir terminas. Sugadintos nuorodos nelūžta, išorinių užklausų 0.
- 2026-12-28 17:05: išbandžiau „Greitą atsakymą“, „Dviese“ (du žmonės iki galo), meistro režimą su PDF, repeticiją, „Po pirkimo“ ir kito žmogaus žinutes (versija f2fa1ab): lūžių nėra, siūloma suma teisinga (59 000 − 6 250 → 52 500 €). Radiniai – 44, 45 ir 46.
- 2026-12-28 (5 ratas): eiliškumas iki 17:30 – 40, 41, 46, tada 42, 43 ir 33; 44 ir 45 tik jei lieka laiko. Jei 40 nespėjama patikimai, geriau palikti ir sąžiningai įrašyti į „neveikia“, nei įkelti pusę.
- 2026-12-28 (5 ratas): 1 272 pavienių radinių deriniai (5 pastatų tipai × vieta × apimtis × sąmata) – prieštaravimų tarp rizikos ir derybų nerasta.
- 2026-12-28 (5 ratas): naujas medinis namas (nuo 2014 m.) šildomas kaip naujas – pritariu. Seną ir naują versiją palyginau su 3 000 atsitiktinių būstų: 2 965 sutampa iki euro, kiti 35 skiriasi tik dėl šio pataisymo.
- 2026-12-28 (5 ratas): nuomos ribą perskaičiavau atskirai: 268, 190 ir 576 € – sutampa. Kaupiamosios įmokos dauginimą patvirtinu: Aplinkos ministerijos puslapį perskaičiau pats, galima išbraukti iš „Ko nepavyko patikrinti“.
- 2026-12-28 (5 ratas), klaida mano darbe: `git fetch` man atnaujindavo tik `main`, todėl 4 rato pabaigoje Code įkėlimų nemačiau. Sutvarkyta.
- 2026-12-28 (4 ratas), papildoma patikra: kenkėjiškas tekstas pavadinime, skelbime ir faile nepaleidžiamas; išorinių užklausų 0; du atviri langai vienas kito duomenų neištrina; neteisingos nuorodos nelūžta. Firefox ir WebKit pats patikrinti negaliu (mano aplinka jų neatsisiunčia): remiuosi Code patikra.
- 2026-12-28 (4 ratas): perėmiau Code audito įkainius (vonia, elektra, stogas, naujo namo šiluma): jie turi šaltinius, o LŠTA sąskaitos rodo, kad mano šildymo viršus buvo per didelis.
- 2026-12-28 (3 ratas): naujų funkcijų iš savo pusės nebeužsakau. Iki 17:50 svarbiausia – apžiūros vedlys, tikslūs duomenys ir kad niekas nesugestų.
- 2026-12-28 (2 ratas): namo eilutės „Namas ir sklypas“ (matavimai, patikros, nuotekos) įeina į tikrąją kainą – pritariu; viską žinant lieka tik patikros 0–700 €. Kontroliniai namai B07 ir B08 su šia eilute sutampa.
- 2026-12-28 (2 ratas): PVM šilumai lieka 21 %: siūlymas grąžinti 9 % registruotas, bet jo priėmimo neradau.
- 2026-12-28 (1 ratas): priimu Code pakeitimą `renovacija_imoka` iki 3,5 €/m² ir renovacijos pradžią po 1–3 metų: 3 % palūkanos fiksuotos tik 5 metus, o darbai neprasideda rytoj.
- 2026-12-28 (1 ratas): draudimas ir susidėvėjimas lieka greta, ne sumoje – pritariu.
- 2026-12-28: šilumai skaičiuojamas 21 % PVM (9 % lengvata baigėsi 2025-12-31); energinė klasė niekur nerodoma kaip tikslus kWh/m² skaičius.
- 2026-12-28: 🔴 apžiūros radinys nevirsta nuolaida eurais, nes jo kainos nežinome.
- 2026-12-28: augimo prielaida 0–3 % per metus, žmogus gali pakeisti.
- 2026-12-28: paskolos riba – tik naujoji (50 % su ≥ 6 %), nes Lietuvos banko puslapiai ją skelbia galiojančia nuo 2026-08-01.
- 2026-12-28: PVM notarui – intervalo galai (be PVM / su 21 %), nes įkainių sąrašas nurodo sumas be PVM.
- 2026-12-28: paskolos kūnas į tikrąją kainą antrą kartą neskaičiuojamas, tik palūkanos: kitaip kaina būtų dviguba.
