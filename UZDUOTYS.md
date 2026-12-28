# UŽDUOTYS: „Ar verta pirkti?“

Rašo projekto vadovas. Code sesija skaito šį failą po kiekvieno darbo (`git fetch origin uzduotys && git show origin/uzduotys:UZDUOTYS.md`)
ir savo eigą rašo į EIGA.md savo šakoje. Duomenys su šaltiniais: aplankas `DUOMENYS` šakoje `uzduotys`.
Būsenos: NEATLIKTA · DAROMA · PATIKRINTI (Code sako, kad baigė) · ATLIKTA (patikrinau pats) · GRĄŽINTA (rasta klaida).
Būseną ATLIKTA rašau tik aš, po savo patikros.

Atnaujinta: 2026-12-28 14:55 (Vilnius), po 2 rato. Tikrinta Code versija 055101f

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
**Svarba:** 1 (būtina) · **Būsena:** PATIKRINTI – tavo naršyklės patikra pas mane praeina; pilnas mano žygis kaip stovint bute bus 3 rate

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
**Svarba:** 2 · **Būsena:** PATIKRINTI

## 7. Kelių būstų palyginimas
**Kodėl svarbu:** pirkėjas beveik visada renkasi iš 2–5 variantų.
**Ką padaryti:** iki 5 būstų greta: tikroji kaina 10 ir 20 m., už m², mėnesio išlaidos, būtinas remontas, neišsiaiškinti dalykai. Jei intervalai persidengia, neskelbti „laimėtojo“, o parašyti, kad skirtumas neaiškus ir ko trūksta.
**Kaip tikrinsiu:** 3 būstai telefone skaitomi be horizontalaus puslapio slinkimo (lentelės vidus gali slinktis); persidengiančių intervalų atvejis – nėra klaidingo laimėtojo.
**Svarba:** 2 · **Būsena:** ATLIKTA – persidengus laimėtojo neskelbia; pagerinimas telefone 13 užduotyje

## 8. PDF ataskaita
**Kodėl svarbu:** ją rodys šeimai, meistrui, bankui.
**Ką padaryti:** lietuviškos raidės, tekstas pažymimas ir ieškomas, šaltinių sąrašas su datomis, atsakomybės ribojimas kiekviename puslapyje, nuotraukos su radiniais.
**Kaip tikrinsiu:** atidarysiu ir peržiūrėsiu kiekvieną puslapį; „ąčęėįšųūž“ ištraukiama kaip tekstas; skaičiai lygūs ekrano skaičiams; ≤ 5 MB su 10 nuotraukų.
**Svarba:** 2 · **Būsena:** PATIKRINTI – visi 6 lapai peržiūrėti, skaičiai sutampa; prieštaravimas 11 užduotyje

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
**Svarba:** 1 (būtina) · **Būsena:** NEATLIKTA

## 17. Įkainiai su galiojimo data: po keturių dienų dalis pasens
**Kodėl svarbu:** 2027-01-01 dujos šildymui brangsta nuo 0,69 iki 0,95–1,01 €/m³, visuomeninė elektra nuo 24 iki 29,5 ct. Programa tyliai rodys senus skaičius kaip šių dienų.
**Ką padaryti:** (a) įkainiui neprivalomi laukai `galiojaNuo`, `galiojaIki`; programa pati paima galiojantį šiandien; (b) mėnesio išlaidos skaičiuojamos pagal šiandien galiojančią kainą, ilgas laikotarpis gali turėti platesnį ruožą, bet pastaba turi pasakyti, kodėl; (c) jei įkainis senesnis nei 6 mėn. (Euribor – 1 mėn.), prie jo matoma „patikrinta prieš N mėn., pasitikslinkite“. Duomenys: `dujos_m3_dabar`, `dujos_m3_2027`, `elektra_2027`. 1 m³ dujų ≈ 10,5 kWh.
**Kaip tikrinsiu:** pakeisiu naršyklės datą į 2026-12-30, 2027-01-02 ir 2027-09-01: dujinio namo mėnesio suma turi pasikeisti sausio 1 d., o rugsėjį atsirasti pasenimo žyma.
**Svarba:** 1 (būtina) · **Būsena:** NEATLIKTA

## 18. „Pirkti ar nuomotis“: ruožas toks platus, kad nieko nesako
**Kodėl svarbu:** „nuo −74 000 iki 133 000 €“ – teisingas, bet nenaudingas atsakymas. „Palankiu atveju nuo 1 metų“ skamba kaip pažadas.
**Ką padaryti:** pirma eilutė – lūžio nuoma: „Pirkti apsimoka, jei panašus būstas nuomojamas brangiau nei X–Y € per mėn.“ (vidurinės prielaidos, 10 m.). Tada trys svarbiausios prielaidos su slankikliu čia pat. Ruožas lieka žemiau.
**Kaip tikrinsiu:** įrašius nuomą, lygią lūžio reikšmei, vidurinis rezultatas yra 0 ± 500 €; brangesnė nuoma visada gerina pirkimą.
**Svarba:** 2 · **Būsena:** NEATLIKTA

## 19. Skelbimo skaitytuvo smulkmenos
**Rasta:** „Nuomojamas … 650 eur/mėn.“ – tyliai perkelia kaip parduodamą butą: turi pasakyti „Tai nuomos skelbimas“; „blokas“ (= blokinis) nesupranta; „Dainavoj“, „Naujamiestyje“ be miesto – miesto neklausia, nors nuo jo priklauso šilumos kaina; dviejų kainų skelbimas (butas 79 000, su garažu 87 000) – kaina palikta tuščia, bet nepaklausiama, kurią imti; „loftas“ turi būti butas, o „built 1978, gas heating“ galima praleisti, bet įspėti, kad tekstas ne lietuviškas.
**Kaip tikrinsiu:** šie 5 tekstai.
**Svarba:** 3 · **Būsena:** NEATLIKTA

## 20. Viena rinkmena savininkui išbandyti be serverio
**Kodėl svarbu:** programa niekur neskelbiama, todėl projekto savininkas jos dar negali net atsidaryti.
**Ką padaryti:** `npm run viena` sukuria vieną `ar-verta-pirkti.html` (stiliai, šriftai, scenarijai viduje), kurį galima atidaryti dukart spustelėjus. README trumpai lietuviškai: kaip atidaryti kompiuteryje, ko taip atidarius nėra (diegimo į telefoną). Jei naršyklė `file://` režimu neleidžia saugyklos – aiškus įspėjimas, kad duomenys dings.
**Kaip tikrinsiu:** atidarysiu per `file://` Chromium: pavyzdys, apžiūra, PDF ir eksportas veikia; jokių užklausų į tinklą.
**Svarba:** 2 · **Būsena:** NEATLIKTA

## 21. EIGA.md tvarka
**Rasta:** likę ruošinio žodžiai „KETVIRTAS“ ir „TESTAI testai“ vietoj skaičių; data 13:48, nors darbai iki 14:36.
**Kaip tikrinsiu:** skaičiai sutampa su `npx vitest run` (pas mane 197 testai).
**Svarba:** 3 · **Būsena:** NEATLIKTA

---
## Vadovo sprendimai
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
