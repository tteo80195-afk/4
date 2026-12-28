# EIGA

Atnaujinta: 2026-12-28, 17:54 (Vilnius)

## Veikia ir patikrinta
| Vadovo užduotis | Būsena | Kaip tikrinta |
|---|---|---|
| 1. Tikroji kaina 10/20 m. | PATIKRINTI | vadovo B01, B02, B03 sutampa iki cento (eilutės ir bendra suma); 10 kitų būstų atskirai perskaičiavo kita sesijos dalis, rastos klaidos pataisytos |
| 2. Paskolos testas (50 %, 6 %) | PATIKRINTI | 599,55 € ir 133 433 € testuose |
| 3. Apžiūros vedlys | PATIKRINTI | tikra naršyklė 390x844 be interneto: 1 paspaudimas iki klausimo, mygtukai 58 px, perkrovus tęsia toje pačioje vietoje |
| 4. Eksportas ir importas | PATIKRINTI | eksportas, išvalymas, importas: rezultatai identiški; 8 blogų failų rūšys |
| 5. Kiek siūlyti | PATIKRINTI | be radinių 0 €; 3 radiniai = jų suma; žinutėje nėra naujų skaičių |
| 6. Klausimai ir dokumentai | PATIKRINTI | naujas butas ir medinis namas gauna skirtingus sąrašus |
| 7. Palyginimas | PATIKRINTI | persidengus laimėtojo nėra; puslapis neslenka į šoną |
| 8. PDF | PATIKRINTI | tekstas ištrauktas `pdftotext`; atsakomybė kiekviename lape; su 10 nuotraukų 1,3 MB |
| Nuoma prieš pirkimą | PATIKRINTI | testas, kad nepalankus atvejis niekada ne geresnis |
| 9. Smulkus radinys | PATIKRINTI | `6954eef`: „Smulku“ sumos nekeičia, „Keisti viską“ prideda visą darbą, „Nežinau“ nuo 0 |
| 10. Skelbimo skaitytuvas | PATIKRINTI | `2422157, 994f6fd`: žr. „Skelbimai“ žemiau; neteisingų kainų 0 |
| 11. „Sustok“ ir kaina PDF | PATIKRINTI | `6954eef`: su pavojingu radiniu ekranas ir PDF kainos nesiūlo |
| 12. Atsakymas per 10 s | PATIKRINTI | `1b7fe6a`: 390x844 be slinkimo: pirkimo kaina, 10 metų, mėnuo ir „Prieš sprendžiant“; trys būstai gauna skirtingus sąrašus |
| 13. Palyginimas telefone | PATIKRINTI | `1b7fe6a`: 3 ir 5 būstai, 360 ir 390 px: nukirptų skaičių 0 |
| 14. NT mokestis | PATIKRINTI | `6954eef`: tarifai su šaltiniu, atskira eilutė „Dar gali prisidėti“ |
| 15. Netikras tikslumas | PATIKRINTI | `6954eef`: sumos suapvalintos, ruožai vietoj vieno skaičiaus |
| 16. Pasiūlymas tik iš patvirtintų radinių | PATIKRINTI | `f26dc29`: neatsakius žinutėje tik klausimai be eurų; abu „Keisti viską“: suma ir žinutė sutampa; vienas patvirtintas: atimtas tik jis (testai ir trys naršyklės) |
| 17. Įkainiai su galiojimo data | PATIKRINTI | `f26dc29`: naršyklės data 2026-12-30, 2027-01-02, 2027-09-01; sausį pasikeičia mėnesio suma, rugsėjį atsiranda „pasitikslinkite“ |
| 18. Lūžio nuoma | PATIKRINTI | `6aee383`: įrašius lūžio nuomą vidurinis rezultatas 0 ± 500 €, brangesnė nuoma visada gerina pirkimą (4 būstai, 5, 10 ir 20 metų) |
| 19. Skaitytuvo smulkmenos | PATIKRINTI | `8a6de4a`: visi 5 tekstai ir jų variantai testuose |
| 20. Viena rinkmena | PATIKRINTI | `8a6de4a`: per `file://` Chromium, Firefox ir WebKit pavyzdys, apžiūra, PDF, eksportas; užklausų į tinklą 0 |
| 21. EIGA.md tvarka | PATIKRINTI | žymekliai pakeisti skaičiais, sutampa su `npx vitest run` |
| 22. Gulsčias telefonas | PATIKRINTI | `40cc54c`: 844x390 ir 740x360, visi trumpos apžiūros klausimai: klausimas ir 4 mygtukai matosi be slinkimo ir nesikerta; atidarius „Blogai“ mygtukai lieka (trys naršyklės) |
| 23. Pardavėjas veda savo tvarka | PATIKRINTI | `40cc54c`: iki vonios 2 paspaudimai; atvirkščia tvarka atsakyti 11 iš 11, nė vienas du kartus; perkrovus tas pats kambarys; pabaigoje „Kieme liko 2 vietos“ |
| 24. Banko mokestis iki 0,5 % | PATIKRINTI | `40cc54c`: B01–B03 sutampa su perskaičiuotais pavyzdžiais |
| 25. Dvi kainos skelbime | PATIKRINTI | `40cc54c`: „Ką perkate?“, su garažu objektų 2; jūsų tekstas ir dar du testuose |
| 26. Patarimų šaltiniai | PATIKRINTI | `40cc54c`: 9 punktai su nuoroda, kiti „Bendra praktika, be šaltinio“; apžiūroje ir PDF. e-seimas.lrs.lt nuorodos programa atverti negalėjo (403), patikrinkite ranka |
| 27. Savininko žodis | PATIKRINTI | `40cc54c`: 1979 m. blokinis, elektra keista 2019: eilutė dingsta, klausimuose prašoma dokumentų. Be metų ruožas nesikeičia |
| 28. Pranešimas vedlyje | PATIKRINTI | `40cc54c`: rodomas virš piešinio, neuždengia nė vieno mygtuko, dingsta palietus |
| 29. Kaupiamoji įmoka | PATIKRINTI | 50 m², 1975 m., 2027 m. data: iki 20,75 €/mėn. „Dar gali prisidėti“ skiltyje, ne sumoje; klausimas apie planą; naujame name nieko. Dauginimo 2–4 kartų ministerijos puslapyje patys nematėme (403) |
| 30. Aukcionas ir nutylėti dalykai | PATIKRINTI | visi 4 jūsų tekstai ir 6 nauji testuose (`testai/vadovo4.test.ts`); nuomos suma perkeliama į „Nuoma“ |
| 31. Ar bankas duotų 10 % | PATIKRINTI | 89 000 €: matosi 8 900 € ir 13 350 €, sakinys su LRT nuoroda |
| 32. Prielaidos testuose | PATIKRINTI | B02 ir B03 su naujomis reikšmėmis, testas naudoja tikrus įkainius |
| 34. „0 € nuolaidos“ | PATIKRINTI | viena riba (70 % būtiniausių vietų) apžiūrai, deryboms, repeticijai, palyginimui ir PDF: pamačius 0, 1, 6, 7 iš 11 „Suma bus po apžiūros“, 8 ir 11 iš 11 „Argumentų nuolaidai neradote“ (`testai/vadovo5.test.ts`). „0 € nuolaidos“ kode nebeliko |
| 35. „Maža rizika“ | PATIKRINTI | „Rimtų trūkumų nematėte“, iki 3 nematytų vietų vardais ir ko nežinome iš savininko; žalia tik 11 iš 11 |
| 36. Vedlio „Atgal“ | PATIKRINTI | patikra `irankiai/klaidos.mjs`: baigus ir atidarius iš naujo „Atgal“ nėra, įprastas tris kartus atgal veikia |
| 37. Pasenusi patikra | PATIKRINTI | tikrina skaičių, ne frazę; `visos.sh` leidžia ir `stovint.mjs`, `vienas-namas.mjs`, o nutrūkusią patikrą laiko klaida |
| 38. Varžytynės ir nuomininkai | PATIKRINTI | antstolis ir 41 300 €: 4 130 €; kitas aukcionas 10 % nerodo; apie nuomos sutarties galią nieko neteigiame |
| 39. Kaupiamoji įmoka PDF | PATIKRINTI | Utena, 1975 m., 50 m²: PDF abi rizikos; 2022 m.: nė vienos |
| 40. „Čia to nėra“ | PATIKRINTI | `9c64f46`: vedlyje mažas pasirinkimas „Čia to nėra“ (pvz., nėra balkono ar rūsio); vieta nelaikoma nei gera, nei nematyta; `testai/nera.test.ts` |
| 41. Klausimai naujam namui | PATIKRINTI | `9c64f46`: naujam butui neklausiama, ar vonia ir elektra jau keistos; senam namui klausiama |
| 42. Piešinys „Registro išrašas“ | PATIKRINTI | `9c64f46`: ant piešinio užrašas „PAVYZDYS“ |
| 43. Radiatoriai ir grindinis šildymas | PATIKRINTI | `9c64f46`: klausimas tinka ir grindiniam šildymui bei vasarai; testuose |
| 44. Ženklai kito žmogaus žinutėje | PATIKRINTI | `9c64f46`: visos jūsų žinutės testuose (`testai/kitam44.test.ts`); „viskas gerai“ be numerių įrašoma tik patvirtinus |
| 45. Darbo dienos per šventes | PATIKRINTI | `9c64f46`: 2026-12-28 → 2027-01-05; Velykos 8 metams (`testai/sventes.test.ts`) |
| 46. Ataskaita netvirtina, ko niekas nematė | PATIKRINTI | `9c64f46`: „Kuo gali grėsti: …“ vietoj tvirtinimo; `testai/ataskaitos-tekstai.test.ts` |
| 47. Greito atsakymo langelis | PATIKRINTI | `e2d2f89`: po kainos ir ploto langelis užima 15 % (390×844), 14 % (412×915) ir 16 % (360×640) ekrano; visi būklės, metų ir tipo mygtukai paspausti po vieną kiekviename dydyje |
| 48. Patikros po paskutinio pakeitimo | PATIKRINTI | `d97287a`: `visos.sh` 3 kartus iš eilės, po 242 patikras, blogai 0. Jūsų rastas `stovint` sustojimas: Escape buvo spaudžiamas dar neatsidarius langui. Uždelsus langą 300 ms, sena seka nepavyko 6 iš 6, nauja 0 iš 6. Po pataisos (`5a7c186`) dar 2 pilni paleidimai, blogai 0 |
| 49. Be žodžio „drąsiai“ | PATIKRINTI | `e2d2f89`: `src` jo nėra |
| 33. Galutinė patikra | PATIKRINTI | visi testai, trys naršyklės, `ar-verta-pirkti.html` iš paskutinio kodo, `npm run viena` jo nekeičia; README, kaip atsidaryti; neveikiančių sąrašas apačioje |

