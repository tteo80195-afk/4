import { useState } from 'preact/hooks';
import type { Eilute } from '../tipai';
import { euraiTiksliai, intervalas, linksnis } from '../skaiciai/formatas';
import { truksta } from '../skaiciai/kaina';
import { neaiskumai, palyginti } from '../skaiciai/palyginimas';
import { suvestine, type Suvestine } from '../skaiciai/viskas';
import { useSaugykla } from '../duomenys/saugykla';
import { Atsakomybe, Perjungiklis, Skaicius } from '../ui/komponentai';
import { trumpai, vardas } from '../ui/zodynas';
import { isKartoEilute, laikotarpioEilute } from './Kaina';

type L = 0 | 10 | 20;
const eil = (s: Suvestine, l: L): Eilute => (l === 0 ? isKartoEilute(s) : laikotarpioEilute(s, l));
export const menesioEilute = (s: Suvestine): Eilute => ({
  id: 'menuo', pav: 'Mėnesio išlaidos', vnt: '€/mėn.', nuo: s.imoka.nuo + s.busto.nuo, iki: s.imoka.iki + s.busto.iki, formule: 'paskolos įmoka + būsto mokesčiai',
  zingsniai: [{ pav: s.imoka.pav, reiksme: intervalas(s.imoka) }, { pav: s.busto.pav, reiksme: intervalas(s.busto) }], ikainiai: [...s.imoka.ikainiai, ...s.busto.ikainiai],
});

export function Palyginti() {
  const { bustai, finansai, ik } = useSaugykla(), tinka = bustai.filter((b) => !truksta(b).length);
  const [l, nustL] = useState<L>(10), [pas, nustP] = useState<string[]>(() => tinka.slice(0, 5).map((b) => b.id));
  const x = tinka.filter((b) => pas.includes(b.id)).map((b) => { const s = suvestine(b, finansai, ik); return { b, s, n: neaiskumai(b, s), e: [0, 10, 20].map((k) => eil(s, k as L)) }; });
  if (tinka.length < 2) return <div class="tarpai"><h1>Palyginimas</h1><p>Palyginimui reikia bent dviejų būstų su kaina, plotu ir tipu. Dabar {tinka.length === 1 ? 'yra vienas' : 'jų nėra'}.</p><div class="eile"><a class="myg pagr" href="#/naujas">Pridėti būstą</a></div></div>;
  const k = l === 0 ? 0 : l === 10 ? 1 : 2, r = x.map((q) => q.e[k]), isv = palyginti(r);
  const min = Math.min(...r.map((e) => e.nuo)) * 0.95, maks = Math.max(...r.map((e) => e.iki)) * 1.02, px = (v: number) => `${((v - min) / (maks - min)) * 100}%`;
  const laik = l === 0 ? 'perkant' : `per ${l} metų`;
  const eilutes: [string, (q: typeof x[0]) => preact.ComponentChildren][] = [
    ['Skelbime', (q) => euraiTiksliai(q.b.kaina!)],
    ['Tikroji pirkimo kaina', (q) => <Skaicius e={q.e[0]} />], ['Per 10 metų', (q) => <Skaicius e={q.e[1]} />], ['Per 20 metų', (q) => <Skaicius e={q.e[2]} />],
    ['Tikroji kaina už m²', (q) => <Skaicius e={{ ...q.e[0], pav: 'Tikroji kaina už m²', vnt: '€/m²', nuo: q.e[0].nuo / q.b.plotas!, iki: q.e[0].iki / q.b.plotas!, formule: 'tikroji pirkimo kaina ÷ plotas' }} />],
    ['Per mėnesį', (q) => <Skaicius e={menesioEilute(q.s)} />], ['Remontas', (q) => intervalas(q.s.tk.remontas)],
    ['Apžiūra', (q) => <span class={`zyma ${q.s.riz.lygis === 'didele' ? 'blogai' : q.s.riz.lygis === 'maza' ? 'gerai' : ''}`} style="white-space:normal">{q.s.riz.pav}</span>],
    ['Dar neaišku', (q) => (q.n.length ? <span class="maza">{q.n.slice(0, 5).join(', ')}{q.n.length > 5 && ` ir dar ${q.n.length - 5}`}</span> : 'nieko svarbaus')],
  ];
  const perjungti = (id: string) => nustP(pas.includes(id) ? pas.filter((i) => i !== id) : pas.length < 5 ? [...pas, id] : pas);
  return (
    <div class="krastas-tarpai">
      <div class="eile" style="justify-content:space-between"><h1>Palyginimas</h1><Perjungiklis pav="Laikotarpis" v={l} keisti={nustL} is={[[0, 'Perkant'], [10, '10 metų'], [20, '20 metų']]} /></div>
      {tinka.length > 2 && <details class="blokas"><summary>Lyginami {x.length} iš {tinka.length} būstų</summary>{tinka.map((b) => <label class="varnele"><input type="checkbox" checked={pas.includes(b.id)} disabled={!pas.includes(b.id) && pas.length >= 5} onChange={() => perjungti(b.id)} /><span>{vardas(b)}</span></label>)}<p class="maza pilka">Vienu metu iki 5.</p></details>}
      {x.length < 2 ? <p>Pasirinkite bent du būstus.</p> : <>
        <section class="blokas tarpai">
          {isv.aisku ? <><h2>Pigiausias {laik}: {vardas(x[isv.pigiausias!].b)}</h2><p>Net blogu atveju jis kainuotų mažiau nei kiti palankiu. Ar jis geriausias, spręskite pagal vietą ir apžiūrą.</p></>
            : <><h2>Skirtumas {laik} neaiškus</h2><p>Ruožai persidengia, todėl pigiausio skelbti negalime: {[isv.pigiausias!, ...isv.persidengia].map((i) => vardas(x[i].b)).join(', ')}.</p>
              <ul class="tarpai">{[isv.pigiausias!, ...isv.persidengia].filter((i) => x[i].n.length).map((i) => <li><b>{vardas(x[i].b)}.</b> Išsiaiškinkite: {x[i].n.slice(0, 3).join(', ')}.</li>)}</ul></>}
          <div class="ruozai">{x.map((q, i) => <div><div class="eile" style="justify-content:space-between;gap:4px 12px"><b>{vardas(q.b)}</b><span class="sk">{intervalas(r[i])}</span></div><div class="takas"><i style={{ left: px(r[i].nuo), right: `calc(100% - ${px(r[i].iki)})` }} /></div></div>)}</div>
        </section>
        <section class="blokas"><h2>Greta</h2><div class="slenka"><table class="palyg"><thead><tr><th></th>{x.map((q) => <th scope="col"><a href={`#/b/${q.b.id}/kaina`}>{vardas(q.b)}</a><br /><span class="maza pilka" style="font-weight:400">{trumpai(q.b)}</span></th>)}</tr></thead>
          <tbody>{eilutes.map(([p, f]) => <tr><th scope="row">{p}</th>{x.map((q) => <td class="sk">{f(q)}</td>)}</tr>)}</tbody></table></div></section>
      </>}
      {tinka.length < bustai.length && <p class="pilka">{bustai.length - tinka.length} {linksnis(bustai.length - tinka.length, 'būstas nelyginamas', 'būstai nelyginami', 'būstų nelyginama')}, nes trūksta kainos arba ploto.</p>}
      <Atsakomybe />
    </div>
  );
}
