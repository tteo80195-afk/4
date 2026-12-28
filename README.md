# Ar verta pirkti?

Būsto pirkėjo patikra Lietuvoje: tikroji kaina per 10 ir 20 metų, paskola, apžiūros vedlys telefone, klausimai pardavėjui, kiek siūlyti, palyginimas, nuoma prieš pirkimą ir PDF ataskaita. Veikia be interneto, duomenys lieka įrenginyje.

**Tai ne turto vertinimas ir ne finansinė konsultacija.**

## Paleidimas

```bash
npm ci
npm run dev
```

Patikros:

```bash
npx tsc --noEmit && npx vitest run
npx vite build && node irankiai/patikra.mjs
sh irankiai/visos.sh patikros-tmp
node irankiai/nuotraukos.mjs nuotraukos-tmp
```

`npm run build` sukuria aplanką `dist`: tai paprasti failai, tinka bet kuriam HTTPS serveriui. PDF testams reikia `pdftotext`, naršyklės patikroms Playwright. `visos.sh` tikrina ir Firefox bei WebKit, jei `PW_KITOS` rodo į jų aplanką.

## Kas kur

- `data/ikainiai.json`: visi įkainiai nuo–iki, su šaltiniu, data ir žyma „prielaida“
- `src/skaiciai`: skaičiavimai be ekrano, `testai`: jų testai
- `src/apziura`: apžiūros punktai, piešiniai, rizika, klausimai
- `src/ataskaita`: vienas turinys ekranui ir PDF
- `EIGA.md` kas padaryta ir kas ne, `SPRENDIMAI.md` kodėl taip, `PLANAS.md` planas
