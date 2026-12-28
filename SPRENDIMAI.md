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
- `renovacija_imoka`: viršutinė riba 3,5 €/m², nes naujame APVA kvietime po 5 metų palūkanos 3 % + Euribor.
- `euribor6_siandien` (dabartinei įmokai) atskirtas nuo ilgalaikio `euribor6` (palūkanoms per 10 ir 20 metų).
- Pridėta: notaro projektas ir aktas 0–72,6 €, pirmų metų draudimas 70–250 €, banko mažiausias mokestis 0–200 €.

## Duomenys ir privatumas
- Viso eksporto faile yra pajamos (kad rezultatai sutaptų), apie tai parašyta prie mygtuko. **Vieno būsto** faile pajamų ir kitų paskolų nėra, nes jis skirtas siųsti.
- PDF meistrui: be kainos ir pinigų. PDF šeimai: pajamos tik pažymėjus.
- Nuotraukos sumažinamos iki 1400 px, kartu dingsta vietos (GPS) duomenys.
- Importas tikrina kiekvieną lauką ir įrašo viena operacija: arba viskas, arba nieko.

## Abejonės, kurias verta patikrinti žmogui
- Dalis oficialių svetainių (LB, Registrų centras, Vyriausybė) automatinį skaitymą atmetė, todėl kai kurie įkainiai paremti antriniais šaltiniais. Prieš viešą paleidimą verta sutikrinti su originalu.
- NT mokestis nerodomas: patikimo šaltinio neradome.
- Dokumentų kainos (registro išrašas apie 2,64 €, kadastro lapas 1,45–2,90 €) ir apžiūros patarimai yra tekste, ne įkainių lentelėje.
- Apžiūros patarimai yra bendra praktika. Statybų specialistas jų neperžiūrėjo.
