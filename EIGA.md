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

108 testai ir 17 patikrų tikroje naršyklėje (`irankiai/patikra.mjs`) praeina.

Greitis ir prieinamumas (`irankiai/prieinamumas.mjs`): lėtas 4G ir 4 kartus lėtesnis procesorius, pirmas vaizdas po 1,0 s, 118 KB. axe pažeidimų nėra, puslapis neslenka į šoną nuo 320 px pločio.

## Rasta ir pataisyta
- Nenurodžius būklės, remontas buvo skaičiuojamas du kartus: kapitalinis ir dar atskirai elektra, vamzdžiai, vonia. 28 m² bute blogas galas buvo per didelis 14 460 €.
- Kelios vietos skyrėsi nuo vadovo taisyklių: brangimas 4 % vietoj 3 %, Euribor ruožas vietoj pastovaus, ±20 % prie sąskaitų sumos, draudimas ir notaro projektas bendroje sumoje. Dabar kaip taisyklėse.
- Suplanuotos renovacijos įmoka nesimatė mėnesio mokesčiuose, todėl „Lieka gyventi“ buvo per didelis.
- Per mažas įnašas buvo pažymimas tik įrašius pajamas. Dabar įspėja visada.
- Skelbimo skaitytuvas „renovuotas nebuvo“ suprasdavo kaip „renovuotas“, o „Klaipėdos raj.“ kaip Klaipėdos miestą.
- Be interneto programa neatsidarydavo, jei serveris siunčia `Vary` antraštę. Rasta tik tikroje naršyklėje.
- Radus pavojingą trūkumą programa liepdavo nesiūlyti kainos, bet čia pat duodavo žinutę su kaina.

## Nepatikrinta arba neveikia
- Nebandyta tikrame telefone: tik Chromium su telefono ekrano dydžiu. Safari ir Firefox nebandyti.
- Trukmė „apie 12 minučių“ yra įvertis pagal punktų skaičių, su žmogumi nematuota.
- Programa niekur nepaskelbta.
