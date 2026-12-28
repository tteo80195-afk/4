# PLANAS: „Ar verta pirkti?“

Būsto pirkėjo patikra Lietuvoje. TypeScript PWA, veikia be interneto, duomenys lieka įrenginyje.

## 1 etapas: nuo įvedimo iki tikrosios kainos
- [ ] Projekto karkasas (Vite, Preact, TypeScript, testai)
- [ ] `data/ikainiai.json`: intervalas nuo–iki, šaltinis, data, žyma „prielaida“
- [ ] Būsto duomenų forma ir saugojimas įrenginyje (IndexedDB)
- [ ] Skelbimo teksto narstymas savo taisyklėmis (be jokio svetainių skaitymo)
- [ ] Tikroji kaina: pirkimo išlaidos, remontas, šildymas 10/20 m., renovacija, bendrija
- [ ] Kiekvienas skaičius paaiškinamas paspaudus (formulė, įvestys, šaltiniai)

## 2 etapas: skaičiavimų patikra
- [ ] Bent 20 testų prieš rankomis suskaičiuotus pavyzdžius
- [ ] Paskola: anuitetas, linijinis, Euribor +1/+2/+3, kiek lieka gyventi
- [ ] Narstyklės testai su įvairiais skelbimų tekstais

## 3 etapas: apžiūros vedlys
- [ ] Žingsniai pagal pastato tipą (blokinis, mūrinis, karkasinis, medinis, naujas)
- [ ] Piešiniai, kur žiūrėti
- [ ] Nuotraukos lieka įrenginyje
- [ ] Rizikos įvertinimas; radiniai patenka į tikrąją kainą

## 4 etapas: palyginimas, derybos, PDF
- [ ] Klausimai pardavėjui ir dokumentų sąrašas
- [ ] Kelių būstų palyginimas
- [ ] „Kiek siūlyti“ su argumentais ir paruoštu tekstu
- [ ] PDF ataskaita (šeimai / meistrui)
- [ ] Nuoma prieš pirkimą

## 5 etapas: dizainas ir greitis
- [ ] Veikimas be interneto patikrintas naršyklėje
- [ ] Nuotraukos 390x844 ir 1440x900 visų ekranų, peržiūrėtos akimis
- [ ] Prieinamumas: klaviatūra, kontrastas, etiketės
- [ ] Greitis telefone: dydis, pirmo ekrano laikas

## Papildomai, jei lieka laiko
- [ ] Atsarginė kopija (eksportas ir importas į failą)
- [ ] Savi įkainiai (pvz., gautas meistro pasiūlymas vietoje intervalo)
