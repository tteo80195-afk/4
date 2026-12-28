# 05. Skaičiavimo taisyklės ir trys kontroliniai pavyzdžiai

Pagal šias taisykles vadovas atskirai suskaičiavo 10 būstų. Trys – čia, septynių atsakymai neskelbiami, kad patikra liktų nepriklausoma.
Apvalinama TIK rodant, skaičiuojama nesuapvalinta.

1. **Notaras, sutartis:** 0,37 % kainos, ne mažiau 76, ne daugiau 5000 €. Nuo = be PVM, iki = × 1,21.
2. **Notaras, hipoteka** (tik su paskola): 0,25 % turto vertės, ne mažiau 54 €, ne daugiau 190 € (vertė ≤ 220 000 €) arba 360 €. Jauna šeima ir pirmas būstas iki 120 000 € – 0 €. PVM kaip aukščiau.
3. **Registravimas:** notaro prašymas 5 € (iki × 1,21) + 17,19 € × objektų skaičius + 8,60 €, jei yra hipoteka.
4. **Tik su paskola:** vertinimas (butas 110–350, namas 180–450) + banko mokestis: nuo 0, iki max(200 €; 0,5 % paskolos) (pakeista 3 rate, buvo 180 € ir 0,4 %).
5. **Šildymas per N metų:** metų kaina × N (nuo, augimas 0 %) … metų kaina × ((1,03^N − 1)/0,03) (iki, augimas 3 %). Augimas – PRIELAIDA, keičiama. Žinoma tikra metų suma pakeičia kWh × ct abiejuose galuose.
6. **Bendrija ir kaupimas:** mėnesio suma × 12, augimas tas pats.
7. **Renovacija:** žinoma įmoka × 12 × min(N; likę metai), be augimo. Jei tik suplanuota – `renovacija_imoka` × plotas.
7a. **Namui:** patikros 0–700 € (namo patikra, geodezininkas), nežinomi matavimai, vanduo, nuotekos – pagal Code eilutes „Namas ir sklypas“; namo priežiūra 4–12 €/m² per metus vietoj bendrijos.
8. **Palūkanos:** anuitetas, tik palūkanų dalis per pirmus N metų. Nuo: 3,156 + 1,2 = 4,356 %; iki: 3,156 + 1,9 = 5,056 %, pastovi visą laiką (PRIELAIDA). Euribor +1/+2/+3 rodomas atskirai, į sumą neįeina.
9. **Iš viso** = kaina + 1…8 + remontas. Paskolos kūnas nepridedamas.

### B01 {"rusis": "butas", "kaina": 95000, "plotas": 50, "miestas": "kaunas", "kwh": "kwh_senas", "paskola": 85500, "terminas": 30, "bendrija_men": 20, "objektai": 1, "remontas": [4500, 12800]}
| Eilutė | 10 m. nuo | 10 m. iki | 20 m. nuo | 20 m. iki |
|---|---|---|---|---|
| sandoris | 682.29 | 1464.56 | 682.29 | 1464.56 |
| remontas | 4500.00 | 12800.00 | 4500.00 | 12800.00 |
| sildymas | 4390.25 | 11203.08 | 8780.50 | 26259.07 |
| bendrija | 2400.00 | 2751.33 | 4800.00 | 6448.89 |
| renovacija | 0.00 | 0.00 | 0.00 | 0.00 |
| palukanos | 33771.35 | 39594.15 | 58097.88 | 68796.77 |
| is_viso | 140743.89 | 162813.11 | 171860.67 | 210769.29 |

### B02 {"rusis": "butas", "kaina": 210000, "plotas": 62, "miestas": "vilnius", "kwh": "kwh_naujas", "paskola": 178500, "terminas": 25, "bendrija_men": 45, "objektai": 3, "remontas": [0, 0]}
| Eilutė | 10 m. nuo | 10 m. iki | 20 m. nuo | 20 m. iki |
|---|---|---|---|---|
| sandoris | 1142.17 | 2478.79 | 1142.17 | 2478.79 |
| remontas | 0.00 | 0.00 | 0.00 | 0.00 |
| sildymas | 2232.00 | 5404.98 | 4464.00 | 12668.82 |
| bendrija | 5400.00 | 6190.49 | 10800.00 | 14510.00 |
| renovacija | 0.00 | 0.00 | 0.00 | 0.00 |
| palukanos | 67848.83 | 79623.55 | 108754.67 | 128867.07 |
| is_viso | 286623.00 | 303697.81 | 335160.84 | 368524.68 |

### B03 {"rusis": "butas", "kaina": 60000, "plotas": 48, "miestas": "siauliai", "kwh": "kwh_naujas", "bendrija_men": 15, "objektai": 1, "renovacija": {"imoka_men": 62, "metai": 12}, "remontas": [7200, 16800]}
| Eilutė | 10 m. nuo | 10 m. iki | 20 m. nuo | 20 m. iki |
|---|---|---|---|---|
| sandoris | 244.19 | 291.86 | 244.19 | 291.86 |
| remontas | 7200.00 | 16800.00 | 7200.00 | 16800.00 |
| sildymas | 1482.24 | 3590.93 | 2964.48 | 8416.83 |
| bendrija | 1800.00 | 2063.50 | 3600.00 | 4836.67 |
| renovacija | 7440.00 | 7440.00 | 8928.00 | 8928.00 |
| palukanos | 0.00 | 0.00 | 0.00 | 0.00 |
| is_viso | 78166.43 | 90186.29 | 82936.67 | 99273.36 |
