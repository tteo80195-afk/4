import { useMemo, useState } from 'preact/hooks';
import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { eurai, euraiTiksliai, intervalas, linksnis, skaicius, tikslus } from '../skaiciai/formatas';
import type { Suvestine } from '../skaiciai/viskas';
import { luzioEilute, luzioNuoma, luzioSakinys, nuomosEilute, nuomosKaina, nuomosPalyginimas, skirtumoEilute, type NuomosPalyginimas } from '../skaiciai/nuoma';
import { keistiBusta, keistiFinansus } from '../duomenys/saugykla';
import { Prielaidos } from './Prielaidos';
import { Atsakomybe, Skaicius, SkLaukas } from '../ui/komponentai';

export const MAKS = 25;
const m = (n: number) => `${n} ${linksnis(n, 'metus', 'metus', 'metų')}`;
export function nuomosIsvada(p: NuomosPalyginimas, n: number): string {
  const e = skirtumoEilute(p, n);
  if (e.nuo > 0) return `Jei gyvensite ${m(n)}, pirkti apsimoka net ir nepalankiu atveju.`;
  if (e.iki < 0) return `Jei gyvensite tik ${m(n)}, pigiau nuomotis, net jei pirkimui viskas klostytųsi palankiai.`;
  return `Po ${n} metų neaišku: priklauso nuo to, kaip keisis nuoma, būsto kainos ir palūkanos.`;
}

/** Vienas dydis (skirtumas eurais) laike: ruožas nuo nepalankaus iki palankaus atvejo ir vidurys. */
function Grafikas({ p, n, rinktis }: { p: NuomosPalyginimas; n: number; rinktis: (n: number) => void }) {
  const W = 340, H = 220, L = 46, R = 8, T = 12, B = 26;
  const e = useMemo(() => Array.from({ length: MAKS }, (_, i) => { const d = (k: 'palankus' | 'vidutinis' | 'blogas') => p[k].eile[i].pirkti - p[k].eile[i].nuomotis; return { b: d('blogas'), v: d('vidutinis'), p: d('palankus') }; }), [p]);
  const min = Math.min(0, ...e.map((x) => Math.min(x.b, x.p))), maks = Math.max(0, ...e.map((x) => Math.max(x.b, x.p)));
  const zs = [10, 20, 25, 50, 100, 200, 250, 500, 1000].map((x) => x * 1000).find((z) => (maks - min) / z <= 5) ?? 2e6;
  const y0 = Math.floor(min / zs) * zs, y1 = Math.ceil(maks / zs) * zs;
  const x = (i: number) => L + ((i - 1) / (MAKS - 1)) * (W - L - R), y = (v: number) => T + ((y1 - v) / (y1 - y0)) * (H - T - B);
  const kelias = (f: (q: typeof e[0]) => number) => e.map((q, i) => `${x(i + 1).toFixed(1)} ${y(f(q)).toFixed(1)}`).join('L');
  const atg = [...e].reverse().map((q, i) => `${x(MAKS - i).toFixed(1)} ${y(q.b).toFixed(1)}`).join('L');
  const is = (ev: PointerEvent) => { const r = (ev.currentTarget as SVGElement).getBoundingClientRect(); rinktis(Math.min(MAKS, Math.max(1, Math.round((((ev.clientX - r.left) / r.width) * W - L) / (W - L - R) * (MAKS - 1)) + 1))); };
  const zym = []; for (let v = y0; v <= y1 + 1; v += zs) zym.push(v);
  return (
    <svg class="grafikas" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Kiek turtingesni būtumėte pirkę, palyginti su nuoma, pagal metus. Skaičiai lentelėje žemiau." onPointerDown={is} onPointerMove={(ev) => (ev.pointerType === 'mouse' || ev.buttons) && is(ev)}>
      {zym.map((v) => <><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v === 0 ? '#171a1c' : '#d9dedb'} stroke-width={v === 0 ? 1.5 : 1} /><text x={L - 6} y={y(v) + 4} text-anchor="end">{v === 0 ? '0' : `${skaicius(v / 1000)}`}</text></>)}
      <path d={`M${kelias((q) => q.p)}L${atg}Z`} fill="#ffc627" opacity=".55" />
      <path d={`M${kelias((q) => q.v)}`} fill="none" stroke="#171a1c" stroke-width="2" stroke-linejoin="round" />
      {[1, 5, 10, 15, 20, 25].map((i) => <text x={x(i)} y={H - 8} text-anchor="middle">{i}</text>)}
      <line x1={x(n)} x2={x(n)} y1={T} y2={H - B} stroke="#171a1c" stroke-width="1" /><circle cx={x(n)} cy={y(e[n - 1].v)} r="5" fill="#171a1c" stroke="#fff" stroke-width="2" />
    </svg>
  );
}

const SPEJIMAI = [['bustoAug', 'Būstas brangs per metus', -2, 8], ['nuomosAug', 'Nuoma brangs per metus', 0, 8], ['graza', 'Santaupos kitur uždirbtų per metus', 0, 10]] as const;
/** Ar šių dienų nuoma jau virš lūžio. */
function palygintiSuNuoma(n: { nuo: number; iki: number }, l: { nuo: number; iki: number }): string {
  if (n.nuo > l.iki) return 'Nuoma didesnė, todėl su šiomis prielaidomis pirkti pigiau.';
  if (n.iki < l.nuo) return 'Nuoma mažesnė, todėl su šiomis prielaidomis nuomotis pigiau.';
  return 'Tai patenka į tą patį ruožą, todėl aiškaus atsakymo nėra.';
}

