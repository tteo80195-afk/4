"""Perkelia projekto vadovo patikrintus įkainius (šakos „uzduotys“ DUOMENYS/ikainiai.json) į data/ikainiai.json.
Paleidimas: git show origin/uzduotys:DUOMENYS/ikainiai.json | python3 irankiai/perkelti-duomenis.py
Mūsų papildomi įkainiai lieka; sutampantys id perrašomi, išskyrus SKIRIASI (priežastys SPRENDIMAI.md)."""
import json, sys
SKIRIASI = {'euribor6'}
PASTABOS = {
    'nuotekos': 'Bendra abiejų darbų suma palyginimui. Skaičiuojame atskirai: gręžinį ir valymo įrenginį.',  # vadovo darbinės pastabos, perrašytos žmogui, kuris skaito įkainių puslapį
    'notaras_pirkimas': 'Mažesnis skaičius be PVM, didesnis su 21 % PVM.',
    'notaras_hipoteka': 'Mažesnis skaičius be PVM, didesnis su 21 % PVM. Jauna šeima už pirmą būstą iki 120 000 € nemoka.',
    'rc_nuosavybe': 'Butas, sandėliukas ir garažas gali būti trys atskiri objektai.',
    'notaras_prasymas': 'Mažesnis skaičius be PVM, didesnis su 21 % PVM.',
    'vertinimas_butas': 'Viešų kainoraščių kainos. Didelio ar netipiško buto vertinimas brangesnis. Dalis kainų be PVM.',
    'vertinimas_namas': 'Viešų kainoraščių pradinės kainos. Dalis jų be PVM.',
    'banko_mokestis': 'Swedbank kaina. Per akcijas ar imant žaliąją paskolą mokesčio gali nebūti. Kitų bankų kainynai nesutikrinti.',
    'dsti': 'Galioja nuo 2026-08-01. Naujos paskolos įmoka skaičiuojama su ne mažesnėmis kaip 6 % palūkanomis.',
    'dsti_norma': 'Jei tikros palūkanos didesnės, bankas ima tikras.',
    'inasas_antra': '15 %, jei grąžinta daugiau nei pusė ankstesnių paskolų.',
    'marza': '8 bankų pasiūlymai, 2026 m. liepa–lapkritis. Dažniausiai 1,2–1,3 %.',
    'siluma_salis': 'Šalies vidurkis: nuo praėjusio sezono iki blogiausios šio sezono prognozės, su 21 % PVM. Mažuose miestuose gali būti iki 18 ct.',
    'renovacija_m2': 'APVA 2026 m. projektų vidurkis. Mažesnis skaičius: tik statybos darbai.',
    'renovacija_parama': 'Orientacinė. Tikroji skaičiuojama pagal fiksuotus įkainius.',
    'remontas_kapitalinis': 'Vienas rangovas senai statybai Vilniuje skelbia nuo 399 €/m².',
    'elektra': 'Su medžiagomis. Didesnė kaina gali būti be PVM.',
    'elektra_m2': 'Mažesnis skaičius: vieno rangovo kaina už m². Didesnis: viso buto kaina, padalyta iš ploto.',
    'vonia': 'Didesnė kaina be PVM.',
    'stogas_m2': 'Gegnių keitimas atskirai. Šiferyje gali būti asbesto: jį šalina tik licencijuoti vežėjai.',
    'nt_mokestis_pagrindinis': 'Iki 450 000 € mokestinės vertės mokesčio nėra. Kol savivaldybė tarifo nenustatė, taikoma 0,1 %. Mokestinę vertę nustato Registrų centras, ji nelygi kainai.',
    'nt_mokestis_kitas': 'Visų jūsų būstų, kuriuose gyvenamosios vietos nedeklaravote, vertės sudedamos. Iki 50 000 € mokesčio nėra, toliau 0,2 %, nuo 200 000 € 0,4 %, nuo 400 000 € 0,6 %, nuo 600 000 € 0,8 %, nuo 1 000 000 € 1 %.',
    'nuotekio_rele': 'Pats prijungimas kainuoja 8–30 €. Relės kaina, atvykimas ir galimas skydelio pertvarkymas yra prielaida.',
    'saskaita_senas': 'Lapkričio–kovo sąskaitų vidurkis: pernai ir šią, šaltesnę, žiemą. Padeda pasitikrinti, į sumas neįeina.',
    'saskaita_renovuotas': 'Lapkričio–kovo sąskaitų vidurkis: pernai ir šią, šaltesnę, žiemą. Padeda pasitikrinti, į sumas neįeina.',
    'renovacija_imoka': 'Suskaičiuota: kaina po paramos, 20 metų, 3 % palūkanos. Jos fiksuotos tik 5 metus, todėl viršus pakeltas. Seniau renovuotuose namuose įmoka 0,6–1,6 €/m².',
    'kwh_naujas': 'Skaičiuojama iš mėnesio sąnaudų: nuo 5 pilnų šildymo mėnesių iki 6 (su spaliu ir balandžiu). Mėnesių skaičius yra prielaida.',
    'kwh_vidutinis': 'Skaičiuojama iš mėnesio sąnaudų: nuo 5 pilnų šildymo mėnesių iki 6 (su spaliu ir balandžiu). Mėnesių skaičius yra prielaida.',
    'kwh_senas': 'Skaičiuojama iš mėnesio sąnaudų: nuo 5 pilnų šildymo mėnesių iki 6 (su spaliu ir balandžiu). Mėnesių skaičius yra prielaida.',
    'kwh_prastas': 'Skaičiuojama iš mėnesio sąnaudų: nuo 5 pilnų šildymo mėnesių iki 6 (su spaliu ir balandžiu). Mėnesių skaičius yra prielaida. Blogiausias namas Lazdijuose 2025–2026 metų sezoną suvartojo 194 kWh/m².',
    'siluma_vilnius': 'Mažesnis skaičius: praėjusio sezono vidurkis. Didesnis: blogiausia šio sezono prognozė (VERT). Abu su 21 % PVM.',
    'siluma_kaunas': 'Mažesnis skaičius: praėjusio sezono vidurkis. Didesnis: blogiausia šio sezono prognozė (VERT). Abu su 21 % PVM.',
    'siluma_klaipeda': 'Mažesnis skaičius: praėjusio sezono vidurkis. Didesnis: blogiausia šio sezono prognozė (VERT). Abu su 21 % PVM.',
    'siluma_siauliai': 'Mažesnis skaičius: praėjusio sezono vidurkis. Didesnis: blogiausia šio sezono prognozė (VERT). Abu su 21 % PVM.',
    'siluma_panevezys': 'Mažesnis skaičius: praėjusio sezono vidurkis. Didesnis: blogiausia šio sezono prognozė (VERT). Abu su 21 % PVM.',
}
GRUPES = [('pirkimas', ('notaras', 'rc_', 'vertinimas', 'banko', 'draudimas', 'patikra', 'nt_', 'nt_mokestis')),
          ('siluma', ('siluma', 'kwh', 'en_', 'naud', 'sil_', 'kainu_augimas', 'saskait')),
          ('namas', ('renovacija', 'bendrija', 'namo_')),
          ('paskola', ('dsti', 'inasas', 'terminas', 'euribor', 'marza', 'gyvenimas', 'kiti_')),
          ('nuoma', ('nuomos', 'busto_', 'kapitalo', 'pardavimo', 'derybu')), ('remontas', ('',))]
def grupe(i): return next(g for g, p in GRUPES if i.startswith(p))
f = 'data/ikainiai.json'
d = json.load(open(f)); nauji = json.load(sys.stdin)
sar = nauji if isinstance(nauji, list) else nauji['irasai']
for x in sar:
    i = x['id']
    if i in SKIRIASI and i in d['ikainiai']: continue
    y = {k: v for k, v in x.items() if k != 'id'}
    if i in PASTABOS: y['pastaba'] = PASTABOS[i]
    y['prielaida'] = x['tipas'] == 'prielaida'
    if d['ikainiai'].get(i, {}) | y != d['ikainiai'].get(i): print('atnaujinta', i, x['nuo'], x['iki'])
    d['ikainiai'][i] = {'grupe': grupe(i), **y}
json.dump(d, open(f, 'w'), ensure_ascii=False, indent=1)
print(len(d['ikainiai']), 'įkainiai')
