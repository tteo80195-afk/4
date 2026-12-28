import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Bustas, Finansai, Ikainiai } from '../tipai';
import type { Suvestine } from '../skaiciai/viskas';
import { ataskaita, type Ataskaita as Dok, type Blokas, type Kam } from '../ataskaita/modelis';
import { nuotrauka, useNuotrauka } from '../duomenys/nuotraukos';
import { atsisiusti, Atsakomybe, Perjungiklis, pranesti } from '../ui/komponentai';

/** Vieno failo versijoje šriftai jau įdėti: kito failo iš file:// naršyklė neskaito. */
const sriftas = (u: string) => (globalThis as { VIENAS_FAILAS?: Record<string, string> }).VIENAS_FAILAS?.[u].split(',')[1];
const SRIFTAI = ['./sriftai/barlow-400.ttf', './sriftai/barlow-600.ttf'];

const Foto = ({ id }: { id: string }) => { const u = useNuotrauka(id); return u ? <img src={u} alt="Radinio nuotrauka" /> : null; };
export function Lapai({ a }: { a: Dok }) {
  return <article class="blokas popierius tarpai" aria-label="Ataskaitos peržiūra"><div><p class="dyd">{a.antraste}</p><p class="pilka maza">{a.po} · {a.data}</p></div>{a.blokai.map((x, i) => <B key={i} b={x} />)}</article>;
}
function B({ b }: { b: Blokas }) {
  switch (b.t) {
    case 'skyrius': return <h2>{b.tekstas}</h2>;
    case 'didelis': return <div><p class="pilka">{b.pav}</p><p class="dyd sk">{b.tekstas}</p></div>;
    case 'pastraipa': return <p style="white-space:pre-line">{b.tekstas}</p>;
    case 'maza': return <p class="maza pilka">{b.tekstas}</p>;
    case 'svarbu': return <p class="pastaba blogai">{b.tekstas}</p>;
    case 'sarasas': return <ul class={b.langeliai ? 'langeliai' : 'taskai'}>{b.is.map((x) => <li>{x}</li>)}</ul>;
    case 'poros': return <dl class="poros">{b.is.map(([k, v]) => <div><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
    case 'lentele': return <table class="saskaita"><thead><tr>{b.antraste.map((x, i) => (x ? <th class={i ? 'r' : ''}>{x}</th> : <td />))}</tr></thead><tbody>{b.eil.map((e) => <tr>{e.map((x, i) => <td class={i ? 'r sk' : ''}>{x || '\u00a0'}</td>)}</tr>)}{b.suma && <tr class="suma">{b.suma.map((x, i) => <td class={i ? 'r sk' : ''}>{x}</td>)}</tr>}</tbody></table>;
    case 'radinys': return <div class="radinys"><div class="eile" style="justify-content:space-between;flex-wrap:nowrap"><h3>{b.pav}</h3><span class={b.rimta ? 'zyma blogai' : 'maza pilka'}>{b.zyma}</span></div>{b.tekstas && <p style="white-space:pre-line">{b.tekstas}</p>}{b.samata && <p><b>Sąmata: {b.samata}</b></p>}{b.nuotraukos.length > 0 && <div class="nuotraukos" style="margin-top:8px">{b.nuotraukos.map((n) => <Foto key={n} id={n} />)}</div>}</div>;
    case 'saltinis': return <p class="maza"><b>{b.pav}</b><br /><span class="pilka">{b.tekstas}</span>{b.nuorodos.map((u) => <><br /><a href={u} target="_blank" rel="noopener noreferrer" style="overflow-wrap:anywhere">{u}</a></>)}</p>;
  }
}

/** Atsisiuntimas ir siuntimas: vienas kelias šeimos, meistro ir kliento ataskaitoms. */
export function PdfMygtukai({ a, failoVardas }: { a: Dok; failoVardas: string }) {
  const [dirba, nustD] = useState(false), [paruostas, nustPar] = useState<File | null>(null);
  const dabar = useRef(a); dabar.current = a;
  // Safari leidžia dalintis tik iš karto po paspaudimo: jei PDF ruošėsi per ilgai, prašome paspausti dar kartą.
  const siusti = async (failas: File) => { try { await navigator.share({ files: [failas] }); nustPar(null); } catch (e) { if ((e as Error).name === 'NotAllowedError') nustPar(failas); else if ((e as Error).name !== 'AbortError') { atsisiusti(failas, failas.name); pranesti('PDF atsisiųstas.'); } } };
  useEffect(() => nustPar(null), [a]);
  const daryti = async (dalintis: boolean) => {
    nustD(true);
    try {
      const { pdf, iBase64 } = await import('../ataskaita/pdf');
      const sriftai = await Promise.all(SRIFTAI.map(async (u) => sriftas(u) ?? iBase64(await (await fetch(u)).arrayBuffer()))) as [string, string];
      const blob = (await pdf(a, { sriftai, nuotrauka })).output('blob');
      // Kol ruošėme, žmogus galėjo pakeisti išvadą: seno failo neišduodame.
      if (dabar.current !== a) { pranesti('Ataskaita ką tik pasikeitė. Paspauskite dar kartą.'); nustD(false); return; }
      const failas = new File([blob], failoVardas, { type: 'application/pdf' });
      if (dalintis && navigator.canShare?.({ files: [failas] })) await siusti(failas);
      else { atsisiusti(blob, failoVardas); pranesti('PDF atsisiųstas.'); }
    } catch { pranesti('PDF padaryti nepavyko. Bandykite dar kartą.'); }
    nustD(false);
  };
  return <div class="eile"><button class="myg pagr" disabled={dirba} onClick={() => daryti(false)}>{dirba ? 'Ruošiama…' : 'Atsisiųsti PDF'}</button>{'canShare' in navigator && <button class="myg" disabled={dirba} onClick={() => (paruostas ? siusti(paruostas) : daryti(true))}>{paruostas ? 'PDF paruoštas: siųsti' : 'Siųsti PDF'}</button>}</div>;
}

export function Ataskaita({ b, f, s, ik }: { b: Bustas; f: Finansai; s: Suvestine; ik: Ikainiai }) {
  const [kam, nustKam] = useState<Kam>('seimai'), [paj, nustPaj] = useState(false);
  const a = useMemo(() => ataskaita(b, f, s, ik, kam, paj), [b, f, ik, kam, paj]);
  return (
    <div class="krastas-tarpai" style="max-width:820px">
      <div class="tarpai"><h1>PDF ataskaita</h1>
        <Perjungiklis pav="Kam skirta" v={kam} keisti={nustKam} is={[['seimai', 'Šeimai'], ['meistrui', 'Meistrui']]} />
        <p class="pilka">{kam === 'seimai' ? 'Visi skaičiai, apžiūra, klausimai ir šaltiniai.' : 'Tik radiniai su nuotraukomis ir vieta sąmatai. Kainos ir jūsų pinigų čia nėra.'}</p>
        {kam === 'seimai' && f.pajamos !== null && <label class="varnele"><input type="checkbox" checked={paj} onChange={(e) => nustPaj(e.currentTarget.checked)} /><span>Įdėti mano pajamas ir banko testą</span></label>}
        <PdfMygtukai a={a} failoVardas={kam === 'meistrui' ? 'uzduotis-meistrui.pdf' : 'busto-patikra.pdf'} />
      </div>
      <Lapai a={a} />
      <Atsakomybe />
    </div>
  );
}
