import { useEffect, useState } from 'preact/hooks';
import type { Bustas, Finansai } from '../tipai';
import { useSaugykla } from '../duomenys/saugykla';
import { euraiTiksliai, intervalas } from '../skaiciai/formatas';
import { sukurtiKoda, tikMiestas } from '../skaiciai/nuoroda';
import type { Suvestine } from '../skaiciai/viskas';
import { atsisiusti, ATSAKOMYBE, kopijuoti, pranesti } from '../ui/komponentai';
import { trumpai } from '../ui/zodynas';
import { laikotarpioEilute, menesioEilute } from './Kaina';

/** Ką matė apžiūroje, vienu sakiniu ir be kreipinio: skaito ne tas, kas žiūrėjo. */
export const apziurosBusena = (s: Suvestine) => (s.riz.butinuPatikrinta ? `Apžiūroje pamatyta ${s.riz.butinuPatikrinta} iš ${s.riz.butinu} būtiniausių vietų.` : s.riz.blogi.length ? 'Būtiniausios vietos dar neapžiūrėtos.' : 'Būstas dar neapžiūrėtas.');
export const daugiauNeiSkelbime = (s: Suvestine) => `Tai ${intervalas({ nuo: s.tk.isKarto.nuo - s.tk.kaina, iki: s.tk.isKarto.iki - s.tk.kaina })} daugiau nei skelbime.`;

const P = 1080, A = 1350, K = 64, V = P - 2 * K;
const TAMSI = '#171a1c', PILKA = '#565d5e', GELTONA = '#ffc627', LINIJA = '#d3d8d5', RAUDONA = '#b02a1c';
const SF = '"Barlow Condensed", "Arial Narrow", sans-serif', TF = 'Barlow, system-ui, sans-serif';