## Naudotojo sąrašai (16:15, 16:55, 17:02)
- **A. Vienas sakinys viršuje.** Kiekvieno būsto ekranas prasideda nuosprendžiu iš jo paties duomenų: „Kainos dar nesiūlykite“, „Dar negaliu pasakyti, ar kaina gera“, „Siūlykite ne daugiau kaip …“ ir panašiai. Po juo yra priežastis ir ką dar sužinoti. Pavojingas radinys, areštas, dalis ar neužbaigta statyba visada stabdo kainą. Žodžių „pirkite“ ir „nepirkite“ nėra.
- **Kada mažesnė suma teisinga.** „Mažesnė suma teisinga tik jei“ išvardija iki penkių sąlygų ir kiek kainuotų, jei jos netiesa. Tas pats rodoma prieš siūlant kainą.
- **Iš kur skaičiai.** Po suma parašyta, kiek įkainių oficialūs, kiek rinkos, kiek mūsų prielaidos.
- **B. Naujos statybos butas.** Kaina su įrengimu, virtuve, parkavimu ir sandėliuku, defektų sąrašas perdavimo aktui, garantijos, klausimai statytojui. Iš skelbimo teksto atpažįsta priedus, jų kainas ir baigtumą.
- **C. Nuoroda šeimai.** Nusiųsta nuoroda atidaryta kitoje švarioje naršyklėje: sumos sutampa Chromium, Firefox ir WebKit, adreso nuorodoje nėra. Tikras telefono dalinimosi langas nebandytas.
- **D. Atsitiktiniai būstai.** 5 001 sugalvotas būstas perėjo greitą atsakymą, pilną skaičiavimą, nuosprendį, derybas, repeticiją, nuomą, ataskaitą ir 90 dienų planą: NaN, neigiamų sumų, apverstų ruožų ir prieštaravimų 0. Iš 9 būstų padaryta po tris tikrus PDF ir perskaityta. Pirmi paleidimai rado klaidų, jos pataisytos: siūloma suma viršydavo prašomą, apverstas nuomos paaiškinimo ruožas, skirtingas apvalinimas sakinyje ir derybose. „Galite siūlyti“ pasiekė 527 būstai, „nesiūlykite“ arba „nepasirašykite“ – 2 741.
- **E. Nepriklausomas skeptikas.** Trys ratai, 28 atvejai, kai sakinys ar kitas ekranas būtų pakenkęs pirkėjui. Visi uždaryti, liko viena reta formuluotė („Ar ne areštuotas? Taip.“), kurios skaitytuvas nepagauna. Svarbiausi:
  - sakinys sakė „nesiūlykite“, o derybų ekranas, repeticija ir PDF vis tiek rodė sumą. Dabar suma visur ateina iš vienos vietos;
  - pardavėjo „arešto nėra, bet hipoteka yra“ nuimdavo stabdį. Dabar nuima tik žmogaus pasirinkimas „Išspręsta“ ir registro išrašas;
  - „Butas be remonto, areštuotas“ skelbime nebuvo laikoma įspėjimu;
  - trupančiam balkonui užteko sąmatos arba, atvirkščiai, žmogus likdavo be išeities. Dabar reikia raštiško specialisto patvirtinimo;
  - jei po įmokos neliktų iš ko gyventi, siūlyti nebeleidžia;
  - siūloma suma dėl apvalinimo galėjo viršyti prašomą (129 900 € → 130 000 €).
