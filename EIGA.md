# EIGA

Atnaujinta: 2026-12-28, 15:22 (Vilnius)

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

## Naudotojo kartelė A–F (13:50)
- **A. Nuosavas namas.** Duomenyse sklypas, perkama dalis, vanduo, nuotekos, matavimai, kelias, užbaigimas, rūsys. Kainoje atskiras skyrius „Namas ir sklypas“, kasmet nuotekų priežiūra ir kaminkrėtys. Apžiūroje pamatai, nuogrinda, rūsys, kaminas, vanduo, nuotekos, ribos, kelias, servitutai, registras: kiekvienas su piešiniu. Visas kelias nuo skelbimo iki PDF pereitas naršyklėje.
- **B. Skelbimai.** Rezultatai pirmą kartą, dar nieko netaisius: savas 40 rinkinys 97,1 %, nematyti 20 skelbimų 93,0 % (tai mažiau už 95 % tikslą), kito autoriaus 30 skelbimų 96,0 %. Ketvirtas 30 skelbimų rinkinys 91,4 %, penktas 91,7 %, šeštas 92,5 %: 95 % tikslo su visai nematytais tekstais nepasiekėme. Neteisingos kainos nebuvo nė vienos, abejotinus laukus programa klausia. Pataisius visi rinkiniai 100 %, bet tai jau matyti tekstai, todėl tikėkitės tokio lygio kaip pirmą kartą.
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

348 testai (`npx vitest run`) ir 50 patikrų Chromium, po 48 Firefox ir WebKit (`irankiai/visos.sh`) praeina.

Greitis ir prieinamumas (`irankiai/prieinamumas.mjs`): lėtas 4G ir 4 kartus lėtesnis procesorius, pirmas vaizdas po 1,5 s, 175 KB. axe pažeidimų nėra, puslapis neslenka į šoną nuo 320 px pločio.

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

## Nepatikrinta arba neveikia
- Nebandyta tikrame telefone ir tikrame Safari: tik jų varikliai (WebKit, Firefox, Chromium) su telefono ekrano dydžiu.
- Namo apžiūros patarimų statybų specialistas neperžiūrėjo. Kaminui ir pamatams patikimų kainų neturime, todėl jų į sumą nededame.
- Trukmė „apie 10–13 minučių“ yra įvertis pagal punktų skaičių, su žmogumi nematuota.
- Derybų repeticijos frazės ir atsakymai yra mūsų parašyti, derybininkas jų neperžiūrėjo.
- „Po pirkimo“ elektros ir dujų terminai yra iš „Ignitis“ sąlygų, kitų tiekėjų gali skirtis. Teisininkas teksto neperžiūrėjo.
- Programa niekur nepaskelbta. Atsidaryti galima iš failo `ar-verta-pirkti.html`.
