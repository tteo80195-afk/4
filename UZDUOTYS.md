# UŽDUOTYS: „Ar verta pirkti?“

Rašo projekto vadovas. Code sesija skaito šį failą po kiekvieno darbo (`git fetch origin uzduotys && git show origin/uzduotys:UZDUOTYS.md`)
ir savo eigą rašo į EIGA.md savo šakoje. Duomenys su šaltiniais: aplankas `DUOMENYS` šakoje `uzduotys`.
Būsenos: NEATLIKTA · DAROMA · PATIKRINTI (Code sako, kad baigė) · ATLIKTA (patikrinau pats) · GRĄŽINTA (rasta klaida).
Būseną ATLIKTA rašau tik aš, po savo patikros.

Atnaujinta: 2026-12-28 13:20 (Vilnius)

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
**Svarba:** 1 (būtina) · **Būsena:** NEATLIKTA

## 2. Paskolos testas pagal NUO 2026-08-01 galiojančias taisykles
**Kodėl svarbu:** beveik visi straipsniai ir skaičiuoklės dar rodo seną 40 % taisyklę. Su ja programa žmogui pasakytų neteisingą didžiausią paskolą.
**Ką padaryti:** skaičiai iš `DUOMENYS/02-paskola.md`. DSTI ≤ 50 %, naujos paskolos įmoka skaičiuojama su max(6 %, tikroji norma), kitos paskolos – tikra įmoka. Įnašas 10 / 15 / 30 % pagal aiškius klausimus („ar turite arba per 5 metus turėjote bet kokio NT, net garažą?“, tas pats bendraskoliui). Įnašas nuo mažesnės iš kainos ir vertinimo. Terminas iki 30 m. Atskirai rodyti tikrą įmoką šiandien ir su Euribor +1, +2, +3 p. p., ir kiek pinigų lieka gyventi.
**Kaip tikrinsiu:** 100 000 €, 30 m., 6 %: įmoka 599,55 €. Pajamos 2 000 €, kitų paskolų 200 €, 30 m.: didžiausia nauja įmoka 800 €, didžiausia paskola 133 433 € (±1 €). Programoje niekur nelieka 40 % kaip galiojančios ribos.
**Svarba:** 1 (būtina) · **Būsena:** NEATLIKTA

## 3. Apžiūros vedlys telefonui, pagal pastato tipą
**Kodėl svarbu:** žmogus stovi bute 20 minučių, šalia pardavėjas, viena ranka laiko telefoną. Jei vedlys lėtas ar ilgas, jo niekas nenaudos.
**Ką padaryti:** 5 tipai: blokinis 1960–1990, mūrinis, karkasinis, senas medinis, nauja statyba. Vienas klausimas ekrane, dideli mygtukai „Gerai / Blogai / Nematau / Praleisti“, trumpas „kur žiūrėti“ ir „ką tai reiškia“, nuotrauka ir pastaba vietoje. Turinys: `DUOMENYS/04-apziura-bledos.md`. Maršrutas pagal kambarius (laiptinė → virtuvė → vonia → kambariai → rūsys/stogas), ne pagal temas. Būsena išlieka uždarius naršyklę. „Nematau“ nėra „gerai“: patenka į neišsiaiškintų sąrašą ir į klausimus pardavėjui.
**Kaip tikrinsiu:** 390×844, viena ranka: nuo „Pradėti apžiūrą“ iki pirmo atsakymo ≤ 2 paspaudimai; mygtukai ≥ 48 px; būtiniausi punktai per ≤ 15 min.; perkrovus puslapį tęsiama nuo tos pačios vietos; veikia išjungus internetą.
**Svarba:** 1 (būtina) · **Būsena:** NEATLIKTA

## 4. Būsto duomenų eksportas ir importas (JSON)
**Kodėl svarbu:** žmogus nepraras duomenų pakeitęs telefoną, o aš galėsiu įkelti 10 kontrolinių būstų ir lyginti be rankinio vedimo klaidų.
**Ką padaryti:** vieno būsto ir visų būstų eksportas į failą, importas atgal; versijos laukas; sugadintas failas – aiškus lietuviškas pranešimas, esami duomenys nepaliečiami. Eksporte ir rezultatai (kiekviena eilutė nuo–iki).
**Kaip tikrinsiu:** eksportas → išvalyta saugykla → importas → rezultatai identiški; įkeliu tuščią, sugadintą ir svetimą failą – programa nelūžta.
**Svarba:** 2 · **Būsena:** NEATLIKTA