- **Kelių dienų žmogus.** Pradžioje „Ką daryti šiandien“: pasikeitusi kaina, seniai žiūrėtas būstas, kitas žingsnis.
- **Pavyzdinė meistro ataskaita.** `pavyzdziai/meistro-ataskaita.pdf`, išgalvotas butas, piešiniai vietoj nuotraukų.

## Naudotojo kartelė 1–5 (15:30)
- **1. Paprastumas.** Pradžioje vienas geltonas mygtukas, kiti keliai mažesni. Penki vaidmenys, jų užstrigimai ir 10 pataisytų vietų: `VAIDMENYS.md`. Vaidino programa, ne žmonės, todėl „per 5 sekundes“ dar nepatikrinta.
- **2. Vienas namas iki galo.** Sugalvotas 1978 m. mūrinis namas (85 000 €, 110 m², septikas, šulinys) pereina greitą atsakymą, apžiūrą, derybas, repeticiją, paskolą, nuomą, 90 dienų planą ir PDF. `irankiai/vienas-namas.mjs` sutikrina sumas ekrane ir PDF, `testai/vienas-namas.test.ts` palygina su paskaičiuotomis ranka. Neatitikimų dabar nėra. Rasta ir pataisyta: PDF trūko mėnesio sumos ir savų pinigų, septiko ir duobės kaina buvo ta pati.
- **3. Įkainių auditas.** `AUDITAS.md`: 11 įkainių pakeista (du iš jų pagal vadovo radinį), vienas naujas, marža antrą kartą nepatikrinta. Programoje „Kiek čia mūsų prielaidų“ rodo eurais, kiek kiekviena prielaida keičia būtent šio būsto rezultatą.
- **4. Kas iš to.** `VERSLAS.md`: kas mokėtų, trys kainų variantai, bandymas su 5 žmonėmis. Su tikrais žmonėmis dar nekalbėta.
- **5. Inspektoriaus režimas.** „Apžiūriu būstus klientams“: be kainos ir ploto, meistro vardas, nuotraukos, savi radiniai ir sąmatos, išvada, PDF klientui. Tikras meistras nebandė.

