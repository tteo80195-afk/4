# EIGA

Atnaujinta: 2026-12-28, 13:48 (Vilnius)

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

| 9. Smulkus radinys | PATIKRINTI | „Smulku“ sumos nekeičia, „Keisti viską“ prideda visą darbą, „Nežinau“ nuo 0 |
| 10. Skelbimo skaitytuvas | PATIKRINTI | žr. „Skelbimai“ žemiau; neteisingų kainų 0 |
| 11. „Sustok“ ir kaina PDF | PATIKRINTI | su pavojingu radiniu ekranas ir PDF kainos nesiūlo |
| 12. Atsakymas per 10 s | PATIKRINTI | 390x844 be slinkimo: pirkimo kaina, 10 metų, mėnuo ir „Prieš sprendžiant“; trys būstai gauna skirtingus sąrašus |
| 13. Palyginimas telefone | PATIKRINTI | 3 ir 5 būstai, 360 ir 390 px: nukirptų skaičių 0 |
| 14. NT mokestis | PATIKRINTI | tarifai su šaltiniu, atskira eilutė „Dar gali prisidėti“ |
| 15. Netikras tikslumas | PATIKRINTI | sumos suapvalintos, ruožai vietoj vieno skaičiaus |

## Naudotojo kartelė A–F (13:50)
- **A. Nuosavas namas.** Duomenyse sklypas, perkama dalis, vanduo, nuotekos, matavimai, kelias, užbaigimas, rūsys. Kainoje atskiras skyrius „Namas ir sklypas“, kasmet nuotekų priežiūra ir kaminkrėtys. Apžiūroje pamatai, nuogrinda, rūsys, kaminas, vanduo, nuotekos, ribos, kelias, servitutai, registras: kiekvienas su piešiniu. Visas kelias nuo skelbimo iki PDF pereitas naršyklėje.
- **B. Skelbimai.** Rezultatai pirmą kartą, dar nieko netaisius: savas 40 rinkinys 97,1 %, nematyti 20 skelbimų 93,0 % (tai mažiau už 95 % tikslą), kito autoriaus 30 skelbimų 96,0 %. KETVIRTAS Pataisius visi rinkiniai 100 %, bet tai jau matyti tekstai, todėl tikėkitės tokio lygio kaip pirmą kartą.
- **C. Kas siaurina ruožą.** Trys klausimai su suma, atsakoma čia pat.
- **D. Pastato tipas.** Penki piešiniai prie lauko „Sienos“, pasirinkus tipas įrašomas.
- **E. Naršyklės.** Chromium, Firefox ir WebKit: po 15 klaidų patikrų ir 18 eigos patikrų (nuotraukos, PDF, saugykla, darbas be interneto) kiekvienoje.
- **F. Kryptinis testas.** 10 būstų: brangesnis remontas, prastesnė klasė, didesnės palūkanos ar blogesnis atsakymas apie namą rezultato nepagerina.

TESTAI testai (`npx vitest run`) ir 33 patikros kiekvienoje iš trijų naršyklių (`irankiai/visos.sh`) praeina.

Greitis ir prieinamumas (`irankiai/prieinamumas.mjs`): lėtas 4G ir 4 kartus lėtesnis procesorius, pirmas vaizdas po 1,2 s, 146 KB. axe pažeidimų nėra, puslapis neslenka į šoną nuo 320 px pločio.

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
- „Be areštų“ ar „nėra pelėsio“ skelbime buvo rodoma kaip įspėjimas.

## Nepatikrinta arba neveikia
- Nebandyta tikrame telefone ir tikrame Safari: tik jų varikliai (WebKit, Firefox, Chromium) su telefono ekrano dydžiu.
- Namo apžiūros patarimų statybų specialistas neperžiūrėjo. Kaminui ir pamatams patikimų kainų neturime, todėl jų į sumą nededame.
- Trukmė „apie 10–13 minučių“ yra įvertis pagal punktų skaičių, su žmogumi nematuota.
- Programa niekur nepaskelbta.
