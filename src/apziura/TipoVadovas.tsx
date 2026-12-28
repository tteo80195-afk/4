import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { Bustas, Sienos } from '../tipai';
import { keistiBusta } from '../duomenys/saugykla';
import { Lapas } from '../ui/komponentai';

/** Piešiniai, iš kurių žmogus pats atpažįsta sienas. Skiriamasis požymis pažymėtas geltonai. */
const L = '#171a1c', D = '#b7d3e2', G = '#ffc627';
const r = (x: number, y: number, w: number, h: number, f = 'none', e = {}) => <rect x={x} y={y} width={w} height={h} fill={f} {...e} />;
const l = (d: string, e = {}) => <path d={d} fill="none" {...e} />;
const zeme = <path d="M0 184H360V200H0z" fill="#cfd8cb" stroke="none" />;
const plonai = { 'stroke-width': 1 };
const aukstai = [14, 56, 98, 140];

const PIES: Record<Exclude<Sienos, 'nezinoma'>, ComponentChildren> = {
  // Didelis siūlių tinklelis: kiekvieną aukštą ir kambarį.
  blokinis: <>{zeme}{r(40, 14, 280, 170, '#dfe5e2')}{aukstai.flatMap((y) => [56, 126, 266].map((x) => r(x, y + 9, 36, 24, D)))}{aukstai.map((y) => <>{r(196, y + 7, 42, 26, D)}{r(188, y + 20, 58, 16, '#f3f5f3')}</>)}
    {aukstai.slice(1).map((y) => l(`M40 ${y}H320`, { stroke: G, 'stroke-width': 6 }))}{[110, 180, 250].map((x) => l(`M${x} 14V184`, { stroke: G, 'stroke-width': 6 }))}{aukstai.slice(1).map((y) => l(`M40 ${y}H320`, plonai))}{[110, 180, 250].map((x) => l(`M${x} 14V184`, plonai))}{r(40, 14, 280, 170)}</>,
  // Plytų eilės ir gili palangė.
  murinis: <>{zeme}{r(20, 14, 180, 170, '#d98f73')}{Array.from({ length: 16 }, (_, i) => 24 + i * 10).map((y) => l(`M20 ${y}H200`, { 'stroke-width': .8, opacity: .55 }))}{Array.from({ length: 16 }, (_, i) => i).flatMap((i) => Array.from({ length: 9 }, (_, k) => l(`M${30 + k * 20 + (i % 2) * 10 - 5} ${14 + i * 10}v10`, { 'stroke-width': .8, opacity: .55 })))}{r(44, 40, 48, 50, D)}{r(128, 40, 48, 50, D)}{r(44, 112, 48, 50, D)}{r(128, 112, 48, 50, D)}{r(38, 34, 60, 62, 'none', { stroke: 'none' })}
    <path d="M226 14H346V184H226z" fill="#fbfbf9" />{r(250, 40, 72, 70, D)}<path d="M250 110h72l18 26H232z" fill={G} />{l('M250 40 232 26M322 40l18-14M250 110l-18 26M322 110l18 26')}<path d="M270 110v-14q0-8 8-8t8 8v14z" fill="#8fae7c" /></>,
  // Lygios betono plokštės be siūlių, kolonos ar sienos, įvairūs balkonai.
  monolitinis: <>{zeme}{r(50, 8, 200, 176, '#eceeea')}{[8, 52, 96, 140].map((y, i) => <>{r(64, y + 12, i % 2 ? 60 : 84, 28, D)}{r(i % 2 ? 140 : 164, y + 12, 34, 28, D)}</>)}{[52, 96, 140].map((y) => r(38, y - 4, 262, 8, G))}{[8, 52, 96].map((y, i) => r(250, y + 18, i === 1 ? 36 : 50, 26, D, { opacity: .7 }))}{l('M250 8v176M300 8v176', { 'stroke-width': 3 })}{r(50, 8, 200, 176)}</>,
  // Medinis karkasas: statramsčiai, tarp jų vata, plona siena.
  karkasinis: <>{zeme}<path d="M12 66 100 14l88 52z" fill="#7d8885" />{r(24, 66, 152, 118, '#e9d8b9')}{[42, 60, 78, 96, 114, 132, 150].map((x) => l(`M${x} 66V184`, plonai))}{r(44, 90, 42, 40, D)}{r(116, 96, 34, 88, '#7a4f3e')}
    {r(214, 18, 132, 166, '#f6e39a')}{[30, 52, 74, 96, 118, 140, 162].map((y) => l(`M228 ${y}q14 12 28 0t28 0 28 0 28 0`, { ...plonai, stroke: '#b99a2c' }))}{[214, 257, 300, 337].map((x) => r(x, 18, 9, 166, G))}{r(214, 14, 132, 9, G)}{r(214, 176, 132, 9, G)}<path d="M270 90h64v76h-64z" fill="#fff" />{l('M302 90v76', plonai)}</>,
  // Rąstai, kampuose matosi jų galai.
  medinis: <>{zeme}<path d="M36 76 180 10l144 66z" fill="#7d6a58" />{r(62, 76, 236, 108, '#d9bf98')}{[90, 104, 118, 132, 146, 160, 174].map((y) => l(`M62 ${y}H298`))}{[83, 97, 111, 125, 139, 153, 167, 179].map((y) => <><circle cx="60" cy={y} r="8" fill={G} /><circle cx="300" cy={y} r="8" fill={G} /></>)}{r(100, 100, 44, 40, D)}{r(216, 100, 44, 40, D)}{l('M122 100v40M238 100v40', plonai)}</>,
};