## Naudotojo kartelė A–F (13:50)
- **A. Nuosavas namas.** Duomenyse sklypas, perkama dalis, vanduo, nuotekos, matavimai, kelias, užbaigimas, rūsys. Kainoje atskiras skyrius „Namas ir sklypas“, kasmet nuotekų priežiūra ir kaminkrėtys. Apžiūroje pamatai, nuogrinda, rūsys, kaminas, vanduo, nuotekos, ribos, kelias, servitutai, registras: kiekvienas su piešiniu. Visas kelias nuo skelbimo iki PDF pereitas naršyklėje.
- **B. Skelbimai.** Rezultatai pirmą kartą, dar nieko netaisius: savas 40 rinkinys 97,1 %, nematyti 20 skelbimų 93,0 % (tai mažiau už 95 % tikslą), kito autoriaus 30 skelbimų 96,0 %. Ketvirtas 30 skelbimų rinkinys 91,4 %, penktas 91,7 %, šeštas 92,5 %: 95 % tikslo su visai nematytais tekstais nepasiekėme. Neteisingos kainos nebuvo nė vienos, abejotinus laukus programa klausia. Pataisius visi rinkiniai 100 %, bet tai jau matyti tekstai, todėl tikėkitės tokio lygio kaip pirmą kartą.
- **Aštuntas skelbimų rinkinys (50 tyčia sunkių, kito autoriaus)**: pirmu bandymu tik 83,8 %, neteisingų kainų 0. Pataisius bendras priežastis 94,6 %. Tikras skaičius naujam sunkiam tekstui yra pirmasis.
- **Septintas skelbimų rinkinys (30 tekstų)**: pirmu bandymu 96,4 %, po pataisymų 97,4 %, neteisingų kainų 0.
- **C. Kas siaurina ruožą.** Trys klausimai su suma, atsakoma čia pat.
- **D. Pastato tipas.** Penki piešiniai prie lauko „Sienos“, pasirinkus tipas įrašomas.
- **E. Naršyklės.** Chromium, Firefox ir WebKit: klaidų ir eigos patikros (nuotraukos, PDF, saugykla, darbas be interneto) kiekvienoje.
- **F. Kryptinis testas.** 10 būstų: brangesnis remontas, prastesnė klasė, didesnės palūkanos ar blogesnis atsakymas apie namą rezultato nepagerina.

