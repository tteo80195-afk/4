# 03. Šildymas, renovacija, remontas: kaip skaičiuoti ir ko netvirtinti

Skaičiai: `ikainiai.json`. Čia – taisyklės ir spąstai. Patikrinta 2026-12-28.

## Šildymas
- Metų kaina = plotas × kWh/m² per metus × ct/kWh / 100. Nuo = visi žemi galai, iki = visi aukšti galai.
- **PVM šilumai nuo 2026-01-01 yra 21 %, ne 9 %** (LRT, 2025-12-24). Skelbiamos miestų kainos yra BE PVM. Skaičiuoti su PVM.
- Miestų kaina per metus kinta: Vilniuje 2025 m. spalį 5,42, 2026 m. gruodį 8,05 ct/kWh be PVM. Todėl imtas sezono vidurkis, ne vieno mėnesio kaina.
- **Tikra sąskaita visada geriau už klasę.** Jei žmogus turi pernykštes sąskaitas (€ už lapkritį–kovą) arba sertifikate parašytą kWh/m², naudoti jas ir intervalą siaurinti.
- **Energinė klasė NĖRA fiksuotas kWh/m² skaičius.** Interneto lentelės viena kitai prieštarauja (B klasė: 70–100, 75–110 arba 101–150), nes pagal STR 2.01.02:2016 riba priklauso nuo pastato ploto ir paskirties. Klasę naudoti tik grubiai grupei parinkti:

| Klasė | Grupė `ikainiai.json` | Tipas |
|---|---|---|
| A++, A+, A, B | kwh_naujas | prielaida |
| C, D | kwh_vidutinis | prielaida |
| E, F, nežinoma sename name | kwh_senas | prielaida |
| G | kwh_prastas | prielaida |

- 2025–2026 sezonas buvo šaltas: suvartojimas ~21 % didesnis nei įprastai (LŠTA). Vienos žiemos sąskaita gali klaidinti į abi puses.
- Individualus namas su dujomis, elektra ar kietuoju kuru: centralizuotos kainos netinka. Kol nėra duomenų, prašyti tikros metų sumos.

## Renovacija: trys skirtingi atvejai (nesumaišyti)
1. **Renovuota, paskola dar mokama:** imti tikrą įmoką iš sąskaitos ir likusį terminą. Po termino pabaigos įmoka = 0.
2. **Renovacija suplanuota arba nubalsuota:** `renovacija_imoka` nuo pradžios metų, iki 20 metų, o šildymo grupę po darbų pakeisti į kwh_naujas.
3. **Nerenovuota ir neplanuojama:** 0 €, bet parodyti riziką atskirai („jei bus nuspręsta“), į bendrą sumą NEĮTRAUKTI.
- Jei tikra įmoka jau yra bendrijos sąskaitoje, antrą kartą nepridėti.

## Remontas
- Radinys apžiūroje → konkretus darbas iš lentelės. „Kapitalinis“ jau apima elektrą, vamzdynus ir vonią: kartu su jais sumuoti NEGALIMA.
- Dalis rangovų kainas skelbia be PVM. Viršutiniai galai gali būti ~21 % per maži: rodyti pastabą.

## Kontrolė pagal tikras sąskaitas (1 ratas)
LŠTA, 2025–2026 m. sezonas, su PVM (https://lsta.lt/aktualijos/lsta-pranesimas-2025-2026-metu-sildymo-sezonui-besibaigiant/):
neapšiltintas namas ~2,18 €/m², renovuotas ~0,91 €/m² (pernai 1,56 ir 0,55). Suprantu tai kaip vidutinį šildymo mėnesį: puslapio santraukoje parašyta „sezonui“, bet sezonui suma būtų neįmanomai maža.
- Neapšiltintas, 5 mėn.: 7,8–10,9 €/m² per metus. Mūsų Kauno ruožas 8,8–19,5: telpa, bet viršus platus.
- Renovuotas, 5 mėn.: 2,8–4,6 €/m². Mūsų 4,1–8,7: apatinis galas tinka, viršutinis per atsargus.
Išvada: šildymo ruožas greičiau per brangus nei per pigus. Dėl to tikrų sąskaitų prašymas – svarbiausias būdas ruožui susiaurinti. Grupių nekeičiu, kol neturiu sezono kWh/m².

## Kas keičiasi 2027-01-01 (2 ratas, žiūrėta 2026-12-28, paieškos ištraukos)
| Kas | Iki 2026-12-31 | Nuo 2027-01-01 | Šaltinis |
|---|---|---|---|
| Dujos šildymui (301–20 000 m³) | 0,69 €/m³ | 1,01 patvirtinta 11-27; 12-16 VERT pranešė iki metų pabaigos ketinanti patvirtinti 0,95 (LRT, alkas.lt); galutinio patvirtinimo 12-28 neradau | vert.lt, kaipkada.lt |
| Visuomeninė elektra „Standartinis“ | 24 ct/kWh | 29,5 ct/kWh | ignitis.lt |
| PVM centrinei šilumai | 21 % | 21 % (siūlymas grąžinti 9 % registruotas 2026-09-17; priėmimo neradau) | lrt.lt, alkas.lt |
| Registrų centro įkainiai | 17,19 / 8,60 € | pokyčių neradau; keičiasi naujų statinių registravimo TVARKA (prašymą teikia matininkas) | registrucentras.lt, kasvyksta.lt |