export async function paveikslelis(b: Bustas, f: Finansai, s: Suvestine, suAdresu: boolean): Promise<Blob> {
  // Be šito pirmą kartą piešiant šriftas dar gali būti neatsisiųstas.
  await Promise.all([`600 40px ${SF}`, `400 30px ${TF}`, `600 30px ${TF}`].map((x) => document.fonts.load(x, 'Aąčž €').catch(() => [])));
  const c = document.createElement('canvas'); c.width = P; c.height = A;
  const g = c.getContext('2d')!;
  const rasyti = (t: string, x: number, y: number, sriftas: string, spalva = TAMSI, desine = false) => { g.font = sriftas; g.fillStyle = spalva; g.textAlign = desine ? 'right' : 'left'; g.fillText(t, x, y); };
  const eilutes = (t: string, sriftas: string, plotis: number, daugiausia: number) => {
    g.font = sriftas;
    const e: string[] = []; let d = '';
    for (const z of t.split(/ +/)) { const n = d ? `${d} ${z}` : z; if (d && g.measureText(n).width > plotis) { e.push(d); d = z; } else d = n; }
    if (d) e.push(d);
    const r = e.slice(0, daugiausia);
    return r.map((x, i) => { const kirpti = i === daugiausia - 1 && e.length > daugiausia; let y = x; if (!kirpti && g.measureText(y).width <= plotis) return y; while (y && g.measureText(`${y}…`).width > plotis) y = y.slice(0, -1); return `${y.trimEnd()}…`; });
  };
  const telpa = (t: string, dydis: number, plotis: number) => { let d = dydis; do g.font = `600 ${d}px ${SF}`; while (g.measureText(t).width > plotis && (d -= 2) > 20); return g.font; };

  g.fillStyle = '#fff'; g.fillRect(0, 0, P, A);
  g.fillStyle = TAMSI; g.fillRect(0, 0, P, 124);
  rasyti('Ar verta pirkti?', K, 79, `600 50px ${SF}`, '#fff'); rasyti(new Date().toLocaleDateString('sv'), P - K, 77, `400 30px ${TF}`, '#d3d8d5', true);
  g.fillStyle = GELTONA; g.fillRect(0, 124, P, 34);
  g.fillStyle = TAMSI; for (let x = 0, i = 0; x < P; x += 18, i++) g.fillRect(x, 124, 2, i % 5 ? 12 : 22);

  let y = 240;
  const vieta = suAdresu ? b.vieta : tikMiestas(b.vieta), tipas = b.tipas === 'namas' ? 'Namas' : 'Butas';
  for (const e of eilutes((suAdresu && b.pavadinimas) || [tipas, vieta].filter(Boolean).join(', '), `600 60px ${SF}`, V, 2)) { rasyti(e, K, y, `600 60px ${SF}`); y += 62; }
  const apie = [suAdresu && b.pavadinimas ? b.vieta : '', trumpai(b)].filter(Boolean).join(' · ');
  y -= 14; for (const e of eilutes(apie, `400 30px ${TF}`, V, 1)) { rasyti(e, K, y, `400 30px ${TF}`, PILKA); y += 40; }

  // Kas lieka laisva, paskirstome tarp dalių, kad paveikslėlis neliktų tuščia apačia.
  const visi = s.riz.blogi, rad = visi.slice(0, 3), be = new Set(s.ap.beKainos.map((p) => p.id));
  const apacia = (rad.length ? 56 + rad.length * 50 + (visi.length > 3 ? 40 : 0) : 0) + 44, tarpas = Math.min(76, Math.max(0, (A - 120 - y - 506 - apacia) / 4));

  y += 40 + tarpas; rasyti('Tikroji pirkimo kaina', K, y, `600 36px ${TF}`);
  const ruozas = intervalas(s.tk.isKarto); y += 122; rasyti(ruozas, K - 3, y, telpa(ruozas, 140, V));
  y += 52; rasyti(daugiauNeiSkelbime(s), K, y, `400 30px ${TF}`, PILKA);

  // Ruletė: ta pati skalė kaip programoje.
  const { kaina, isKarto: r } = s.tk, min = Math.min(kaina, r.nuo) * 0.94, maks = Math.max(kaina, r.iki) * 1.03, X = (v: number) => K + ((v - min) / (maks - min)) * V;
  y += 40 + tarpas; const kx = X(kaina), kt = `Skelbimo kaina ${euraiTiksliai(kaina)}`; g.font = `600 30px ${TF}`;
  if (kx + 14 + g.measureText(kt).width < P - K) rasyti(kt, kx + 14, y + 16, `600 30px ${TF}`); else rasyti(kt, Math.max(kx - 14, K + g.measureText(kt).width), y + 16, `600 30px ${TF}`, TAMSI, true);
  g.fillStyle = '#e4e8e5'; g.fillRect(K, y + 34, V, 44);
  const pl = Math.max(8, X(r.iki) - X(r.nuo)); g.fillStyle = GELTONA; g.fillRect(X(r.nuo), y + 34, pl, 44);
  g.fillStyle = TAMSI; for (let x = X(r.nuo) + 20; x < X(r.nuo) + pl - 6; x += 20) g.fillRect(x, y + 34, 2, 18);
  g.fillRect(X(r.nuo), y + 34, 4, 44); g.fillRect(X(r.nuo) + pl - 4, y + 34, 4, 44); g.fillRect(kx - 2, y - 10, 4, 98);

  y += 128 + tarpas; const m = menesioEilute(s), pora: [string, string][] = [['Per 10 metų', intervalas(laikotarpioEilute(s, 10))], [`Per mėnesį${f.suPaskola ? ' su paskola' : ' be paskolos'}`, intervalas(m)]];
  pora.forEach(([p, v], i) => { const x = K + i * (V / 2 + 16), w = V / 2 - 16; g.fillStyle = LINIJA; g.fillRect(x, y - 36, w, 2); rasyti(p, x, y + 8, `400 30px ${TF}`, PILKA); rasyti(v, x, y + 64, telpa(v, 54, w)); });

  y += 124 + tarpas;
  if (rad.length) {
    rasyti('Rasta apžiūroje', K, y, `600 40px ${SF}`); y += 56;
    for (const p of rad) { g.fillStyle = p.svoris === 3 ? RAUDONA : GELTONA; g.fillRect(K, y - 30, 8, 38); rasyti(eilutes(`${p.radinys}${be.has(p.id) ? ' (kaina neįskaičiuota)' : ''}`, `400 32px ${TF}`, V - 28, 1)[0], K + 28, y, `400 32px ${TF}`); y += 50; }
    if (visi.length > 3) { rasyti(`ir dar ${visi.length - 3}`, K + 28, y - 4, `400 28px ${TF}`, PILKA); y += 40; }
  }
  rasyti(apziurosBusena(s), K, y, `400 28px ${TF}`, PILKA);
  g.fillStyle = LINIJA; g.fillRect(K, A - 92, V, 2); rasyti(ATSAKOMYBE, K, A - 44, `400 28px ${TF}`, PILKA);
  return new Promise((gerai, blogai) => c.toBlob((x) => (x ? gerai(x) : blogai(new Error('PNG'))), 'image/png'));
}