## Naudotojo kartelė A–E (14:40)
- **Vietinis vandentiekis ir nuotekos** (`994f6fd`). Nebelaikoma miesto tinklais: programa klausia, gręžinys ar šulinys, valymo įrenginys ar septikas. 23 formuluotės testuose.
- **A. Derybų repeticija** (`29a1ce0`). Šešios pardavėjo frazės, po tris atsakymus, prie kiekvieno parašyta, kodėl veikia arba kenkia. Testas su 10 būstų patikrina kiekvieną skaičių: jis turi būti iš kainos, radinių, sąmatų ar jūsų surastų skelbimų. Kol radinys neaiškus arba pavojingas, sumos atsakyme nėra.
- **B. Dviese** (`18c643d`). 12 klausimų ir didžiausia suma kiekvienam atskirai, tuo pačiu telefonu arba persiunčiant kodą. Rodo nesutarimus su klausimu pokalbiui ir ką kiekvienas būstas atitinka iš būtinų dalykų.
- **C. Po pirkimo** (`a1730cb`). Datos nuo perdavimo dienos, terminai su šaltiniais, skaitiklių aktas, kalendoriaus failas. Remonto eilė: suma ta pati kaip „Kaina“ skiltyje (8 būstų testas).
- **D. Jautrumo testas** (`8b8746c`, PDF `8a6de4a`). Vienas sakinys: Euribor +2, šildymas +30 %, pardavimas po 5 metų.
- **E. Greitas režimas** (`8b8746c`). 10 paspaudimų nuo pradžios ekrano, skaitant ir skaitmenis. 60 sekundžių su žmogumi nematuota.

## Nepriklausoma patikra (15:15)
Atskiras tikrintojas perėjo namo kelią, repeticiją, „Dviese“, greitą režimą ir kraštutinius būstus. Rado 17 dalykų ir dvi smulkmenas, visi pataisyti ir turi testus arba naršyklės patikrą. Svarbiausi:
- Pigiam namui su daug darbų programa siūlė 0 €. Dabar sumos nesiūlo ir paaiškina kodėl.
- „Vilniaus g. 45, Šiauliai“ buvo laikoma Vilniumi, todėl nuoma ir šilumos kaina būdavo ne to miesto.
- Nuėmus varnelę viename skelbime, ji likdavo nuimta ir kitam.
- Neužbaigtam namui ar neaiškiam keliui buvo kviečiamas specialistas, nors reikia dokumentų.
- „Dviese“: gavus kodą nebuvo kaip išsiųsti savo.
- „Namo renovuoti nesiruošia“ buvo suprasta kaip planuojama renovacija (`85539d7`).

