# Kas už tai mokėtų

Tai planas, o ne prognozė. **Su nė vienu tikru pirkėju, inspektoriumi ar brokeriu dar nekalbėta.** Kainos žemiau yra spėjimai, kuriuos reikia patikrinti. Rinkos dydžio, klientų skaičiaus ir pajamų nerašome, nes jų nežinome.

## Trumpai
Pradėti nuo **būsto inspektoriaus**: apžiūros gale jis klientui atiduoda PDF su savo vardu, nuotraukomis ir išvada. Tai jau veikia. Jis dirba nuolat, jam lengva pasakyti, kiek laiko sutaupo, ir užtenka vieno pokalbio, kad suprastume, ar tinka.

## Kas mokėtų
| Kas | Už ką | Kodėl gali mokėti | Kodėl gali nemokėti |
|---|---|---|---|
| **Inspektorius, meistras** | Ataskaita klientui su jo vardu | Dirba nuolat, ataskaitą vis tiek rašo | Jau turi savo šabloną; gali norėti savo logotipo ir savo sąrašo |
| **Pirkėjas** | Viena patikra prieš didžiausią pirkinį | Klaida kainuoja tūkstančius | Perka kartą, todėl kiekvieną kartą reikia naujo žmogaus; daug kas tikisi nemokamai |
| **Brokeris** | Aiški suvestinė pirkėjui | Rodo skaidrumą | Dirba pardavėjui, o programa rodo trūkumus ir mažesnę kainą. Tinka nebent pirkėjo atstovui |

Brokeriui neduotume galimybės paslėpti trūkumų: tada ataskaita nieko verta.

## Trys kainų variantai
Vienintelis turimas atskaitos taškas: namo patikra su specialistu skelbiama už 300–500 € (šaltiniai `data/ikainiai.json`, `namo_patikra`). Visa kita yra spėjimas.

| | A. Vieną kartą | B. Už ataskaitą | C. Mėnesiui |
|---|---|---|---|
| Kam | Pirkėjui | Inspektoriui | Inspektoriui, pirkėjo atstovui |
| Bandoma kaina | 19 € už vieną pirkimą | 9 € už ataskaitą | 39 € per mėnesį, kiek nori ataskaitų |
| Nemokamai | Greitas atsakymas | Pirmos trys ataskaitos | Pirmos trys ataskaitos |
| Mokama | Apžiūra, derybos, PDF, 90 dienų planas | PDF be užrašo „bandomoji“ | Tas pats |
| Kaip skaityti kainą | – | 2–3 % nuo 300–500 € patikros | Pigiau už B nuo penktos ataskaitos per mėnesį (5 × 9 = 45 €) |

Siūlome bandyti B: inspektorius moka tik tada, kai pats uždirba. C siūlyti tam, kas jau padarė penkias.

## Kaip patikrinti su 5 tikrais žmonėmis
Trys inspektoriai ir du pirkėjai, kurie būsto ieško dabar. Ne draugai: jie pagirs.

**Inspektorius (apie 30 min., geriausia per tikrą apžiūrą)**
1. „Parodykite paskutinę ataskaitą, kurią atidavėte klientui. Kiek laiko ją rašėte?“
2. Paduokite telefoną: „Apžiūrėkite šį butą ir atiduokite man ataskaitą.“ Nepadėkite. Užrašykite, kur sustojo.
3. „Ar šitą atiduotumėte klientui rytoj? Ko trūksta?“
4. „Ataskaita kainuotų 9 €. Imate trims kitoms apžiūroms?“ Tylėkite, kol atsakys.

**Pirkėjas (apie 20 min., su skelbimu, kurį jis pats žiūri)**
1. Atidarykite pradžią ir skaičiuokite iki penkių: „Ką čia spaustumėte?“
2. „Sužinokite, kiek šis būstas iš tikrųjų kainuos.“ Laikrodis: ar užteko minutės?
3. „Pasakykite savais žodžiais, ką reiškia šie du skaičiai.“
4. „Patikra šiam pirkimui kainuotų 19 €. Imate?“

**Ką laikome „taip“:** žmogus pats paprašo naudoti tikram darbui, susitaria dėl datos arba sutinka mokėti iš karto. „Įdomu“ ir „gera idėja“ yra „ne“.

| Rezultatas | Ką darome |
|---|---|
| Bent 2 iš 3 inspektorių sutinka mokėti | Darome mokamą versiją inspektoriams |
| Naudotų, bet už 9 € neima | Klausiame, kas trukdo: kaina ar trūkstamas dalykas. Taisome vieną dalyką ir bandome su dviem naujais |
| Nė vienas nenaudotų rytoj | Inspektorių kelią stabdome |
| Abu pirkėjai supranta skaičius ir sutinka mokėti 19 € | Bandome A su dar penkiais |
| Pirkėjai nesupranta skaičių | Pirma taisome pradžią, apie kainą nekalbame |

Pildoma lentelė (vardų nerašyti, repozicija vieša):

| Nr. | Kas | Data | Kur sustojo | Naudotų rytoj? | Mokėtų? Kiek? | Jo žodžiai |
|---|---|---|---|---|---|---|
| 1 | inspektorius | | | | | |
| 2 | inspektorius | | | | | |
| 3 | inspektorius | | | | | |
| 4 | pirkėjas | | | | | |
| 5 | pirkėjas | | | | | |

Penki pokalbiai neparodo, kiek žmonių pirktų. Jie parodo tik, ar verta tęsti.

## Ko reikia prieš imant pinigus
- **Kodas viešas.** Repozicija vieša, todėl programą gali pasiimti kiekvienas. Prieš pardavinėjant reikia nuspręsti: uždaryti ją arba parduoti patogumą ir pagalbą.
- **Specialistas** turi peržiūrėti apžiūros sąrašą: dabar tai bendra praktika.
- **Teisininkas** turi peržiūrėti atsakomybės tekstą ir tai, kas atsako už klaidą inspektoriaus ataskaitoje.
- Mokėjimo, paskyrų ir interneto adreso nėra. Pirmiems trims klientams užtektų failo ir paprastos sąskaitos.
- Ataskaitoje yra kliento adresas ir nuotraukos. Dabar jie lieka inspektoriaus telefone; jei atsirastų serveris, reikėtų asmens duomenų taisyklių.
