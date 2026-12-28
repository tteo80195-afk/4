# PLANAS: „Ar verta pirkti?“

Būsto pirkėjo patikra Lietuvoje. TypeScript PWA, veikia be interneto, duomenys lieka įrenginyje.

## 1 etapas: nuo įvedimo iki tikrosios kainos
- [x] Projekto karkasas (Vite, Preact, TypeScript, testai)
- [x] `data/ikainiai.json`: intervalas nuo–iki, šaltinis, data, žyma „prielaida“
- [x] Būsto duomenų forma ir saugojimas įrenginyje (IndexedDB)
- [x] Skelbimo teksto narstymas savo taisyklėmis (be jokio svetainių skaitymo)
- [x] Tikroji kaina: pirkimo išlaidos, remontas, šildymas 10/20 m., renovacija, bendrija
- [x] Kiekvienas skaičius paaiškinamas paspaudus (formulė, įvestys, šaltiniai)

## 2 etapas: skaičiavimų patikra
- [x] Bent 20 testų prieš rankomis suskaičiuotus pavyzdžius
- [x] Paskola: anuitetas, linijinis, Euribor +1/+2/+3, kiek lieka gyventi
- [x] Narstyklės testai su įvairiais skelbimų tekstais

## 3 etapas: apžiūros vedlys
- [x] Žingsniai pagal pastato tipą (blokinis, mūrinis, karkasinis, medinis, naujas)
- [x] Piešiniai, kur žiūrėti
- [x] Nuotraukos lieka įrenginyje
- [x] Rizikos įvertinimas; radiniai patenka į tikrąją kainą

## 4 etapas: palyginimas, derybos, PDF
- [x] Klausimai pardavėjui ir dokumentų sąrašas
- [x] Kelių būstų palyginimas
- [x] „Kiek siūlyti“ su argumentais ir paruoštu tekstu
- [x] PDF ataskaita (šeimai / meistrui)
- [x] Nuoma prieš pirkimą

## 5 etapas: dizainas ir greitis
- [x] Veikimas be interneto patikrintas naršyklėje
- [x] Nuotraukos 390x844 ir 1440x900 visų ekranų, peržiūrėtos akimis
- [x] Prieinamumas: klaviatūra, kontrastas, etiketės
- [x] Greitis telefone: dydis, pirmo ekrano laikas

## Papildomai, jei lieka laiko
- [x] Atsarginė kopija (eksportas ir importas į failą)
- [x] Savi įkainiai (pvz., gautas meistro pasiūlymas vietoje intervalo)

## 6 etapas: naudotojo nauja kartelė (2026-12-28, 13:50)
- [ ] A. Nuosavo namo kelias: sklypas, pamatai, stogas, vanduo, nuotekos, rūsys, kaminas ir katilas, užbaigimas, servitutai, kelias; atskiros išlaidos, žingsniai, piešiniai, iki PDF
- [ ] B. 40 sugalvotų skelbimų, bent 95 % laukų; abejotinus laukus paklausti
- [ ] C. Trys klausimai, kurie labiausiai siaurina ruožą, su suma ir paspaudžiami
- [ ] D. Piešiniai, iš kurių atpažįstamas pastato tipas
- [ ] E. Patikros su WebKit ir Firefox
- [ ] F. Kryptinis testas su 10 būstų
