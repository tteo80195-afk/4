# Ar verta pirkti?

Būsto pirkėjo patikra Lietuvoje: tikroji kaina per 10 ir 20 metų, paskola, apžiūros vedlys telefone, klausimai pardavėjui, kiek siūlyti, derybų repeticija, palyginimas, rinkimasis dviese, nuoma prieš pirkimą, pirmos 90 dienų po pirkimo ir PDF ataskaita. Meistrui: apžiūra klientui su jo vardu ir nuotraukomis. Veikia be interneto, duomenys lieka įrenginyje.

**Tai ne turto vertinimas ir ne finansinė konsultacija.**

## Atsidaryti be įrengimo

Atsisiųskite [`ar-verta-pirkti.html`](ar-verta-pirkti.html) (GitHub puslapyje mygtukas „Download raw file“) ir spustelėkite jį du kartus. Atsidarys naršyklėje, serverio ir interneto nereikia.

**Telefone:**

1. Atidarykite šio failo puslapį „GitHub“ ir atsisiųskite jį („Download raw file“).
2. Android: programoje „Failai“ (Files) atidarykite aplanką „Atsisiuntimai“, palieskite failą ir pasirinkite „Chrome“.
3. iPhone: programa „Failai“ dažnai rodo tik peržiūrą, kurioje mygtukai gali neveikti. Tada failą atidarykite kompiuteryje arba įkelkite į savo svetainę su HTTPS.

Tikrame telefone šių žingsnių dar niekas neišbandė: tikrinta telefono dydžio naršyklėje kompiuteryje. Jei uždarius duomenys dingsta, naudokite „Atsarginė kopija“.

- Veikia viskas: skaičiavimai, apžiūra, derybos, PDF, atsarginė kopija.
- Nuorodos šeimai iš failo nusiųsti negalima, nes gavėjas šio failo neturi: siunčiamas paveikslėlis. Nuoroda veikia, kai programa atidaryta iš HTTPS adreso.
- Nėra diegimo į telefoną kaip programėlės: tam reikia tikro adreso su HTTPS.
- Duomenys lieka toje pačioje naršyklėje. Prieš perkeldami failą kitur atsisiųskite atsarginę kopiją.
- Jei naršyklė saugoti neleidžia (pvz., privatus langas), programa viršuje parašo, kad duomenys dings.

Failą iš naujo sukuria `npm run viena`.

Inspektoriui parodyti: [`pavyzdziai/meistro-ataskaita.pdf`](pavyzdziai/meistro-ataskaita.pdf), išgalvoto buto ataskaita su piešiniais vietoj nuotraukų. Ją iš pačios programos sukuria `node irankiai/meistro-pavyzdys.mjs`.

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
npm run viena && node irankiai/viena-patikra.mjs
node irankiai/vienas-namas.mjs namas-tmp
node irankiai/stovint.mjs stovint-tmp
```

Visi 5 000 atsitiktinių būstų (kelios minutės; įprastai tikrinama 60):

```bash
BUSTU=5000 npx vitest run testai/grandine.test.ts
```

`npm run build` sukuria aplanką `dist`: tai paprasti failai, tinka bet kuriam HTTPS serveriui. PDF testams reikia `pdftotext`, naršyklės patikroms Playwright. `visos.sh` tikrina ir Firefox bei WebKit, jei `PW_KITOS` rodo į jų aplanką.

## Kas kur

- `data/ikainiai.json`: visi įkainiai nuo–iki, su šaltiniu, data ir žyma „prielaida“
- `src/skaiciai`: skaičiavimai be ekrano, `testai`: jų testai
- `src/apziura`: apžiūros punktai, piešiniai, rizika, klausimai
- `src/ataskaita`: vienas turinys ekranui ir PDF
- `EIGA.md` kas padaryta ir kas ne, `SPRENDIMAI.md` kodėl taip, `PLANAS.md` planas
- `VAIDMENYS.md` kur užstrigo penki žmonės, `AUDITAS.md` įkainių patikra, `VERSLAS.md` kas mokėtų