const TIPAI: { id: Exclude<Sienos, 'nezinoma'>; pav: string; pozymis: string; dar: string }[] = [
  { id: 'blokinis', pav: 'Blokinis', pozymis: 'Fasade didelis siūlių tinklelis: ties kiekvienu aukštu ir kambariu.', dar: 'Statyti apie 1960–1993 m., balkonai vienodi. Pabeldus siena kieta ir dusli.' },
  { id: 'murinis', pav: 'Mūrinis', pozymis: 'Matyti plytų eilės, o palangė gili, dažnai apie pusę metro.', dar: 'Didelių siūlių nėra. Naujame name plytos gali būti tik apdaila.' },
  { id: 'monolitinis', pav: 'Monolitinis', pozymis: 'Siūlių nėra, ties aukštais matyti ištisinės betono juostos.', dar: 'Dažniausiai naujesni namai: dideli langai, įvairūs balkonai, viduje kartais kyšo kolonos.' },
  { id: 'karkasinis', pav: 'Karkasinis', pozymis: 'Siena plona, pabeldus skamba tuščiai: viduje mediniai statramsčiai ir vata.', dar: 'Dažniausiai vieno ar dviejų aukštų namai, statyti po 2000 m.' },
  { id: 'medinis', pav: 'Medinis', pozymis: 'Namo kampuose matyti rąstų galai arba lentos.', dar: 'Seni namai dažnai apkalti lentelėmis ar aptinkuoti: pažiūrėkite palėpėje.' },
];

export function TipoVadovas({ b }: { b: Bustas }) {
  const [atv, nust] = useState(false);
  const rinktis = (sienos: Sienos) => { keistiBusta(b.id, { sienos, apziurosTipas: null }); nust(false); };
  // Bute medinio karkaso beveik nebūna, todėl jį rodome tik namui.
  const s = TIPAI.filter((x) => b.tipas === 'namas' || x.id !== 'karkasinis');
  return <>
    <button type="button" class="nuoroda" style="justify-self:start" onClick={() => nust(true)}>Kaip atpažinti pagal piešinį</button>
    {atv && <Lapas pav="Iš ko pastatytas namas?" uzdaryti={() => nust(false)}>
      <p>Palyginkite namą su piešiniais. Geltonai pažymėta tai, kas skiria.</p>
      <div class="tipai">{s.map((x) => (
        <section key={x.id}>
          <svg viewBox="0 0 360 200" role="img" aria-label={`Piešinys: ${x.pav.toLowerCase()} namas. ${x.pozymis}`} stroke={L} stroke-width="2" stroke-linejoin="round" stroke-linecap="round">{PIES[x.id]}</svg>
          <h3>{x.pav}</h3><p><b>{x.pozymis}</b> {x.dar}</p>
          <button type="button" class="myg" aria-pressed={b.sienos === x.id} onClick={() => rinktis(x.id)}>Mano namas toks: {x.pav.toLowerCase()}</button>
        </section>))}
      </div>
      <p class="pastaba">Apšiltintas ar tinkuotas fasadas apgauna: žiūrėkite rūsyje, laiptinėje ir prie balkonų. Tiksliausiai parašyta registro išrašo eilutėje „Sienos“.</p>
      <button type="button" class="myg" onClick={() => rinktis('nezinoma')}>Neatpažįstu, palikti „Nežinau“</button>
    </Lapas>}
  </>;
}