export function Nuoma({ b, f, s, ik }: { b: Bustas; f: Finansai; s: Suvestine; ik: Ikainiai }) {
  const p = useMemo(() => nuomosPalyginimas(b, f, ik, s.tk, MAKS), [b, f, ik]);
  const [n, nust] = useState(Math.min(MAKS, Math.max(1, f.metai)));
  const rinktis = (x: number) => { nust(x); if (x !== f.metai) keistiFinansus({ metai: x }); };
  const l = luzioEilute(p, n), lv = luzioNuoma(p, n).vidurys, v = p.prielaidos.vidutinis, sava = Object.keys(f.spejimai).length > 0;
  const e = skirtumoEilute(p, n), g = p.palankus.luzis, vl = p.vidutinis.luzis, bl = p.blogas.luzis;
  return (
    <div class="stulpeliai du">
      <div class="krastas">
        <section class="blokas tarpai">
          <h1>Pirkti ar nuomotis?</h1>
          <p class="luzis">{luzioSakinys(p, n)}</p>
          <p>Panašus būstas dabar nuomojamas už <b><Skaicius e={nuomosEilute(b, ik)}>{intervalas(nuomosKaina(b, ik))} per mėnesį</Skaicius></b>. {palygintiSuNuoma(nuomosKaina(b, ik), l)}</p>
          <div class="laukas"><label for="metai">Gyvensiu čia <b class="sk">{n}</b> {linksnis(n, 'metus', 'metus', 'metų')}</label><input id="metai" type="range" min={1} max={MAKS} value={n} onInput={(ev) => rinktis(+ev.currentTarget.value)} class="slankiklis" /></div>
          <p class="maza pilka">Riba per vidurį: <Skaicius e={l}>{euraiTiksliai(lv)} per mėnesį</Skaicius>. Ruožą lemia remontas, pirkimo išlaidos ir mokesčiai.</p>
        </section>
        <section class="blokas tarpai"><h2>Trys spėjimai, kurie lemia daugiausia</h2><p class="maza pilka">Ateities nežino niekas. Pastumkite ir žiūrėkite, kaip keičiasi atsakymas viršuje.</p>
          {SPEJIMAI.map(([k, pav, min, maks]) => <div class="laukas" key={k}><label for={`sp-${k}`}>{pav} <b class="sk">{tikslus(v[k])} %</b></label><input id={`sp-${k}`} type="range" min={min} max={maks} step={0.25} value={v[k]} onInput={(ev) => keistiFinansus({ spejimai: { ...f.spejimai, [k]: +ev.currentTarget.value } })} class="slankiklis" /></div>)}
          {sava && <button class="nuoroda" onClick={() => keistiFinansus({ spejimai: {} })}>Grąžinti mūsų prielaidas</button>}
        </section>
        <section class="blokas tarpai"><h2>Kiek turto liktų</h2><p>{nuomosIsvada(p, n)}</p>
          <p>Pirkę po {n} metų turėtumėte tiek daugiau arba mažiau (su minusu) turto nei nuomodamiesi: <b><Skaicius e={e} /></b></p></section>
        <section class="blokas"><h2>Kaip tai keičiasi laikui bėgant</h2>
          <p class="maza pilka">Tūkst. €. Virš nulio pigiau pirkti, žemiau nuomotis. Geltona: nuo nepalankaus iki palankaus atvejo, juoda linija: vidurys.</p>
          <Grafikas p={p} n={n} rinktis={rinktis} /><p class="maza pilka" style="text-align:center">metai</p>
          <table class="saskaita" style="margin-top:10px"><thead><tr><th>Po</th><th class="r">nepalankiai</th><th class="r">palankiai</th></tr></thead><tbody>{[5, 10, 15, 20, 25].map((k) => { const q = skirtumoEilute(p, k); return <tr><th scope="row">{k} metų</th><td class="r sk">{eurai(q.nuo)}</td><td class="r sk">{eurai(q.iki)}</td></tr>; })}</tbody></table>
        </section>
      </div>
      <div class="krastas">
        <section class="blokas tarpai"><h2>Nuoma</h2>
          <SkLaukas pav="Tikroji nuoma, jei žinote" vnt="€/mėn." v={b.nuoma} keisti={(nuoma) => keistiBusta(b.id, { nuoma })} pagalba="Kiek mokėtumėte už panašų būstą arba kiek gautumėte jį išnuomoję." />
        </section>
        <section class="blokas tarpai"><h2>Nuo kada pirkti apsimoka</h2>
          <p>{g === null ? `Net palankiu atveju per ${m(MAKS)} pirkimas nuomos nepralenkia.` : `${vl === null ? `Su vidurinėmis prielaidomis per ${m(MAKS)} nepralenkia.` : `Su vidurinėmis prielaidomis nuo ${vl} metų.`} ${bl === null ? 'Nepalankiu atveju gali ir niekada neapsimokėti.' : bl === vl ? '' : `Nepalankiu atveju tik nuo ${bl} metų.`}`}</p>
          <p class="pilka">Pirkimo pradžiai reikia {intervalas({ nuo: p.prielaidos.palankus.pradzia, iki: p.prielaidos.blogas.pradzia })}: įnašas, išlaidos, remontas{b.tipas === 'namas' ? ', sklypo darbai' : b.bendrijosSkola ? ', bendrijos skola' : ''}. Nuomininkas šiuos pinigus investuotų.</p>
          <a class="nuoroda" href="#/ikainiai/busto_augimas">Įkainiai ir šaltiniai</a>
        </section>
        <Prielaidos b={b} f={f} ik={ik} kas="nuoma" />
      </div>
      <Atsakomybe papildomai="Ateities kainų ir palūkanų nežino niekas, todėl rodome ruožą." />
    </div>
  );
}
