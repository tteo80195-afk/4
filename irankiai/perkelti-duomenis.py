"""Perkelia projekto vadovo patikrintus įkainius (šakos „uzduotys“ DUOMENYS/ikainiai.json) į data/ikainiai.json.
Paleidimas: git show origin/uzduotys:DUOMENYS/ikainiai.json | python3 irankiai/perkelti-duomenis.py
Mūsų papildomi įkainiai lieka; sutampantys id perrašomi, išskyrus SKIRIASI (priežastys SPRENDIMAI.md)."""
import json, sys
SKIRIASI = {'euribor6', 'renovacija_imoka'}
GRUPES = [('pirkimas', ('notaras', 'rc_', 'vertinimas', 'banko', 'draudimas', 'patikra', 'nt_')),
          ('siluma', ('siluma', 'kwh', 'en_', 'naud', 'sil_', 'kainu_augimas', 'saskaitos')),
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
    y['prielaida'] = x['tipas'] == 'prielaida'
    if d['ikainiai'].get(i, {}) | y != d['ikainiai'].get(i): print('atnaujinta', i, x['nuo'], x['iki'])
    d['ikainiai'][i] = {'grupe': grupe(i), **y}
json.dump(d, open(f, 'w'), ensure_ascii=False, indent=1)
print(len(d['ikainiai']), 'įkainiai')