/** Nusiųsti rezultatą šeimai. Viskas telpa pačioje nuorodoje arba paveikslėlyje, į jokį serverį nesiunčiame. */
export function Dalintis({ b, f, s }: { b: Bustas; f: Finansai; s: Suvestine }) {
  const { savi } = useSaugykla(), [adr, nustAdr] = useState(false), [dirba, nustD] = useState(false), [paruostas, nustPar] = useState<File | null>(null);
  useEffect(() => nustPar(null), [b, f, savi, adr]);
  if (b.uzsakymas) return null;
  const tinklas = /^https?:$/.test(location.protocol);
  const nuoroda = async () => {
    const url = `${location.origin}${location.pathname}#/r/${sukurtiKoda(b, f, adr)}`;
    if (!navigator.share) return kopijuoti(url);
    try { await navigator.share({ title: 'Būsto skaičiavimas', text: `Tikroji pirkimo kaina ${intervalas(s.tk.isKarto)}`, url }); } catch (e) { if ((e as Error).name !== 'AbortError') await kopijuoti(url); }
  };
  const issaugoti = (x: File) => { atsisiusti(x, x.name); pranesti('Paveikslėlis atsisiųstas.'); };
  // Safari leidžia dalintis tik iš karto po paspaudimo: jei piešti užtruko, prašome paspausti dar kartą.
  const siusti = async (x: File) => { try { await navigator.share({ files: [x] }); nustPar(null); } catch (e) { if ((e as Error).name === 'NotAllowedError' && !paruostas) nustPar(x); else if ((e as Error).name !== 'AbortError') { issaugoti(x); nustPar(null); } } };
  const paveikslas = async () => {
    if (paruostas) return siusti(paruostas);
    nustD(true);
    try {
      const x = new File([await paveikslelis(b, f, s, adr)], 'busto-skaiciavimas.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [x] })) await siusti(x); else issaugoti(x);
    } catch { pranesti('Paveikslėlio padaryti nepavyko. Bandykite dar kartą.'); }
    nustD(false);
  };
  return (
    <section class="blokas tarpai"><h2>Nusiųsti šeimai</h2>
      <p class="maza pilka">Gavėjas matys būsto skaičius ir rastus trūkumus{tinklas ? ', o nuorodoje bus ir pradinis įnašas bei paskolos sąlygos' : ''}. Pajamų, pastabų ir nuotraukų nesiunčiame.</p>
      <label class="varnele"><input type="checkbox" checked={adr} onChange={(e) => nustAdr(e.currentTarget.checked)} /><span>Įdėti adresą ir pavadinimą</span></label>
      <div class="eile">
        {tinklas && <button class="myg pagr" onClick={nuoroda}>Siųsti nuorodą</button>}
        <button class={`myg ${tinklas ? '' : 'pagr'}`} disabled={dirba} onClick={paveikslas}>{dirba ? 'Ruošiama…' : paruostas ? 'Paruoštas: siųsti' : 'Siųsti paveikslėlį'}</button>
      </div>
      {!tinklas && <p class="maza">Iš failo atidaryta programa nuorodos neturi, todėl siųskite paveikslėlį.</p>}
      {tinklas && Object.keys(savi).length > 0 && <p class="maza pilka">Jūsų pakeisti įkainiai nuorodoje nekeliauja, todėl gavėjo skaičiai gali šiek tiek skirtis.</p>}
    </section>
  );
}