900 testai (`npx vitest run`) praeina. `irankiai/visos.sh`: Chromium 100 patikrų, Firefox ir WebKit po 71, blogai 0, trys paleidimai iš eilės. Į jas įeina 15 patikrų stovint bute kiekvienoje naršyklėje ir 27 vieno namo sumų sutikrinimai Chromium.

Greitis ir prieinamumas (`irankiai/prieinamumas.mjs`): lėtas 4G ir 4 kartus lėtesnis procesorius, pirmas vaizdas po 1,8 s, 197 KB. axe pažeidimų nėra, puslapis neslenka į šoną nuo 320 px pločio.

## Trys nepriklausomos patikros (16:00–16:50)
- **Skaičiavimai iš naujo Python kalba**, 2 000 atsitiktinių būstų, su mūsų rezultatais nesutapo 32. Rastos ir pataisytos klaidos:
  - 30 % įnašas kai kurioms kainoms išeidavo 1 € per didelis, ir programa rašydavo, kad bankas neduos;
  - bendrijos skola nuomos palyginime buvo skaičiuojama kasmet, nors ji vienkartinė;
  - nuotėkio relė kartais dėta prie visos elektros antrą kartą;
  - vonios sąmata nemažino blogo galo, o sunkesnis remontas galėjo išeiti pigesnis už lengvesnį;
  - pataisius statybos metus, paslėptas atsakymas apie renovaciją likdavo sumoje.
- **Kodo peržiūra**: penkios rimtos klaidos. Namui be servituto apžiūra atsidarydavo balta. „Nėra keista“ skelbime suprasta kaip „keista“, todėl kaina būdavo per maža. Labai ilgi tarpai tekste programą sustabdydavo. Greitai paspaudus galėjo atsisiųsti senas PDF. Sugadinta atsarginė kopija galėjo įrašyti netinkamus duomenis.
- **Atsitiktinis spaudinėjimas** trimis naršyklėmis, apie 1 500 paspaudimų ir įrašymų: rasta viena vieta, kur milijardo eurų kaina netilpo į telefono ekraną. Pataisyta.

## Rasta ir pataisyta
- Nenurodžius būklės, remontas buvo skaičiuojamas du kartus: kapitalinis ir dar atskirai elektra, vamzdžiai, vonia. 28 m² bute blogas galas buvo per didelis 14 460 €.
- Kelios vietos skyrėsi nuo vadovo taisyklių: brangimas 4 % vietoj 3 %, Euribor ruožas vietoj pastovaus, ±20 % prie sąskaitų sumos, draudimas ir notaro projektas bendroje sumoje. Dabar kaip taisyklėse.
- Suplanuotos renovacijos įmoka nesimatė mėnesio mokesčiuose, todėl „Lieka gyventi“ buvo per didelis.
- Per mažas įnašas buvo pažymimas tik įrašius pajamas. Dabar įspėja visada.
- Skelbimo skaitytuvas „renovuotas nebuvo“ suprasdavo kaip „renovuotas“, o „Klaipėdos raj.“ kaip Klaipėdos miestą.
- Be interneto programa neatsidarydavo, jei serveris siunčia `Vary` antraštę. Rasta tik tikroje naršyklėje.
- Radus pavojingą trūkumą programa liepdavo nesiūlyti kainos, bet čia pat duodavo žinutę su kaina.

- Smulkus radinys (vienas nesandarus langas) virsdavo viso darbo kaina.
- Apžiūroje greitai spaudant atsakymus, kartais grąžindavo prie ankstesnio klausimo.
- Palyginime telefone trečias būstas buvo pasislėpęs už krašto.
- „Parduodamas išnuomotas butas, 65 000 €“ likdavo be kainos.
- Su neaiškiais radiniais žinutė prašydavo didžiausios įmanomos nuolaidos.
- „Be areštų“ ar „nėra pelėsio“ skelbime buvo rodoma kaip įspėjimas.

