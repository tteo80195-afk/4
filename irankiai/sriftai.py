"""Iš @fontsource (OFL licencija) sulieja latin + latin-ext į vieną mažą failą: woff2 ekranui, ttf PDF ataskaitai."""
import subprocess, sys, tempfile, os
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
from fontTools import subset
B = 'node_modules/@fontsource'
Z = ''.join(chr(c) for c in range(32, 127)) + 'ĄČĘĖĮŠŲŪŽąčęėįšųūž„“”–—…€²³°×÷±≈≤≥·•−§№’ äöüõåÄÖÜÕÅ'
SALT = [('barlow', 400), ('barlow', 600), ('barlow-condensed', 600)]
for seima, svoris in SALT:
    t = tempfile.mkdtemp(); f = []
    for d in ('latin', 'latin-ext'):
        x = TTFont(f'{B}/{seima}/files/{seima}-{d}-{svoris}-normal.woff2'); x.flavor = None
        for l in ('GSUB', 'GPOS', 'GDEF'):
            if l in x and d == 'latin-ext': del x[l]
        p = f'{t}/{d}.ttf'; x.save(p); f.append(p)
    m = Merger().merge(f)
    o = subset.Options(); o.layout_features = ['kern', 'tnum', 'lnum']; o.name_IDs = [1, 2, 3, 4, 6, 13, 14]
    s = subset.Subsetter(o); s.populate(text=Z); s.subset(m)
    truksta = [c for c in Z if ord(c) not in m.getBestCmap()]
    n = f'public/sriftai/{seima}-{svoris}'
    os.makedirs('public/sriftai', exist_ok=True)
    m.flavor = None
    if seima == 'barlow': m.save(n + '.ttf')
    m.flavor = 'woff2'; m.save(n + '.woff2')
    print(n, 'trūksta:', truksta)