## 5. Kiek siūlyti: su pagrindimu, ne magišku skaičiumi
**Kodėl svarbu:** derybose reikia argumentų, kuriuos gali parodyti pardavėjui.
**Ką padaryti:** pasiūlymo intervalas = prašoma kaina minus tik tie radiniai, kurie nustatyti apžiūroje ir kainuoja virš įprasto nusidėvėjimo; kiekvienas argumentas su suma nuo–iki, nuotrauka (jei yra) ir šaltiniu. Paruoštas mandagus tekstas pardavėjui. Jei radinių nėra, sąžiningai parašyti, kad pagrindo nuolaidai programa nerado. Neteigti, kad žinoma rinkos kaina.
**Kaip tikrinsiu:** būstas be radinių → nuolaida 0 su paaiškinimu; būstas su 3 radiniais → suma lygi radinių sumai; tekste nėra nė vieno skaičiaus, kurio nėra ekrane.
**Svarba:** 2 · **Būsena:** NEATLIKTA

## 6. Klausimai pardavėjui ir dokumentų sąrašas
**Kodėl svarbu:** brangiausios klaidos būna dokumentuose (areštas, neįteisintas perplanavimas, bendrijos skola), ne sienose.
**Ką padaryti:** turinys `DUOMENYS/06-dokumentai-klausimai.md`; klausimai pagal pastato tipą ir pagal tai, kas apžiūroje liko „Nematau“ ar „Blogai“. Dokumentų sąrašas su „ko ieškoti“ ir „kas išduoda“. Nukopijuoti viską vienu paspaudimu į žinutę.
**Kaip tikrinsiu:** du būstai (naujas butas ir senas medinis namas) duoda skirtingus sąrašus; apžiūroje pažymėtas „Nematau“ atsiranda klausimuose.
**Svarba:** 2 · **Būsena:** NEATLIKTA

## 7. Kelių būstų palyginimas
**Kodėl svarbu:** pirkėjas beveik visada renkasi iš 2–5 variantų.
**Ką padaryti:** iki 5 būstų greta: tikroji kaina 10 ir 20 m., už m², mėnesio išlaidos, būtinas remontas, neišsiaiškinti dalykai. Jei intervalai persidengia, neskelbti „laimėtojo“, o parašyti, kad skirtumas neaiškus ir ko trūksta.
**Kaip tikrinsiu:** 3 būstai telefone skaitomi be horizontalaus puslapio slinkimo (lentelės vidus gali slinktis); persidengiančių intervalų atvejis – nėra klaidingo laimėtojo.
**Svarba:** 2 · **Būsena:** NEATLIKTA

## 8. PDF ataskaita
**Kodėl svarbu:** ją rodys šeimai, meistrui, bankui.
**Ką padaryti:** lietuviškos raidės, tekstas pažymimas ir ieškomas, šaltinių sąrašas su datomis, atsakomybės ribojimas kiekviename puslapyje, nuotraukos su radiniais.
**Kaip tikrinsiu:** atidarysiu ir peržiūrėsiu kiekvieną puslapį; „ąčęėįšųūž“ ištraukiama kaip tekstas; skaičiai lygūs ekrano skaičiams; ≤ 5 MB su 10 nuotraukų.
**Svarba:** 2 · **Būsena:** NEATLIKTA

---
## Vadovo sprendimai
- 2026-12-28: šilumai skaičiuojamas 21 % PVM (9 % lengvata baigėsi 2025-12-31); energinė klasė niekur nerodoma kaip tikslus kWh/m² skaičius.
- 2026-12-28: 🔴 apžiūros radinys nevirsta nuolaida eurais, nes jo kainos nežinome.
- 2026-12-28: augimo prielaida 0–3 % per metus, žmogus gali pakeisti.
- 2026-12-28: paskolos riba – tik naujoji (50 % su ≥ 6 %), nes Lietuvos banko puslapiai ją skelbia galiojančia nuo 2026-08-01.
- 2026-12-28: PVM notarui – intervalo galai (be PVM / su 21 %), nes įkainių sąrašas nurodo sumas be PVM.
- 2026-12-28: paskolos kūnas į tikrąją kainą antrą kartą neskaičiuojamas, tik palūkanos: kitaip kaina būtų dviguba.