## Kas programoje yra prielaida
Iš 122 įkainių 27 oficialūs, 48 rinkos kainos, 47 mūsų prielaidos (šaltinio nėra arba ruožą išvedėme patys). Visi matomi ekrane „Įkainiai ir šaltiniai“, ten juos galima pakeisti savais. Prielaidos yra:
- smulkūs darbai tvarkingame ir naujame būste, langų, stogo ir sienų ploto santykiai, kietojo kuro katilo kaina, nuotėkio relė;
- kiek tarnauja langai, elektra, vamzdžiai, vonia, stogas, katilas, nuotekos;
- kiek šilumos reikia pagal namo būklę, šilumos kainos ruožai miestams, katilų ir siurblio naudingumas, šildymo brangimas;
- bendrijos mokestis, kaupiamoji ir renovacijos įmoka, renovacijos pradžia, namo priežiūra ir draudimas;
- prijungimas prie vandentiekio, kiek kartų tuštinti septiką ar duobę;
- pragyvenimo išlaidos, būsto ir nuomos brangimas, nuomos ir investicijų grąža, pardavimo išlaidos.

## Ką turi patvirtinti žmogus
- **Statybininkas:** remonto ruožus, tarnavimo laikus, apžiūros patarimus (ypač balkonas, pamatas, sienos, kaminas, elektros skydelis) ir ar „pavojinga“ žymime tikrai pavojingus dalykus.
- **Teisininkas arba notaras:** areštą ir hipoteką (kada jau galima siūlyti kainą), dalies pirkimą, kelią be servituto, varžytynes, nuomininkus, naujo buto garantijas ir perdavimo aktą.

## 5 svarbiausi kiti darbai
1. Savininkas pereina programą savo telefone: vienas „Android“ ir vienas „iPhone“, nuo skelbimo iki PDF.
2. Savininkas nusprendžia dėl adreso internete: be jo neveikia nuoroda šeimai ir diegimas į telefoną.
3. Trys tikri pirkėjai be pagalbos: ar supranta sakinį viršuje, ar juo tiki, kur sustoja.
4. Statybininko ir teisininko pastabos pagal sąrašą aukščiau.
5. Didžiausias prielaidas (šiluma pagal namo būklę, smulkūs darbai) pakeisti tikrų sąskaitų duomenimis.

## Nepatikrinta arba neveikia
- Kainos puslapio paspaudžiamų sumų palietimo plotas 45 px, vaizdas nepakito. Išimtis: dvi viena po kitos stovinčios €/m² kainos, ten 32 ir 37 px, kad viena neuždengtų kitos. Kituose ekranuose nematuota.
Vadovo 50–53 užduotims reikia žmogaus: tikras telefonas, adresas internete, trys tikri pirkėjai, specialisto peržiūra.
- Nebandyta tikrame telefone ir tikrame Safari: tik jų varikliai (WebKit, Firefox, Chromium) su telefono ekrano dydžiu.
- Namo apžiūros patarimų statybų specialistas neperžiūrėjo. Kaminui ir pamatams patikimų kainų neturime, todėl jų į sumą nededame.
- Tikro telefono dalinimosi langas nebandytas, o iPhone „Failai“ programoje failas gali atsidaryti tik kaip peržiūra.
- Nuosprendžio ribų ir sakinių nekilnojamojo turto specialistas ir teisininkas neperžiūrėjo. Ar žmogus juo patikėtų, su tikrais žmonėmis neklausta.
- Statytojo garantijų ir užtikrinimo taisyklės paimtos iš įstatymų tekstų, bet šiandien galiojančios Statybos įstatymo redakcijos patvirtinti nepavyko.
- Sandėliuko kainos ir parkavimo kainos ne Vilniuje neturime: programa tai parašo ir į sumą neįtraukia.
- Skelbimo skaitytuvas kai kurių sakinių nesupranta, pvz., „sandėliuko ir parkavimo vietos nėra“ įrašo tik parkavimą. Įrašytus dalykus prieš perkeldami matote su citatomis.
- Trukmė „apie 10–13 minučių“ yra įvertis pagal punktų skaičių, su žmogumi nematuota.
- Derybų repeticijos frazės ir atsakymai yra mūsų parašyti, derybininkas jų neperžiūrėjo.
- „Po pirkimo“ elektros ir dujų terminai yra iš „Ignitis“ sąlygų, kitų tiekėjų gali skirtis. Teisininkas teksto neperžiūrėjo.
- Programa niekur nepaskelbta. Atsidaryti galima iš failo `ar-verta-pirkti.html`.
