// Visa programa viename faile: atidaroma dukart spustelėjus, be serverio ir be interneto. Paleidimas: npm run viena [kelias]
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
const b64 = (f, t) => `data:${t};base64,${readFileSync(f).toString('base64')}`, kur = process.argv[2] ?? 'ar-verta-pirkti.html';
const r = await build({ logLevel: 'error', build: { write: false, cssCodeSplit: false, rollupOptions: { output: { codeSplitting: false } } } }), isv = (Array.isArray(r) ? r[0] : r).output;
const js = isv.filter((x) => x.type === 'chunk'), css = isv.find((x) => x.fileName.endsWith('.css'));
if (js.length !== 1 || !css) throw new Error(`Laukėme vieno scenarijaus ir stilių, gavome: ${isv.map((x) => x.fileName)}`);
const stilius = String(css.source).replace(/url\(["']?[./]*(sriftai\/[\w-]+\.woff2)["']?\)/g, (_, f) => `url(${b64(`public/${f}`, 'font/woff2')})`);
// PDF šriftai: iš failo naršyklė kito failo skaityti neleidžia, todėl jie jau viduje.
const sriftai = JSON.stringify(Object.fromEntries(['barlow-400', 'barlow-600'].map((v) => [`./sriftai/${v}.ttf`, b64(`public/sriftai/${v}.ttf`, 'font/ttf')])));
const saugu = (x) => x.replace(/<\/(script|style)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const html = readFileSync('index.html', 'utf8').replace(/<link rel="(?:manifest|apple-touch-icon|preload)"[^>]*>\n?/g, '').replace('./ikona.svg', () => b64('public/ikona.svg', 'image/svg+xml'))
  .replace('</head>', () => `<style>${stilius}</style>\n</head>`).replace(/<script type="module"[^>]*><\/script>/, () => `<script>window.VIENAS_FAILAS=${sriftai}</script>\n<script type="module">${saugu(js[0].code)}</script>`);
if (/(?:src|href)="\.?\//.test(html.replace(/<script[\s\S]*?<\/script>/g, '')) || /url\((?!data:)["']?[./]/.test(stilius)) throw new Error('Faile liko nuoroda į kitą failą.');
writeFileSync(kur, html); console.log(`${kur}: ${Math.round(html.length / 1024)} KB`);
